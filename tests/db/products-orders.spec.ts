import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { SqlDb } from '../../src/db/SqlDb';
import { env } from '../../src/config/env';

/**
 * SQL Server data validation.
 * The tests build a small schema (db/init.sql), then check data rules that
 * the application depends on: prices, stock, unique names, no orphan orders,
 * and correct order totals. They run only when DB_ENABLED=true.
 */
test.describe('SQL Server data validation', () => {
  test.skip(!env.db.enabled, 'Set DB_ENABLED=true and start SQL Server to run these tests');

  let db: SqlDb;

  test.beforeAll(async () => {
    db = new SqlDb(env.db);
    const script = fs.readFileSync(path.join(__dirname, '../../db/init.sql'), 'utf-8');
    await db.execute(script);
  });

  test.afterAll(async () => {
    await db?.close();
  });

  test('every product has a positive price and non-negative stock', async () => {
    const rows = await db.query<{ Name: string; Price: number; Stock: number }>(
      'SELECT Name, Price, Stock FROM dbo.Products'
    );

    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row.Price, `price of ${row.Name}`).toBeGreaterThan(0);
      expect(row.Stock, `stock of ${row.Name}`).toBeGreaterThanOrEqual(0);
    }
  });

  test('product names are unique', async () => {
    const duplicates = await db.query(
      'SELECT Name FROM dbo.Products GROUP BY Name HAVING COUNT(*) > 1'
    );

    expect(duplicates).toHaveLength(0);
  });

  test('every order points to an existing product (no orphan orders)', async () => {
    const rows = await db.query<{ n: number }>(`
      SELECT COUNT(*) AS n
      FROM dbo.Orders o
      LEFT JOIN dbo.Products p ON p.ProductId = o.ProductId
      WHERE p.ProductId IS NULL`);

    expect(rows[0].n).toBe(0);
  });

  test('order total equals quantity multiplied by unit price', async () => {
    const rows = await db.query<{ n: number }>(`
      SELECT COUNT(*) AS n
      FROM dbo.Orders
      WHERE TotalAmount <> Quantity * UnitPrice`);

    expect(rows[0].n).toBe(0);
  });

  test('order unit prices match the current product prices', async () => {
    const rows = await db.query<{ n: number }>(`
      SELECT COUNT(*) AS n
      FROM dbo.Orders o
      JOIN dbo.Products p ON p.ProductId = o.ProductId
      WHERE o.UnitPrice <> p.Price`);

    expect(rows[0].n).toBe(0);
  });

  test('database rejects an order with zero quantity', async () => {
    await expect(
      db.execute(
        "INSERT INTO dbo.Orders (CustomerName, ProductId, Quantity, UnitPrice) VALUES (N'Bad', 1, 0, 1.00)"
      )
    ).rejects.toThrow();
  });

  test('database rejects a product with a negative price', async () => {
    await expect(
      db.execute("INSERT INTO dbo.Products (Name, Price, Stock) VALUES (N'Bad product', -1.00, 5)")
    ).rejects.toThrow();
  });
});
