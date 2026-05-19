ALTER TABLE "Product"
ADD COLUMN "lowStockThreshold" INTEGER NOT NULL DEFAULT 50;

UPDATE "Product"
SET "lowStockThreshold" = CASE
  WHEN "code" IN ('BOLI-003', 'ACRO-A0') THEN 50
  ELSE 80
END
WHERE "companyId" = 'PROMERCA';

