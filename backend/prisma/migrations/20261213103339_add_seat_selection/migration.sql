-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "seatLabels" TEXT[] DEFAULT ARRAY[]::TEXT[];
