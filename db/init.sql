-- Test database schema and seed data.
-- Runs before the DB tests, so every run starts from the same known data.

IF OBJECT_ID('dbo.Orders', 'U') IS NOT NULL DROP TABLE dbo.Orders;
IF OBJECT_ID('dbo.Products', 'U') IS NOT NULL DROP TABLE dbo.Products;

CREATE TABLE dbo.Products (
    ProductId INT IDENTITY(1,1) PRIMARY KEY,
    Name      NVARCHAR(100) NOT NULL UNIQUE,
    Price     DECIMAL(10,2) NOT NULL CHECK (Price > 0),
    Stock     INT           NOT NULL CHECK (Stock >= 0)
);

CREATE TABLE dbo.Orders (
    OrderId      INT IDENTITY(1,1) PRIMARY KEY,
    CustomerName NVARCHAR(100) NOT NULL,
    ProductId    INT           NOT NULL REFERENCES dbo.Products (ProductId),
    Quantity     INT           NOT NULL CHECK (Quantity > 0),
    UnitPrice    DECIMAL(10,2) NOT NULL,
    TotalAmount  AS (Quantity * UnitPrice) PERSISTED,
    CreatedAt    DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
);

INSERT INTO dbo.Products (Name, Price, Stock) VALUES
    (N'Sauce Labs Backpack',   29.99, 50),
    (N'Sauce Labs Bike Light',  9.99, 100),
    (N'Sauce Labs Onesie',      7.99, 0);

INSERT INTO dbo.Orders (CustomerName, ProductId, Quantity, UnitPrice) VALUES
    (N'Test Automation', 1, 2, 29.99),
    (N'Test Automation', 2, 1, 9.99);
