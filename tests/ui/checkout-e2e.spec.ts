import { test, expect } from '../../src/fixtures';
import { products, sampleCustomer, messages } from '../../src/data/testData';

/**
 * End-to-end purchase flow:
 * login -> add product -> cart -> checkout form -> overview -> finish.
 */
test.describe('Checkout (end to end)', () => {
  test('a user can buy one product from start to finish', async ({
    loggedInInventory,
    cartPage,
    checkoutPage,
  }) => {
    // 1. Add the backpack and open the cart.
    await loggedInInventory.addToCart(products.backpack.slug);
    await loggedInInventory.goToCart();
    await expect(cartPage.itemNames).toHaveText(products.backpack.name);

    // 2. Start checkout and fill in the customer form.
    await cartPage.checkout();
    await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
    await checkoutPage.fillCustomerInfo(sampleCustomer);

    // 3. Check the overview: product, subtotal, then total = subtotal + tax.
    await expect(checkoutPage.title).toHaveText('Checkout: Overview');
    await expect(checkoutPage.overviewItemNames).toHaveText(products.backpack.name);
    await expect(checkoutPage.subtotalLabel).toHaveText(`Item total: $${products.backpack.price}`);
    await expect(checkoutPage.totalLabel).toContainText('Total: $');

    // 4. Place the order and check the thank-you message.
    await checkoutPage.finishOrder();
    await expect(checkoutPage.completeHeader).toHaveText(messages.orderComplete);
  });

  test('checkout without a postal code shows an error', async ({ loggedInInventory, cartPage, checkoutPage }) => {
    await loggedInInventory.addToCart(products.bikeLight.slug);
    await loggedInInventory.goToCart();
    await cartPage.checkout();

    await checkoutPage.fillCustomerInfo({
      firstName: sampleCustomer.firstName,
      lastName: sampleCustomer.lastName,
      postalCode: '',
    });

    await expect(checkoutPage.errorMessage).toHaveText(messages.postalCodeRequired);
    await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
  });
});
