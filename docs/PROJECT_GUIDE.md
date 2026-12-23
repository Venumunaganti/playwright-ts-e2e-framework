# Playwright + TypeScript E2E Framework: Project Guide

This guide explains the whole project in simple English. After reading it you should understand:

1. What the project tests and why it is organised this way
2. Every folder and file, and what it does
3. How TypeScript is used here
4. How the browser is started
5. How elements (locators) are found
6. How waits work, and why there are no `sleep` calls
7. How the API tests work
8. How the CI/CD pipelines (GitHub Actions, Jenkins, Azure DevOps) run the tests
9. How to run, debug and read the reports

---

## 1. What this project does

It is an **automation framework**. A framework is a set of ready-made code and rules that makes it easy to write and run tests.

- **UI tests** open a real Chrome browser, go to the demo shop `https://www.saucedemo.com`, and click and type like a user would. They check things like "after login the title says Products" or "after a purchase the thank-you message appears".
- **API tests** send HTTP requests (GET, POST, PUT) to a public fake REST API `https://jsonplaceholder.typicode.com` and check the status codes and the returned data. No browser is needed for these.
- **CI/CD pipelines** run all the tests automatically: on every push, on every pull request, once a day on a schedule, or by a button click. The same tests run in GitHub Actions, Jenkins and Azure DevOps.

The test sites are public practice sites, so you can run everything without any login of your own.

---

## 2. Folder structure

```
playwright-ts-e2e-framework/
├── .github/
│   └── workflows/
│       └── ci.yml                  GitHub Actions pipeline
├── db/
│   └── init.sql                    SQL Server schema and seed data for DB tests
├── docs/
│   ├── PROJECT_GUIDE.md            this document
│   ├── TEST_PLAN.md                test plan (scope, environments, defects)
│   ├── DEFECT_TEMPLATE.md          how to write a defect report
│   └── requirements/
│       └── checkout.md             sample requirement for AI test-idea generation
├── postman/
│   └── posts.postman_collection.json   Postman collection run by Newman
├── scripts/
│   └── generate-test-ideas.ts      Claude AI script: requirement -> test ideas
├── src/                            reusable code (not tests)
│   ├── config/
│   │   └── env.ts                  all settings in one place (URLs, users)
│   ├── data/
│   │   └── testData.ts             products, customer details, expected messages
│   ├── fixtures/
│   │   └── index.ts                ready-made objects handed to each test
│   ├── pages/                      one class per screen of the website
│   │   ├── BasePage.ts             common parent class
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts        the product list
│   │   ├── CartPage.ts
│   │   └── CheckoutPage.ts
│   ├── api/
│   │   └── ApiClient.ts            small helper for HTTP requests
│   └── db/
│       └── SqlDb.ts                SQL Server helper (mssql driver)
├── tests/                          the actual tests
│   ├── ui/
│   │   ├── login.spec.ts
│   │   ├── inventory-cart.spec.ts
│   │   └── checkout-e2e.spec.ts
│   ├── api/
│   │   └── posts.spec.ts
│   └── db/
│       └── products-orders.spec.ts
├── .github/workflows/ci.yml        (see section 10.1)
├── azure-pipelines.yml             Azure DevOps pipeline
├── Jenkinsfile                     Jenkins pipeline
├── docker-compose.yml              local SQL Server for DB tests
├── playwright.config.ts            Playwright settings (projects, retries, reports)
├── tsconfig.json                   TypeScript compiler settings
├── package.json                    dependencies and npm scripts
├── .env.example                    template for optional overrides
├── .nvmrc                          Node.js version (22)
└── .gitignore                      files Git must not store
```

**Rule of thumb:** `src/` holds reusable building blocks. `tests/` holds only the test cases, and those read like plain English because the details are hidden in `src/`.

---

## 3. How TypeScript is used

TypeScript is JavaScript with **types**. A type tells the editor and the compiler what kind of value something is, so mistakes are caught before the tests run.

### 3.1 Types on variables and function parameters

