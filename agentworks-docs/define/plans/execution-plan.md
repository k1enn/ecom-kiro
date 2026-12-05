# Execution Plan - Take Ownership web shop

Detail level: Lean. One unit of work, built in the order below.

## Stages
| Stage | Run | Reason |
|---|---|---|
| Workspace Scan | Yes | Always |
| Codebase Analysis | No | Greenfield |
| Requirements Analysis | Yes, Lean | The brief is already complete |
| User Stories | No | Flows are listed in the brief |
| Delivery Planning | Yes | Always |
| Solution Design | No | Layout fixed by `.kiro/steering/structure.md` |
| Work Breakdown | No | Steps below are enough |
| Functional Design | No | Data model is in requirements.md |
| Non-Functional Requirements and Design | No | Stack fixed by `docs/TECH_STACK.md` |
| Infrastructure Design | No | Local only |
| Implementation | Yes | Always |
| Build and Verify | Yes | Always |

## Flow

```mermaid
flowchart TD
    A[Workspace Scan] --> B[Requirements Analysis]
    B --> C[Delivery Planning]
    C --> D[Implementation]
    D --> E[Build and Verify]
```

Text form: Workspace Scan, then Requirements Analysis, then Delivery Planning, then Implementation, then Build and Verify.

## Implementation steps
- [x] 1. Skeleton: 4 npm commands, database tables, seed, shipping rule, home page list, test runners
- [x] 2. Backend API: product detail, add and edit product, photo list, place order with stock check, order list, order by code, with pytest tests for stock
- [x] 3. Store pages: header with cart count, home with search and filters, product page, cart, checkout, confirmation
- [x] 4. Admin pages: products table with add and edit, orders table
- [x] 5. Playwright test that places an order
- [x] 5a. Interface rebuild with shadcn/ui, light and dark mode, English and Vietnamese, flat design (added on user request, frontend only)
- [ ] 6. Build and Verify: `npm test`, then each success criterion in `docs/requirements.md`
- [ ] 7. Extras if time is left, then `SUBMISSION.md`

Steps 2 and 3 to 5 touch different folders (`backend/` and `frontend/` plus `e2e/`), so they run at the same time against one written API contract.

## API contract
| Method and path | Result |
|---|---|
| `GET /api/health` | `{"status": "ok"}` |
| `GET /api/products` | all products |
| `GET /api/products/{id}` | 1 product, or 404 |
| `POST /api/products` | new product, 201, or 422 |
| `PUT /api/products/{id}` | changed product, or 404, or 422 |
| `GET /api/images` | photo paths that a product may use |
| `POST /api/orders` | new order, 201. 422 for bad input, 409 for a stock problem |
| `GET /api/orders` | all orders, newest first |
| `GET /api/orders/{order_code}` | 1 order, or 404 |

## Risks
| Risk | Answer |
|---|---|
| 2 orders for the last device at the same time | Conditional stock update inside 1 transaction |
| Tests changing the owner's data | Own database for pytest and for Playwright |
| No Google Chrome on the build machine | Install Chrome before `npm test` |
| Time | Required part first, extras last |
