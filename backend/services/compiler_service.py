"""
compiler_service.py
-------------------
Subprocess-based code execution engine for AlgoVision.
Replaces Judge0 entirely. Works natively on Windows + FastAPI.

Supported Languages (same IDs as before so frontend needs no changes):
  71 → Python 3
  54 → C++ (g++)
  62 → Java
  63 → JavaScript (Node.js)
  50 → C (gcc)
"""

import os
import signal
import threading
import shutil
import subprocess
import tempfile
import time
from typing import Optional

# ── Language Configuration ────────────────────────────────────────────────────

LANGUAGE_CONFIG = {
    # Python 3
    71: {
        "name": "Python 3",
        "extension": ".py",
        "compile_cmd": None,                        # interpreted — no compile step
        # Docker/Linux uses 'python3'; Windows local dev uses 'py' as fallback
        "run_cmd": ["python3", "{file}"],
        "run_cmd_alt": ["py", "{file}"],
    },
    # C++ (GCC) — available inside Docker; on Windows install MinGW
    54: {
        "name": "C++ (GCC)",
        "extension": ".cpp",
        "compile_cmd": ["g++", "-o", "{exe}", "{file}", "-std=c++17"],
        "run_cmd": ["{exe}"],
    },
    # C (GCC)
    50: {
        "name": "C (GCC)",
        "extension": ".c",
        "compile_cmd": ["gcc", "-o", "{exe}", "{file}"],
        "run_cmd": ["{exe}"],
    },
    # Java
    62: {
        "name": "Java",
        "extension": ".java",
        # javac needs the file; class name must match filename (Main)
        "compile_cmd": ["javac", "{file}"],
        # The JVM reserves far more address space than it uses, so cap its heap instead of RLIMIT_AS.
        "run_cmd": ["java", "-Xmx192m", "-Xss8m", "-XX:+UseSerialGC", "-cp", "{dir}", "Main"],
        "memory_mb": None,
    },
    # JavaScript (Node.js)
    63: {
        "name": "JavaScript (Node.js)",
        "extension": ".js",
        "compile_cmd": None,
        "run_cmd": ["node", "--max-old-space-size=192", "{file}"],
        "memory_mb": None,  # V8 reserves a large address space up front
    },
}

TIMEOUT_SECONDS = 10   # Max execution time per submission


# ── Helper ────────────────────────────────────────────────────────────────────

def _resolve_cmd(template: list[str], file: str, exe: str, dir_: str) -> list[str]:
    """Replace {file}, {exe}, {dir} placeholders in a command list."""
    return [
        part.replace("{file}", file)
            .replace("{exe}", exe)
            .replace("{dir}", dir_)
        for part in template
    ]


# User code must not see the server's secrets (Supabase service key, Groq key).
_SANDBOX_ENV = {
    k: v for k, v in os.environ.items()
    if k.upper() in {"PATH", "SYSTEMROOT", "TEMP", "TMP", "HOME", "LANG", "JAVA_HOME", "PATHEXT", "COMSPEC"}
}

# In the container the API runs as root, so user code is dropped to the
# unprivileged "runner" account (created in the Dockerfile): it cannot read
# /proc/1/environ (the server's secrets), signal the server, or touch its files.
# Local Windows dev has neither setuid nor rlimits and runs code as-is.
_POSIX = os.name == "posix"
_RUNNER = None
if _POSIX and os.geteuid() == 0:
    import pwd
    try:
        _RUNNER = pwd.getpwnam("runner")
    except KeyError:
        _RUNNER = None

MAX_OUTPUT = 64 * 1024        # bytes of stdout/stderr kept
_SLOTS = threading.BoundedSemaphore(2)  # free tier has a fraction of one CPU


def _limits(memory_mb: Optional[int]):
    """Runs in the child just before exec: cap CPU, memory, processes, files."""
    def apply():
        import resource
        resource.setrlimit(resource.RLIMIT_CPU, (TIMEOUT_SECONDS, TIMEOUT_SECONDS + 1))
        resource.setrlimit(resource.RLIMIT_FSIZE, (MAX_OUTPUT * 4, MAX_OUTPUT * 4))
        resource.setrlimit(resource.RLIMIT_NOFILE, (256, 256))
        resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
        if memory_mb:
            resource.setrlimit(resource.RLIMIT_AS, (memory_mb << 20, memory_mb << 20))
        if _RUNNER:
            resource.setrlimit(resource.RLIMIT_NPROC, (128, 128))  # no fork bombs
            os.setgroups([])
            os.setgid(_RUNNER.pw_gid)
            os.setuid(_RUNNER.pw_uid)
    return apply


def _read_capped(f) -> Optional[str]:
    f.seek(0)
    data = f.read(MAX_OUTPUT + 1)
    if not data:
        return None
    text = data[:MAX_OUTPUT].decode("utf-8", errors="replace")
    return text + "\n[output truncated]" if len(data) > MAX_OUTPUT else text


