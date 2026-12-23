import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** The shopping cart screen (title "Your Cart"). */
export class CartPage extends BasePage {
  readonly title: Locator;
  readonly cartItems: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.locator('[data-test="title"]');
    this.cartItems = page.locator('.cart_item');
    // Scoped to the cart rows so the product list's names are never matched.
    this.itemNames = page.locator('.cart_item [data-test="inventory-item-name"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  /** Removes a product from the cart page using its slug. */
  async removeItem(productSlug: string): Promise<void> {
    await this.page.locator(`[data-test="remove-${productSlug}"]`).click();
  }

  /** Starts the checkout process. */
  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
