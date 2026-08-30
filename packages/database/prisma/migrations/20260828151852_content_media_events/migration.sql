-- DropIndex
DROP INDEX "UserAnswer_userId_questionId_key";

-- AlterTable
ALTER TABLE "Card" ADD COLUMN     "imageUrl" TEXT;

-- AlterTable
ALTER TABLE "Collection" ADD COLUMN     "maxCards" INTEGER;

-- AlterTable
ALTER TABLE "Creature" ADD COLUMN     "imageUrl" TEXT;

-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'CHOICE';

-- AlterTable
ALTER TABLE "Redemption" ADD COLUMN     "rewardId" TEXT;

-- AlterTable
ALTER TABLE "Reward" ADD COLUMN     "remaining" INTEGER,
ADD COLUMN     "stock" INTEGER;

-- AlterTable
ALTER TABLE "UserAnswer" ADD COLUMN     "text" TEXT,
ALTER COLUMN "answerId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "Biome" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Biome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Species" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Species_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Biome_name_key" ON "Biome"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Species_name_key" ON "Species"("name");

-- CreateIndex
CREATE INDEX "UserAnswer_userId_questionId_idx" ON "UserAnswer"("userId", "questionId");
