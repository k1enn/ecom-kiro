# Requirements - Take Ownership web shop

Detail level: Lean. The full brief is `docs/requirements.md`. This file records the intent check and the decisions that the brief leaves open. It does not repeat the brief.

## Intent check
- **Request**: build the Take Ownership web shop from `docs/requirements.md`, with the stack in `docs/TECH_STACK.md`, the brand in `docs/BRAND.md` and the data in `seed/seed-products.json`.
- **Type**: new project (greenfield).
- **Clarity**: clear. The brief lists pages, rules, data and 8 success criteria.
- **Scope**: 1 backend, 1 frontend, 1 database file, 1 end to end test.
- **Complexity**: moderate. The only hard rule is stock: an order must never sell more than the stock.
- **Limit**: 90 minutes in total. The required part comes first, extras only after it works.

## In scope (required)
1. Store: home page with search and 2 filters, product page, cart, checkout, confirmation.
2. Admin: products table with add and edit, orders table newest first.
3. Rules: grade badges, battery, money format, shipping, stock.
4. The 4 npm commands: `npm install`, `npm run dev`, `npm run seed`, `npm test`.
5. Tests: Vitest, pytest (shipping and stock), 1 Playwright test that places an order.

## Out of scope
Sign in, online payment, discount codes, serial numbers, image upload, email, dark mode, phone layout, deployment. Extras from the brief are done only if time is left.

## Decisions
| Topic | Decision | Reason |
|---|---|---|
| Category values | Stored as the seed slugs: `laptop`, `dien-thoai`, `may-tinh-bang`, `phu-kien` | The brief says to keep seed values as they are. Labels are mapped in the frontend |
| Interface language | English labels, Vietnamese product names and descriptions | Allowed by the brief |
| Accessory battery | Stored as null, shown as "No battery" | The brief says accessories have none |
| Money | Integer VND in the database and API, formatted only in the frontend | `.kiro/steering/tech.md` |
| Prices and totals | Computed by the backend from its own data. The browser sends only product id and quantity | The backend is the source of truth |
| Stock safety | Stock is lowered with a conditional update inside the order transaction. If any line fails, the whole order is rolled back | No overselling, no half orders |
| Order line | Keeps product name and unit price at the time of the order | Old orders stay correct after a product edit |
| Duplicate lines in one order | Quantities are added together | Simplest rule that is still correct |
| Search and filters | Done in the browser over the full product list | 10 to a few dozen products, no paging needed |
| Admin API | No sign in, same API as the store | The brief says no sign in is needed |
| Photos | Served by the backend at `/images`, straight from `seed/images/` | `docs/TECH_STACK.md` |
| Test data | pytest and Playwright each use a database of their own | Tests never change the owner's data |
| Components (added mid-flow) | shadcn/ui on Tailwind v4 | Asked by the user. Ready, accessible components instead of hand made ones |
| Colors (added mid-flow) | Only the 7 colors given by the user: 101C29, 0A1C3D, 2868C6, 91D2F4, CBA2EA, 3F3381, 1D1F5A, plus mixes of them with white. Fonts, shapes and tone stay as in `docs/BRAND.md` | Asked by the user. This differs from the colors in `docs/BRAND.md` |
| Light and dark mode (added mid-flow) | A toggle in the header, the choice is remembered, the first visit follows the system setting | Asked by the user |
| Languages (added mid-flow) | English and Vietnamese from JSON files in `frontend/src/locales`, frontend only, English first | Asked by the user. Product names and descriptions are never translated |
| Accessibility (added mid-flow) | Labels, keyboard use, visible focus, announced errors, text contrast of at least 4.5 to 1, meaning never by color alone | Asked by the user |

## Success criteria
The 8 criteria in `docs/requirements.md` are the acceptance test for this build.

## Known risk
Google Chrome was not installed on the build machine when the build started, so the Playwright test could not run there until Chrome is installed.
