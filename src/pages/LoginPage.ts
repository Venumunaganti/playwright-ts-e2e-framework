import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** The login screen (https://www.saucedemo.com/). */
export class LoginPage extends BasePage {
  // Locators: found by the data-test attributes the site provides.
  // They are stable, unlike CSS classes that change with styling.
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  /** Opens the login page. Uses baseURL from playwright.config.ts. */
  async open(): Promise<void> {
    await this.page.goto('/');
  }

  /** Types the user name and password, then presses the Login button. */
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
