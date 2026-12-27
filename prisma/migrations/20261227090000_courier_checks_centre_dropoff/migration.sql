
-- AlterTable
ALTER TABLE "Courier" ADD COLUMN     "idNumber" TEXT,
ADD COLUMN     "idType" TEXT,
ADD COLUMN     "licenceNo" TEXT,
ADD COLUMN     "ridesFor" TEXT;

-- AlterTable
ALTER TABLE "Shipment" ADD COLUMN     "centreId" TEXT,
ADD COLUMN     "receivedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Shipment_centreId_receivedAt_idx" ON "Shipment"("centreId", "receivedAt");

-- AddForeignKey
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_centreId_fkey" FOREIGN KEY ("centreId") REFERENCES "HandoverPoint"("id") ON DELETE SET NULL ON UPDATE CASCADE;