def _run_subprocess(cmd: list[str], stdin_data: str, timeout: int, cwd: str = None, memory_mb: Optional[int] = 256) -> dict:
    """Run a command in the sandbox, capture capped stdout/stderr, enforce timeout."""
    start = time.perf_counter()
    # Output goes to files, not pipes, so RLIMIT_FSIZE bounds it and a print loop cannot fill the server's memory.
    with tempfile.TemporaryFile(dir=cwd) as out, tempfile.TemporaryFile(dir=cwd) as err:
        try:
            proc = subprocess.Popen(
                cmd, stdin=subprocess.PIPE, stdout=out, stderr=err, cwd=cwd, env=_SANDBOX_ENV,
                preexec_fn=_limits(memory_mb) if _POSIX else None,
                start_new_session=_POSIX,
            )
        except FileNotFoundError as e:
            return {"stdout": None, "stderr": f"Compiler/interpreter not found: {e}.", "returncode": -1, "time_ms": 0, "timed_out": False}
        timed_out = False
        try:
            proc.communicate(stdin_data.encode("utf-8"), timeout=timeout)
        except subprocess.TimeoutExpired:
            timed_out = True
        except (BrokenPipeError, OSError):
            pass  # the program exited without reading its input
        finally:
            if _POSIX:
                try:
                    os.killpg(proc.pid, signal.SIGKILL)  # also reaps anything it forked
                except (ProcessLookupError, PermissionError):
                    pass
            else:
                proc.kill()
            proc.wait()
        elapsed = time.perf_counter() - start
        return {
            "stdout": _read_capped(out),
            "stderr": f"Execution timed out after {timeout} seconds." if timed_out else _read_capped(err),
            "returncode": -1 if timed_out else proc.returncode,
            "time_ms": round(elapsed * 1000, 2),
            "timed_out": timed_out,
        }


# ── Main Execution Function ───────────────────────────────────────────────────

def execute_code(source_code: str, language_id: int, stdin: str = "") -> dict:
    """
    Execute source_code for the given language_id (blocking; call from a sync route).
    Returns a dict matching the old Judge0 response schema:
      { stdout, stderr, compile_output, status, time, memory }
    """
    config = LANGUAGE_CONFIG.get(language_id)
    if config is None:
        return {
            "stdout": None,
            "stderr": None,
            "compile_output": f"Language ID {language_id} is not supported.",
            "status": "Compilation Error",
            "time": None,
            "memory": None,
        }

    if not _SLOTS.acquire(timeout=25):
        return {"stdout": None, "stderr": "The code runner is busy. Run again in a few seconds.", "compile_output": None,
                "status": "Busy", "time": None, "memory": None}
    try:
        return _execute_sync(source_code, config, stdin)
    finally:
        _SLOTS.release()


def _execute_sync(source_code: str, config: dict, stdin: str) -> dict:
    """Synchronous execution — runs in a thread pool executor."""
    tmp_dir = tempfile.mkdtemp(prefix="algovision_")
    if _RUNNER:
        os.chown(tmp_dir, _RUNNER.pw_uid, _RUNNER.pw_gid)
    try:
        extension = config["extension"]

        # Java requires the public class to be named Main
        if extension == ".java":
            filename = "Main.java"
        else:
            filename = f"code{extension}"

        src_file = os.path.join(tmp_dir, filename)
        exe_file = os.path.join(tmp_dir, "code_exe")
        if os.name == "nt":          # Windows executable has .exe extension
            exe_file += ".exe"

        # Write source code to temp file
        with open(src_file, "w", encoding="utf-8") as f:
            f.write(source_code)

        # ── Compile Step (if needed) ──────────────────────────────────────────
        compile_output: Optional[str] = None
        if config["compile_cmd"]:
            compile_cmd = _resolve_cmd(config["compile_cmd"], src_file, exe_file, tmp_dir)
            compile_result = _run_subprocess(compile_cmd, "", TIMEOUT_SECONDS, cwd=tmp_dir, memory_mb=None)

            if compile_result["returncode"] != 0:
                # Compilation failed
                return {
                    "stdout": None,
                    "stderr": compile_result["stderr"],
                    "compile_output": compile_result["stderr"] or compile_result["stdout"],
                    "status": "Compilation Error",
                    "time": None,
                    "memory": None,
                }
            compile_output = compile_result["stderr"]   # g++ sometimes writes warnings here

        # ── Run Step ─────────────────────────────────────────────────────────
        run_cmd = _resolve_cmd(config["run_cmd"], src_file, exe_file, tmp_dir)
        run_result = _run_subprocess(run_cmd, stdin, TIMEOUT_SECONDS, cwd=tmp_dir, memory_mb=config.get("memory_mb", 256))

        # Try alternate command (e.g. python3 on Linux) if primary not found
        if run_result["returncode"] == -1 and "not found" in (run_result["stderr"] or "") \
                and config.get("run_cmd_alt"):
            alt_cmd = _resolve_cmd(config["run_cmd_alt"], src_file, exe_file, tmp_dir)
            run_result = _run_subprocess(alt_cmd, stdin, TIMEOUT_SECONDS, cwd=tmp_dir, memory_mb=config.get("memory_mb", 256))

        # ── Determine Status ──────────────────────────────────────────────────
        if run_result["timed_out"]:
            status = "Time Limit Exceeded"
        elif run_result["returncode"] == 0:
            status = "Accepted"
        else:
            status = "Runtime Error"

        return {
            "stdout": run_result["stdout"],
            "stderr": run_result["stderr"],
            "compile_output": compile_output,
            "status": status,
            "time": str(round(run_result["time_ms"] / 1000, 3)),   # seconds string (Judge0 compat)
            "memory": None,   # subprocess doesn't measure memory easily — set to None
        }

    finally:
        # Always clean up temp files
        try:
            shutil.rmtree(tmp_dir, ignore_errors=True)
        except Exception:
            pass
