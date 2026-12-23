import sql from 'mssql';

export interface DbSettings {
  host: string;
  port: number;
  name: string;
  user: string;
  password: string;
}

/**
 * Small SQL Server helper built on the "mssql" driver.
 * It connects lazily (on the first query) and retries, because a SQL Server
 * container can take a little while to start in CI.
 */
export class SqlDb {
  private pool?: sql.ConnectionPool;

  constructor(private readonly settings: DbSettings) {}

  private async getPool(): Promise<sql.ConnectionPool> {
    if (this.pool) {
      return this.pool;
    }
    const config: sql.config = {
      server: this.settings.host,
      port: this.settings.port,
      database: this.settings.name,
      user: this.settings.user,
      password: this.settings.password,
      connectionTimeout: 15_000,
      options: { encrypt: true, trustServerCertificate: true },
    };

    let lastError: unknown;
    for (let attempt = 1; attempt <= 20; attempt++) {
      try {
        this.pool = await new sql.ConnectionPool(config).connect();
        return this.pool;
      } catch (error) {
        lastError = error;
        await new Promise((resolve) => setTimeout(resolve, 3_000));
      }
    }
    throw new Error(`Could not connect to SQL Server after retries: ${String(lastError)}`);
  }

  /** Runs a SELECT and returns the rows. */
  async query<T = Record<string, unknown>>(text: string): Promise<T[]> {
    const pool = await this.getPool();
    const result = await pool.request().query<T>(text);
    return result.recordset;
  }

  /** Runs one or more statements as a batch (for DDL and inserts). */
  async execute(script: string): Promise<void> {
    const pool = await this.getPool();
    await pool.request().batch(script);
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.close();
      this.pool = undefined;
    }
  }
}
