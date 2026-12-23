import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { env } from '../config/env';

/**
 * Fixtures are ready-made objects that Playwright creates for each test.
 * A test asks for them by name in its first argument, for example:
 *   test('x', async ({ loginPage }) => { ... })
 * Playwright builds the page objects with a fresh browser page for each test,
 * so tests never share state.
 */
type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  /** Opens the site and logs in as the standard user. Returns the product page. */
  loggedInInventory: InventoryPage;
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  loggedInInventory: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(env.standardUser, env.standardPassword);
    const inventory = new InventoryPage(page);
    await use(inventory);
  },
});

export { expect };
