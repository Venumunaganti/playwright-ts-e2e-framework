import { Page } from '@playwright/test';

/**
 * Every page object extends this class.
 *
 * A "page object" is a class that holds the locators (how to find things on
 * the page) and the actions (what a user can do) for ONE screen. Tests then
 * read like plain English, and when the UI changes we fix only the page class.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Current browser address, useful for URL assertions in tests. */
  currentUrl(): string {
    return this.page.url();
  }
}
