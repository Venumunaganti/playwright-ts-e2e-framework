/**
 * Central place for settings.
 *
 * Every value can be overridden with an environment variable, for example:
 *   BASE_URL=https://staging.example.com npm test
 *
 * The defaults point at public practice sites, so the project runs
 * out of the box. No personal data or secrets are stored here.
 */
export const env = {
  /** The website under test (UI tests). */
  baseUrl: process.env.BASE_URL ?? 'https://www.saucedemo.com',

  /** The REST API under test (API tests). */
  apiBaseUrl: process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com',

  /** Demo login users published by saucedemo.com for testing. */
  standardUser: process.env.STANDARD_USER ?? 'standard_user',
  standardPassword: process.env.STANDARD_PASSWORD ?? 'secret_sauce',
  lockedOutUser: process.env.LOCKED_OUT_USER ?? 'locked_out_user',
  lockedOutPassword: process.env.LOCKED_OUT_PASSWORD ?? 'secret_sauce',
} as const;
