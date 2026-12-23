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

  /**
   * SQL Server for the DB tests. Off by default so local runs without a
   * database still pass. CI and docker-compose turn it on with DB_ENABLED=true.
   * DB_PASSWORD has a throwaway default for the local docker-compose database only.
   */
  db: {
    enabled: process.env.DB_ENABLED === 'true',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 1433),
    name: process.env.DB_NAME ?? 'master',
    user: process.env.DB_USER ?? 'sa',
    password: process.env.DB_PASSWORD ?? 'Local_Dev_Passw0rd!',
  },
} as const;
