---
phase: 1
title: "Serve built SPA from FastAPI"
status: pending
priority: P1
effort: "15m"
dependencies: []
---

# Phase 1: Serve built SPA from FastAPI

## Overview
In production there is no Vite dev server, so FastAPI must serve `frontend/dist`.

## Requirements
- `/assets/*` served from `frontend/dist/assets`.
- Any other non-API GET (e.g. `/products/d01`, `/admin/orders`) returns `index.html` (client routing).
- Unknown `/api/*` still returns JSON 404, never `index.html`.
- No change when `dist` is missing (dev, pytest, Playwright).

## Architecture
`backend/app/spa.py` → `mount_spa(app, dist_dir)`; called last in `main.py`.
Dist path from env `FRONTEND_DIST`, default `<repo>/frontend/dist`.

## Related Code Files
- Create: `backend/app/spa.py`, `backend/tests/test_spa_fallback.py`
- Modify: `backend/app/main.py`

## Implementation Steps
1. Write `mount_spa`: if `dist/index.html` missing → return. Mount `/assets` StaticFiles.
   Add catch-all GET `/{path:path}`: if path starts with `api/` → 404; if a real file in dist → FileResponse; else `index.html`.
2. Guard file lookup with `resolve()` + `is_relative_to(dist)` against `..`.
3. Test with a temp dist dir: `/` and `/admin/orders` → index; `/api/nope` → 404 JSON; `/../pyproject.toml` blocked.

## Success Criteria
- [ ] pytest all pass, including new SPA tests.

## Risk Assessment
Catch-all shadowing API routes → register it after all routers; API routes match first.
