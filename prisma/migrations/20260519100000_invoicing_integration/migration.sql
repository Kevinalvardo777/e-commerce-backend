CREATE TYPE "InvoiceProvider" AS ENUM ('CONTIFICO', 'SRI_DIRECTO', 'MANUAL');
CREATE TYPE "InvoiceStatus" AS ENUM ('PENDIENTE', 'ENVIADO', 'AUTORIZADO', 'ERROR');

CREATE TABLE "Invoice" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "provider" "InvoiceProvider" NOT NULL DEFAULT 'CONTIFICO',
  "status" "InvoiceStatus" NOT NULL DEFAULT 'PENDIENTE',
  "invoiceNumber" TEXT,
  "accessKey" TEXT,
  "rideUrl" TEXT,
  "xmlUrl" TEXT,
  "providerPayload" JSONB,
  "providerMessage" TEXT,
  "sentAt" TIMESTAMP(3),
  "authorizedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Invoice_orderId_key" ON "Invoice"("orderId");

ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