```ts
// src/data/testData.ts
export const products = {
  backpack: {
    name: 'Sauce Labs Backpack',
    slug: 'sauce-labs-backpack',
    price: 29.99,
  },
} as const;
```

`as const` means the values can never be changed by mistake. If a test tries `products.backpack.price = 5`, the compiler complains.

### 3.2 Interfaces describe the shape of data

```ts
// src/pages/CheckoutPage.ts
export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}
```

Any function that takes `CustomerInfo` must receive all three fields as strings. Forgetting `postalCode` is a compile error.

```ts
// src/api/ApiClient.ts
export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}
```

This tells the editor what a post looks like, so `post.title` gets autocomplete and a typo like `post.titel` is caught.

### 3.3 Classes

Page objects are classes. A class groups locators (fields) and actions (methods) for one screen:

```ts
export class LoginPage extends BasePage {
  readonly usernameInput: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('[data-test="username"]');
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    // ...
  }
}
```

- `extends BasePage` means LoginPage inherits from BasePage.
- `readonly` means the locator cannot be reassigned later.
- `async` / `await` are explained in section 6.

### 3.4 Generics in fixtures

```ts
type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  // ...
};

export const test = base.extend<Pages>({ ... });
```

`base.extend<Pages>` tells Playwright which fixtures exist and what type each one has. Tests then get full autocomplete for `loginPage`, `inventoryPage` and so on.

### 3.5 The compiler check

```bash
npm run typecheck      # runs: tsc --noEmit
```

`tsc --noEmit` checks all types without producing output files. It runs in CI before the tests, so a type error fails the build early.

The config is in `tsconfig.json`. The important option is `"strict": true`, which turns on the strictest checks.

---

## 4. How the browser is started

You never write code to launch a browser. Playwright does it, based on `playwright.config.ts`:

```ts
projects: [
  {
    name: 'chromium',
    testMatch: /ui\/.*\.spec\.ts/,
    use: { ...devices['Desktop Chrome'] },
  },
  {
    name: 'api',
    testMatch: /api\/.*\.spec\.ts/,
  },
],
```

Step by step, what happens when you run `npm test`:

1. Playwright reads `playwright.config.ts`.
2. For every test file that matches the `chromium` project (`tests/ui/...`), it starts a **Chromium** browser, with the screen size of `Desktop Chrome`.
3. For every test, it opens a **new page** (like a new browser tab). So each test starts clean, with no cookies or leftover data from the previous test.
4. The `api` project does not start a browser. It only sends HTTP requests.

The base address is set once in the config and read from `src/config/env.ts`:

```ts
use: {
  baseURL: env.baseUrl,   // https://www.saucedemo.com by default
}
```

Because of `baseURL`, a page class can write `this.page.goto('/')` and Playwright turns it into `https://www.saucedemo.com/`.

To run the browser with a window you can watch: `npm run test:headed`.

---

## 5. How locators are found

A **locator** is how a test says "the element I mean". The project uses **`data-test` attributes**.

### 5.1 Where the `data-test` attribute comes from

The demo site adds `data-test` attributes to its buttons and fields on purpose, for testers. Example from the real page:

```html
<input data-test="username" ...>
<button data-test="login-button">LOGIN</button>
<div data-test="inventory-item-name">Sauce Labs Backpack</div>
```

### 5.2 How I found them (and how you can do it too)

1. Open the page in Chrome, for example `https://www.saucedemo.com`.
2. Right-click the element you want, then choose **Inspect**.
3. The Developer Tools panel highlights the HTML. Look for an attribute like `data-test="..."`.
4. Copy it into the page class as a locator:

```ts
this.loginButton = page.locator('[data-test="login-button"]');
```

You can also check a locator live in the console with `$$('[data-test="login-button"]')`, which lists the matching elements.

### 5.3 Why `data-test` and not CSS classes

| Locator | Problem |
|---|---|
| `.btn.btn-primary.big` | Changes whenever the designer changes styling |
| `//div[3]/button[2]` (XPath by position) | Breaks when one element is added above |
| `[data-test="login-button"]` | Stays the same even when the design changes |

