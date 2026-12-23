import { test, expect } from '../../src/fixtures';
import { products } from '../../src/data/testData';

/**
 * Product list and cart tests. Every test starts already logged in,
 * using the loggedInInventory fixture.
 */
test.describe('Products and cart', () => {
  test('adding a product updates the cart badge to 1', async ({ loggedInInventory }) => {
    await loggedInInventory.addToCart(products.backpack.slug);

    await expect(loggedInInventory.cartBadge).toHaveText('1');
  });

  test('a product added from the list appears in the cart', async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.addToCart(products.backpack.slug);
    await loggedInInventory.goToCart();

    await expect(cartPage.title).toHaveText('Your Cart');
    await expect(cartPage.itemNames).toHaveText(products.backpack.name);
  });

  test('removing a product from the list empties the badge', async ({ loggedInInventory }) => {
    await loggedInInventory.addToCart(products.backpack.slug);
    await loggedInInventory.removeFromCart(products.backpack.slug);

    await expect(loggedInInventory.cartBadge).toHaveCount(0);
  });

  test('sorting by price low to high lists the cheapest product first', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('lohi');

    const prices = await loggedInInventory.getPricesAsNumbers();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('sorting by name A to Z lists "Sauce Labs Backpack" before "Sauce Labs Bike Light"', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('az');

    await expect(loggedInInventory.itemNames.first()).toHaveText(products.backpack.name);
  });
});
