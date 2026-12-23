# Test Plan

This plan follows the software testing life cycle (STLC) used in the project.

## 1. Scope

| Area | In scope | Tool |
|---|---|---|
| Login, products, cart, checkout (saucedemo.com) | Yes | Playwright + TypeScript |
| Posts REST API (jsonplaceholder.typicode.com) | Yes | Playwright request + Postman/Newman |
| Order and product data rules | Yes | SQL Server via mssql |
| Performance, security scanning | No | Out of scope for this project |

## 2. Test environments

| Environment | Used for | How |
|---|---|---|
| Local | Development, debugging | `npm test`, optional Docker SQL Server |
| CI (GitHub Actions) | Every push, pull request, daily run | `.github/workflows/ci.yml` with a SQL Server service container |
| Jenkins / Azure DevOps | Scheduled regression | `Jenkinsfile`, `azure-pipelines.yml` |

## 3. Entry and exit criteria

- **Entry:** the code type-checks (`npm run typecheck`) and dependencies install (`npm ci`).
- **Exit:** all UI, API, Postman and DB tests pass, or every failure has a logged defect.

## 4. Test cases

Test cases live in code, next to their names. Each test name describes one behaviour:

- `tests/ui/login.spec.ts`: valid and invalid logins, logout
- `tests/ui/inventory-cart.spec.ts`: products, cart badge, sorting
- `tests/ui/checkout-e2e.spec.ts`: complete purchase, required-field error
- `tests/api/posts.spec.ts`: GET, POST, PUT, 404
- `postman/posts.postman_collection.json`: the same API checks, run by Newman
- `tests/db/products-orders.spec.ts`: price, stock, uniqueness, orphan orders, totals

Test ideas for a new requirement can be drafted with `npm run ai:test-ideas` (see `docs/requirements/`). A QA engineer reviews them before they become tests.

## 5. Defect handling

When a test fails:

1. Open the HTML report, the trace and the screenshot from the run.
2. Decide: product defect, test defect, or environment problem.
3. For a product defect, raise a defect using [DEFECT_TEMPLATE.md](DEFECT_TEMPLATE.md) (the team uses Jira; the template maps to Jira fields).
4. For a test defect, fix the locator or wait in the page class, and re-run.

## 6. Reporting

- HTML report: `playwright-report/` (uploaded as a CI artifact)
- JUnit XML: `test-results/*.xml` (shown in Jenkins and Azure DevOps)
- Daily result: the scheduled run in each pipeline
