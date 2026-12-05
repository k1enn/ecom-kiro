---
phase: 3
title: "Docker compose and verify"
status: pending
priority: P1
effort: "15m"
dependencies: [2]
---

# Phase 3: Docker compose and verify

## Overview
One service `app`, port `${PORT:-8000}:8000`, named volume `shop-data:/data`, `restart: unless-stopped`.

## Related Code Files
- Create: `docker-compose.yml`
- Modify: `README.md`? No (challenge file). Add a short "Docker" section to `SUBMISSION.md` later.

## Implementation Steps
1. Write compose file with healthcheck inherited from image.
2. `docker compose up -d --build`; curl `/api/products` (10 items), `/images/pixel-6.jpg`, `/admin/orders`.
3. Place an order via curl, `docker compose restart`, order still there (persistence).
4. `docker compose exec app python -m backend.seed` resets.
5. `docker compose down` (keep volume).
6. Re-run `uv run pytest` locally: still green.

## Success Criteria
- [ ] All steps above pass and are reported with real output.

## Risk Assessment
Volume owned by root on first mount → create `/data` with app user ownership in image so the named volume copies it.
