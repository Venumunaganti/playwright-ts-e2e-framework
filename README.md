# Playwright + TypeScript E2E Framework

Test automation with **Playwright**, **TypeScript**, **Postman/Newman**, **SQL Server** and **Git**, with CI/CD pipelines for **GitHub Actions**, **Jenkins** and **Azure DevOps**. Claude AI helps draft test ideas from requirements.

- UI tests on [saucedemo.com](https://www.saucedemo.com): login, products, cart, full checkout
- API tests on [JSONPlaceholder](https://jsonplaceholder.typicode.com) with Playwright, and the same checks as a Postman collection run by Newman
- SQL Server data-validation tests (prices, stock, orphan orders, order totals)
- Claude AI script that turns a requirement into test ideas for a QA engineer to review
- Page Object Model, fixtures, environment-based configuration
- HTML and JUnit reports, daily scheduled runs

**Full explanation (simple English, with code examples): [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md)**
**Test plan and defect template: [docs/TEST_PLAN.md](docs/TEST_PLAN.md), [docs/DEFECT_TEMPLATE.md](docs/DEFECT_TEMPLATE.md)**

## Quick start

```bash
node -v                              # needs Node.js 20+ (22 recommended, see .nvmrc)
npm install
npx playwright install chromium
npm test
npm run report                       # open the HTML report
```

## Commands

| Command | Purpose |
|---|---|
| `npm test` | run all Playwright tests (UI, API, DB) |
| `npm run test:ui` | browser tests only |
| `npm run test:api` | Playwright API tests only |
| `npm run test:db` | SQL Server tests (needs `DB_ENABLED=true`) |
| `npm run test:postman` | Postman collection with Newman |
| `npm run test:headed` | browser tests with a visible window |
| `npm run ai:test-ideas -- docs/requirements/checkout.md` | Claude AI test ideas (needs `ANTHROPIC_API_KEY`) |
| `npm run typecheck` | TypeScript type check |

## SQL Server (optional locally)

```bash
docker compose up -d
DB_ENABLED=true npm run test:db
```

Without Docker the DB tests are skipped, and everything else still runs.

## Configuration

Defaults work out of the box. To override, copy `.env.example` to `.env` and change values, or set environment variables (for example `BASE_URL=https://staging.example.com npm test`). `.env` is git-ignored.

## Pipelines

| Tool | File | Trigger |
|---|---|---|
| GitHub Actions | `.github/workflows/ci.yml` | push, pull request, daily, manual (starts a SQL Server service) |
| Jenkins | `Jenkinsfile` | daily cron, manual |
| Azure DevOps | `azure-pipelines.yml` | push, pull request, daily |

## Project layout

```
src/        pages, fixtures, API client, DB helper, config and test data
tests/      ui/ (browser), api/ (HTTP) and db/ (SQL Server) tests
postman/    Postman collection for Newman
db/         SQL schema and seed data
scripts/    Claude AI test-idea generator
docs/       project guide, test plan, defect template, requirements
```

## License

MIT