### 5.4 Dynamic locators for many similar items

Each product has its own add-to-cart button. The button's id follows a pattern: `add-to-cart-<product-slug>`. One method handles any product:

```ts
// src/pages/InventoryPage.ts
async addToCart(productSlug: string): Promise<void> {
  await this.page.locator(`[data-test="add-to-cart-${productSlug}"]`).click();
}
```

Test usage:

```ts
await inventory.addToCart('sauce-labs-backpack');
await inventory.addToCart('sauce-labs-bike-light');
```

### 5.5 Locators are lazy

`page.locator(...)` does not search the page immediately. It only describes what to find. The search happens when an action (`click`, `fill`) or an assertion (`toHaveText`) uses it. This is why locators can be created in the constructor, before the page has even loaded.

### 5.6 Collections

`locator.allTextContents()` returns the text of every matched element as an array. `InventoryPage.getPricesAsNumbers()` uses it to read all prices:

```ts
const texts = await this.itemPrices.allTextContents();   // ['$29.99', '$9.99', ...]
return texts.map((text) => Number(text.replace('$', ''))); // [29.99, 9.99, ...]
```

---

## 6. How waits work (and why there is no `sleep`)

Browser tests often fail because the test runs faster than the page. Many frameworks fix this with `sleep(3000)`. That is slow and unreliable. Playwright uses **auto-waiting** instead.

### 6.1 Auto-waiting on actions

Before `click()`, `fill()` or `selectOption()`, Playwright waits until the element:

- exists in the page,
- is visible,
- is enabled (not disabled),
- is not covered by another element.

```ts
await this.loginButton.click();   // waits for the button automatically
```

### 6.2 Retrying assertions

`expect(...)` with a web-first assertion keeps checking for up to the timeout (10 seconds in `playwright.config.ts`):

```ts
await expect(inventoryPage.title).toHaveText('Products');
```

It re-checks the text several times until it matches or the timeout ends. This is the main reason the tests are reliable.

### 6.3 Waiting for a page change

After clicking a link, the URL must change before the next step makes sense. The cart method waits for it explicitly:

```ts
async goToCart(): Promise<void> {
  await this.cartLink.click();
  await this.page.waitForURL('**/cart.html');
}
```

`'**/cart.html'` means "any address that ends with `/cart.html`".

### 6.4 Why `sleep` is avoided

`await page.waitForTimeout(3000)` waits 3 seconds even when the page is ready in 0.2 seconds, and it still fails if the page takes 3.5 seconds. Auto-waiting and `expect` retries are both faster and more reliable.

### 6.5 Timeouts

- Test timeout: 60 seconds (`timeout` in the config)
- Assertion timeout: 10 seconds (`expect.timeout`)

---

## 7. Page objects and fixtures

### 7.1 Page object pattern

A page object is one class for one screen. It has two parts:

- **Locators**: where things are
- **Actions**: what a user can do

```ts
// src/pages/CartPage.ts
export class CartPage extends BasePage {
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
```

If the checkout button's id changes one day, you fix **one line** in `CartPage.ts`. All tests keep working.

### 7.2 `BasePage`

Every page class extends `BasePage`. It stores the Playwright `page` object and provides `currentUrl()`. This avoids repeating the same code in every class.

### 7.3 Fixtures

A fixture is an object Playwright creates for you and passes into a test. The project defines these in `src/fixtures/index.ts`:

| Fixture | What the test gets |
|---|---|
| `loginPage` | a `LoginPage` object |
| `inventoryPage` | an `InventoryPage` object |
| `cartPage` | a `CartPage` object |
| `checkoutPage` | a `CheckoutPage` object |
| `loggedInInventory` | an `InventoryPage` after logging in as the standard user |

The fixture for `loggedInInventory` does the login once, so tests do not repeat it:

```ts
loggedInInventory: async ({ page }, use) => {
  const login = new LoginPage(page);
  await login.open();
  await login.login(env.standardUser, env.standardPassword);
  await use(new InventoryPage(page));
},
```

