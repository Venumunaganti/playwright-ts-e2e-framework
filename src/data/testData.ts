/**
 * Test data kept in one place. Products and prices match the public demo site.
 * Slugs are the lowercase, dash-separated product names used in data-test ids.
 */
export const products = {
  backpack: {
    name: 'Sauce Labs Backpack',
    slug: 'sauce-labs-backpack',
    price: 29.99,
  },
  bikeLight: {
    name: 'Sauce Labs Bike Light',
    slug: 'sauce-labs-bike-light',
    price: 9.99,
  },
} as const;

/** Customer details used in checkout. Fake values only, no real personal data. */
export const sampleCustomer = {
  firstName: 'Test',
  lastName: 'Automation',
  postalCode: '500001',
};

/** Error texts shown by the demo site, used as exact expectations. */
export const messages = {
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  wrongPassword: 'Epic sadface: Username and password do not match any user in this service',
  usernameRequired: 'Epic sadface: Username is required',
  postalCodeRequired: 'Error: Postal Code is required',
  orderComplete: 'Thank you for your order!',
} as const;
