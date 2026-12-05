# syntax=docker/dockerfile:1

# ---- Stage 1: build the React app ----
FROM node:22-alpine AS web
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
# --ignore-scripts skips the root postinstall (uv sync), which belongs to the Python stage.
RUN npm ci -w frontend --include-workspace-root=false --ignore-scripts
COPY frontend/ frontend/
RUN npm run build -w frontend

# ---- Stage 2: FastAPI serves the API, the seed photos and the built app ----
FROM python:3.12-slim AS app
COPY --from=ghcr.io/astral-sh/uv:0.13 /uv /usr/local/bin/uv
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_NO_SYNC=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH" \
    SHOP_DB=/data/shop.db \
    FRONTEND_DIST=/app/frontend/dist

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY backend/ backend/
COPY seed/ seed/
COPY --from=web /app/frontend/dist frontend/dist

# /data is created owned by the app user, so a fresh named volume inherits that owner.
RUN useradd --system --uid 10001 shop && mkdir -p /data && chown shop /data
USER shop
VOLUME ["/data"]
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=4)"

CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
