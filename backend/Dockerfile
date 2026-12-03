# AlgoVision API. Build context is this backend/ folder (Render root directory).
# The image ships Python, Node, g++/gcc and a JDK so the code runner works inside it.
FROM python:3.11-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    g++ gcc nodejs default-jdk-headless curl tini \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Student code runs as this unprivileged user (see services/compiler_service.py).
RUN useradd --system --uid 10001 --no-create-home --shell /usr/sbin/nologin runner

WORKDIR /app

COPY requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

# Code imports `backend.xxx`, so the package lives at /app/backend
COPY . ./backend/

EXPOSE 8000
# Render injects $PORT; default to 8000 locally
# tini is PID 1 so processes orphaned by student code (a fork bomb, say) are reaped
# instead of piling up as zombies that eat the runner's process quota.
ENTRYPOINT ["tini", "--"]
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
