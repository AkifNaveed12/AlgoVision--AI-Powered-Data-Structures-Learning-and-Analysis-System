# AlgoVision API. Build context is this backend/ folder (Render root directory).
# The image ships Python, Node, g++/gcc and a JDK so the code runner works inside it.
FROM python:3.11-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    g++ gcc nodejs default-jdk-headless curl \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

# Code imports `backend.xxx`, so the package lives at /app/backend
COPY . ./backend/

EXPOSE 8000
# Render injects $PORT; default to 8000 locally
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
