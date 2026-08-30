-- AlterEnum
ALTER TYPE "RewardType" ADD VALUE 'MONEY';

-- AlterTable
ALTER TABLE "Redemption" ADD COLUMN     "data" JSONB;

-- AlterTable
ALTER TABLE "Reward" ADD COLUMN     "imageUrl" TEXT;
