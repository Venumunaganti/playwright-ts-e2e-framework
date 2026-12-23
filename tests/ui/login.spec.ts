import { test, expect } from '../../src/fixtures';
import { env } from '../../src/config/env';
import { messages } from '../../src/data/testData';

/**
 * Login tests: valid login, invalid logins and logout.
 * Each test gets a fresh browser page from the fixtures.
 */
test.describe('Login', () => {
  test('standard user can log in and sees the Products page', async ({ loginPage, inventoryPage }) => {
    await loginPage.open();
    await loginPage.login(env.standardUser, env.standardPassword);

    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items.first()).toBeVisible();
  });

  test('locked out user sees the locked-out message', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(env.lockedOutUser, env.lockedOutPassword);

    await expect(loginPage.errorMessage).toHaveText(messages.lockedOut);
  });

  test('wrong password shows an error and stays on the login page', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(env.standardUser, 'wrong_password');

    await expect(loginPage.errorMessage).toHaveText(messages.wrongPassword);
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('empty username shows a required-field error', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login('', env.standardPassword);

    await expect(loginPage.errorMessage).toHaveText(messages.usernameRequired);
  });

  test('logout returns the user to the login page', async ({ loggedInInventory, loginPage }) => {
    await loggedInInventory.logout();

    await expect(loginPage.loginButton).toBeVisible();
  });
});