`use(...)` hands the object to the test. Everything before `use` is setup, everything after is cleanup (none needed here).

A test asks for the fixtures it needs in its first argument:

```ts
test('a product added from the list appears in the cart', async ({ loggedInInventory, cartPage }) => {
  // loggedInInventory is already logged in, cartPage is ready to use
});
```

### 7.4 Test data

All product names, prices, customer details and expected messages are in `src/data/testData.ts`. If the demo site changes a message, you update it in one place.

---

## 8. Writing a test, step by step

Example from `tests/ui/checkout-e2e.spec.ts`:

```ts
test('a user can buy one product from start to finish', async ({
  loggedInInventory, cartPage, checkoutPage,
}) => {
  // 1. Add the backpack and open the cart.
  await loggedInInventory.addToCart(products.backpack.slug);
  await loggedInInventory.goToCart();
  await expect(cartPage.itemNames).toHaveText(products.backpack.name);

  // 2. Start checkout and fill in the customer form.
  await cartPage.checkout();
  await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
  await checkoutPage.fillCustomerInfo(sampleCustomer);

  // 3. Check the overview.
  await expect(checkoutPage.title).toHaveText('Checkout: Overview');
  await expect(checkoutPage.totalLabel).toContainText('Total: $');

  // 4. Place the order.
  await checkoutPage.finishOrder();
  await expect(checkoutPage.completeHeader).toHaveText(messages.orderComplete);
});
```

How to read it:
- `test('...', async (...) => { ... })`: one test case, with its name.
- The first argument `{ loggedInInventory, cartPage, checkoutPage }` asks for ready-made objects (fixtures).
- Each line is either an **action** (`addToCart`, `checkout`) or an **assertion** (`expect(...)`).
- Assertions are what make a test pass or fail. Without `expect`, a test only does actions and always passes.

### 8.1 Assertions you will see

| Assertion | Meaning |
|---|---|
| `toHaveText('x')` | the element's text is exactly `x` |
| `toContainText('x')` | the text includes `x` |
| `toBeVisible()` | the element is on screen |
| `toHaveCount(0)` | there are no matching elements |
| `toEqual(...)` / `toMatchObject(...)` | plain JavaScript value comparison (used for arrays and API data) |

---

## 9. API tests

File: `tests/api/posts.spec.ts`. The helper is `src/api/ApiClient.ts`.

### 9.1 No browser

API tests use `request`, a built-in Playwright fixture for HTTP calls. It does not open a browser, so these tests are very fast (about 0.2 to 0.9 seconds each).

### 9.2 The helper

```ts
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  get(path: string): Promise<APIResponse> {
    return this.request.get(`${env.apiBaseUrl}${path}`);
  }
  // post, put, delete work the same way
}
```

The helper adds the base URL, so the tests write `api.get('/posts/1')`.

### 9.3 Example

```ts
test('POST /posts creates a post and echoes the data back', async ({ request }) => {
  const api = new ApiClient(request);
  const newPost = { title: 'Playwright API test', body: 'created by an automated test', userId: 7 };
  const response = await api.post('/posts', newPost);

  expect(response.status()).toBe(201);
  const created = await response.json();
  expect(created).toMatchObject(newPost);
  expect(created.id).toBeDefined();
});
```

What is checked:
1. **Status code** (201 means "created").
2. **Response body** matches what was sent (`toMatchObject`).
3. The server gave the new item an `id`.

Note: JSONPlaceholder is a fake server. It accepts the POST and returns it, but does not store it. That is fine for learning, and real APIs follow the same pattern.

---

## 10. CI/CD pipelines

CI means **continuous integration**: every change is tested automatically. CD (delivery/deployment) is the next step; this project covers CI plus daily scheduled test runs.

All three pipelines do the same five steps:

1. Get the code
2. Install Node.js 22 and the packages (`npm ci`)
3. Install the Chromium browser (`npx playwright install --with-deps chromium`)
4. Type-check (`npm run typecheck`)
5. Run the tests (`npm test`) and save the reports

