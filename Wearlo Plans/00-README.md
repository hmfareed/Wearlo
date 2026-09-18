# Clothing E-Commerce — Spec Index

The single draft spec has been split into the topic files below. Suggested reading/build order follows `14-mvp.md`.

| File | Covers |
|---|---|
| `01-architecture.md` | System architecture, user roles, tech stack, high-level diagrams, the single-store-vs-marketplace decision |
| `02-database-schema.md` | MongoDB collections, model field shapes, indexes |
| `03-structure.md` | Next.js folder structure, site map, component list, env vars, API route list |
| `04-authentication.md` | Customer & admin auth flows, admin route security, core security requirements |
| `05-user-flow.md` | Every customer-facing screen and flow: homepage → browse → product → cart → checkout → account |
| `06-admin-panel.md` | Admin dashboard, product/category/inventory/customer/discount management, analytics |
| `07-business-rules.md` | Validation rules: stock, variant selection, overselling, delivery zones, order creation |
| `08-payment.md` | Paystack flow, payment statuses, failed-payment handling, payment security |
| `09-order-cancellation.md` | Order status lifecycle and cancellation rules |
| `10-refund.md` | Returns and refund flow |
| `11-in-app-notifications.md` | Customer notification center, email notifications, admin alerts, low-stock alerts |
| `12-error-handling.md` | Error messages, loading states, empty states |
| `13-performance-caching.md` | Caching/ISR, image optimization, SEO |
| `14-mvp.md` | MVP scope, phase 2/3 roadmap, recommended build order |
| `15-testing.md` | What to test, per area |

Cross-references between files use the filename directly, e.g. "see `09-order-cancellation.md`".

Note: the source material was a single AI-drafted spec you pasted in — this pass only reorganizes it by topic, it doesn't re-verify the business specifics (delivery zones, discount math, etc.). Sanity-check those against what you actually intend before building from them.
