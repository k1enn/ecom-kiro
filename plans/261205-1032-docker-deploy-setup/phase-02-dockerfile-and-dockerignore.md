---
phase: 2
title: "Dockerfile and dockerignore"
status: pending
priority: P1
effort: "20m"
dependencies: [1]
---

# Phase 2: Dockerfile and dockerignore

## Overview
Multi-stage image, small and reproducible from the lockfiles.

## Architecture
- Stage `web` (`node:22-alpine`): copy root + frontend `package*.json`, `npm ci -w frontend --ignore-scripts`
  (skip root postinstall `uv sync`), copy `frontend/`, `npm run build -w frontend`.
- Stage `app` (`python:3.12-slim` + `COPY --from=ghcr.io/astral-sh/uv`): `uv sync --frozen --no-dev`
  from `pyproject.toml` + `uv.lock`, copy `backend/`, `seed/`, `frontend/dist` from `web`.
- Env: `SHOP_DB=/data/shop.db`, `UV_NO_SYNC=1`. Non-root user owning `/data`. `EXPOSE 8000`.
- CMD: `uvicorn backend.app.main:app --host 0.0.0.0 --port 8000` via `.venv/bin`.
- HEALTHCHECK hitting `/api/health` with python urllib (no curl in slim).

## Related Code Files
- Create: `Dockerfile`, `.dockerignore`

## Implementation Steps
1. `.dockerignore`: `node_modules`, `.venv`, `**/__pycache__`, `*.db`, `frontend/dist`, `test-results`,
   `playwright-report`, `.git`, `.omc`, `.kiro`, `plans`, `agentworks-docs`, `e2e`, `assets`, `.env*`.
2. Write Dockerfile as above.
3. `docker build -t take-ownership .` succeeds.

## Success Criteria
- [ ] Image builds; container answers `/api/health` and `/` returns HTML.

## Risk Assessment
- No network for registry pulls → report honestly, files still delivered.
- `tsc` fails in build → fix types, not skip.
