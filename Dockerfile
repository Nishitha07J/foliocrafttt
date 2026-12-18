# Stage 1: Build React + Vite frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
RUN npm run build

# Stage 2: Run Python + FastAPI backend serving API and compiled frontend
FROM python:3.13-slim
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY backend_python/requirements.txt ./backend_python/requirements.txt
RUN pip install --no-cache-dir -r backend_python/requirements.txt

COPY backend_python ./backend_python
COPY --from=frontend-builder /app/dist ./dist

WORKDIR /app/backend_python
ENV PORT=8000
EXPOSE 8000

CMD ["sh", "-c", "exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