### 10.1 GitHub Actions: `.github/workflows/ci.yml`

GitHub reads any YAML file in `.github/workflows/` automatically. Triggers:

```yaml
on:
  push:          { branches: [main] }   # every push to main
  pull_request:  { branches: [main] }   # every pull request
  schedule:      - cron: '30 3 * * *'   # every day at 03:30 UTC
  workflow_dispatch:                    # "Run workflow" button
```

- `npm ci` installs exact versions from `package-lock.json`, which is faster and safer than `npm install` on CI.
- `node-version-file: '.nvmrc'` reads the Node version from the `.nvmrc` file.
- The HTML report and failure screenshots are uploaded as **artifacts**: you download them from the run's page.

To see results: GitHub → repository → **Actions** tab → open a run.

### 10.2 Jenkins: `Jenkinsfile`

Jenkins reads the `Jenkinsfile` in the project root (Pipeline job, "Pipeline script from SCM").

- `agent any` runs it on any Jenkins machine.
- `tools { nodejs 'node22' }` uses a Node.js installation named `node22` that the Jenkins admin configures under Manage Jenkins → Tools.
- `triggers { cron('H 3 * * *') }` runs once a day. `H` lets Jenkins choose a random minute so many jobs do not start at the same time.
- `post { always { junit ... } }` shows the test results in Jenkins even when tests fail. This needs the **JUnit** plugin.

### 10.3 Azure DevOps: `azure-pipelines.yml`

Azure DevOps reads `azure-pipelines.yml` from the repository. In Azure DevOps: Pipelines → New pipeline → choose the repo → "Existing Azure Pipelines YAML file".

- `trigger` and `pr` decide when it runs on code changes.
- `schedules` runs it daily at 03:30 UTC.
- `NodeTool@0` installs Node 22 on the agent.
- `PublishTestResults@2` reads `test-results/junit.xml` and shows the results in the Tests tab.
- `PublishPipelineArtifact@1` stores the HTML report.

### 10.4 Why the same JUnit file for all CI tools

Playwright writes `test-results/junit.xml` on every run (set in `playwright.config.ts`). JUnit is a standard format that Jenkins and Azure DevOps both understand.

### 10.5 `CI=true` changes behaviour

`playwright.config.ts` checks `process.env.CI`:

| Setting | Local | CI |
|---|---|---|
| Retries for failed tests | 0 | 2 |
| Parallel workers | automatic | 2 |
| `forbidOnly` (blocks `test.only` left in code) | off | on |

---

## 11. How to run everything

### 11.1 First-time setup (once)

```bash
# 1. Install Node.js 22 (or newer LTS). Check the version:
node -v

# 2. Install the project packages:
npm install

# 3. Download the Chromium browser for Playwright:
npx playwright install chromium
```

### 11.2 Daily commands

| Command | What it does |
|---|---|
| `npm test` | runs all UI and API tests |
| `npm run test:ui` | runs only the browser tests |
| `npm run test:api` | runs only the API tests |
| `npm run test:headed` | runs browser tests with a visible window |
| `npm run typecheck` | checks TypeScript types, no tests run |
| `npm run report` | opens the HTML report in your browser |

### 11.3 Run one test file or one test

```bash
npx playwright test tests/ui/login.spec.ts
npx playwright test -g "locked out"          # any test whose name contains "locked out"
```

### 11.4 Debug a failing test

```bash
npx playwright test --debug                  # step through with a debugger
npx playwright show-trace test-results/<folder>/trace.zip   # timeline of every action
```

### 11.5 Reports after a run

- **HTML report**: `playwright-report/index.html` (or `npm run report`). It shows every test, the steps, and screenshots and videos of failures.
- **Traces**: recorded on the first retry. They show every click, every network call and a DOM snapshot at each step.
- **JUnit XML**: `test-results/junit.xml`, read by Jenkins and Azure DevOps.

### 11.6 Change the website or user without editing code

Copy `.env.example` to `.env` and change a value, for example:

