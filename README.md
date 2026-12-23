# Playwright + TypeScript E2E Framework

UI and API test automation with **Playwright** and **TypeScript**, with CI/CD pipelines for **GitHub Actions**, **Jenkins** and **Azure DevOps**.

- UI tests on [saucedemo.com](https://www.saucedemo.com): login, products, cart, full checkout
- API tests on [JSONPlaceholder](https://jsonplaceholder.typicode.com): GET, POST, PUT, 404 checks
- Page Object Model, fixtures, environment-based configuration
- Scheduled daily runs, HTML and JUnit reports

**Full explanation (simple English, with code examples): [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md)**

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
| `npm test` | run all tests |
| `npm run test:ui` | browser tests only |
| `npm run test:api` | API tests only |
| `npm run test:headed` | browser tests with a visible window |
| `npm run typecheck` | TypeScript type check |

## Configuration

Defaults work out of the box. To override, copy `.env.example` to `.env` and change values, or set environment variables (for example `BASE_URL=https://staging.example.com npm test`).

## Pipelines

| Tool | File | Trigger |
|---|---|---|
| GitHub Actions | `.github/workflows/ci.yml` | push, pull request, daily, manual |
| Jenkins | `Jenkinsfile` | daily cron, manual |
| Azure DevOps | `azure-pipelines.yml` | push, pull request, daily |

## Project layout

```
src/        pages, fixtures, API client, config and test data
tests/      ui/ (browser tests) and api/ (HTTP tests)
docs/       full project guide
```

## License

MIT
