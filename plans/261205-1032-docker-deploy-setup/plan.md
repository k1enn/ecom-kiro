---
title: "Docker deploy setup"
description: "One container: FastAPI serves API, seed photos and the built React app; SQLite on a volume"
status: pending
priority: P2
branch: "main"
tags: [docker, deploy]
blockedBy: []
blocks: []
created: "2026-12-05T03:33:32.350Z"
createdBy: "ck:plan"
source: skill
---

# Docker deploy setup

## Overview
Ship the shop as one image. Stage 1 builds `frontend/dist` with Node 22. Stage 2 runs
`uvicorn backend.app.main:app` with uv on Python 3.12, which serves `/api`, `/images` and the SPA.
SQLite lives at `SHOP_DB=/data/shop.db` on a named volume, so data survives restarts.
Local `npm run dev / seed / test` stay unchanged.

## Phases

| Phase | Name | Status |
|-------|------|--------|
| 1 | [Serve built SPA from FastAPI](./phase-01-serve-built-spa-from-fastapi.md) | Pending |
| 2 | [Dockerfile and dockerignore](./phase-02-dockerfile-and-dockerignore.md) | Pending |
| 3 | [Docker compose and verify](./phase-03-docker-compose-and-verify.md) | Pending |

## Key decisions
- One container, not nginx + api: fewer moving parts, same-origin API, no CORS.
- SPA fallback only when `frontend/dist` exists, so dev and tests behave as today.
- Seed inside the container: `docker compose exec app uv run python -m backend.seed`.

## Dependencies
None. Backend DB/API done (52 pytest pass).