```
BASE_URL=https://staging.example.com
```

Environment variables override the defaults in `src/config/env.ts`. `.env` is git-ignored, so your local values stay on your machine.

---

## 12. Common problems and fixes

| Problem | Likely cause | Fix |
|---|---|---|
| `Executable doesn't exist ... chromium` | browser not installed | `npx playwright install chromium` |
| `strict mode violation` | a locator matches more than one element | make the locator narrower, for example `.cart_item [data-test="..."]` |
| `Timeout ... waiting for locator` | the element is missing or has a different `data-test` | open the page, Inspect the element, and update the locator in the page class |
| Test passes locally, fails in CI | timing differences, or a missing `CI` setting | read the trace from the CI artifacts, then add a clear wait such as `waitForURL` |
| `npm ci` fails | `package-lock.json` missing or out of date | run `npm install` locally and commit the lock file |
| Jenkins shows no test results | JUnit plugin missing | install the JUnit plugin in Jenkins |

---

## 13. Extra tools: Postman, SQL Server, Claude AI, test documents

### 13.1 Postman and Newman (API)

`postman/posts.postman_collection.json` holds the same API checks as `tests/api/posts.spec.ts`, written as Postman requests. Each request has a small test script:

```js
pm.test('status is 201', () => pm.response.to.have.status(201));
pm.test('echoes the title', () => pm.expect(pm.response.json().title).to.eql('Newman test'));
```

**Newman** is Postman's command-line runner. It runs the collection without the Postman app:

```bash
npm run test:postman
```

It writes `test-results/newman-junit.xml`, which Jenkins and Azure DevOps read. Use Postman to design and explore requests, and commit the exported collection so CI can run it.

### 13.2 SQL Server (database)

Tests in `tests/db/products-orders.spec.ts` check data rules with SQL queries:

```ts
const rows = await db.query<{ n: number }>(`
  SELECT COUNT(*) AS n
  FROM dbo.Orders o
  LEFT JOIN dbo.Products p ON p.ProductId = o.ProductId
  WHERE p.ProductId IS NULL`);
expect(rows[0].n).toBe(0);   // no order points to a missing product
```

- `src/db/SqlDb.ts` wraps the `mssql` driver. It connects on the first query and retries, because a database container can take time to start.
- `db/init.sql` creates the tables and sample data before the tests run, so every run starts from the same data.
- The tests are skipped unless `DB_ENABLED=true`, so the normal local run works without a database.

Run them locally with Docker:

```bash
docker compose up -d
DB_ENABLED=true npm run test:db
```

In CI, GitHub Actions starts SQL Server as a service container and sets `DB_ENABLED=true` automatically.

### 13.3 Claude AI test-idea generator

`scripts/generate-test-ideas.ts` sends a requirement file to the Claude API and saves the suggested test ideas to `generated/`:

```bash
ANTHROPIC_API_KEY=your-key npm run ai:test-ideas -- docs/requirements/checkout.md
```

The script reads the key only from the environment. Without a key it prints a message and exits normally, so CI stays green. A QA engineer reviews the ideas before writing any test. AI drafts ideas; it does not decide what is correct.

### 13.4 Test documents

- `docs/TEST_PLAN.md`: scope, environments, entry and exit criteria, and where each test lives.
- `docs/DEFECT_TEMPLATE.md`: how to write a defect (summary, steps, expected vs actual, severity, priority, evidence). It maps to Jira fields.
- `docs/requirements/`: plain-text requirements, the input for AI test-idea generation.

---

## 14. Design decisions summary

- **Page objects** keep locators in one place, so UI changes need small fixes.
- **Fixtures** remove repeated setup, such as logging in.
- **`data-test` locators** are stable and designed for test automation.
- **Auto-waiting and web-first assertions** avoid fixed sleeps, so tests are fast and reliable.
- **Public demo sites** let anyone run the project without accounts or secrets.
- **Same tests, three pipelines**: GitHub Actions, Jenkins and Azure DevOps all run the same commands, so the project works in any team's CI tool.
