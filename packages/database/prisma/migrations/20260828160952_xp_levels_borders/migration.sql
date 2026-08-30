-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "xp" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "LevelBorder" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "color" TEXT,
    "minLevel" INTEGER NOT NULL DEFAULT 1,
    "maxLevel" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LevelBorder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollectionCompletion" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "collectionId" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollectionCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LevelBorder_minLevel_idx" ON "LevelBorder"("minLevel");

-- CreateIndex
CREATE INDEX "CollectionCompletion_userId_idx" ON "CollectionCompletion"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "CollectionCompletion_userId_collectionId_key" ON "CollectionCompletion"("userId", "collectionId");

-- AddForeignKey
ALTER TABLE "CollectionCompletion" ADD CONSTRAINT "CollectionCompletion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionCompletion" ADD CONSTRAINT "CollectionCompletion_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE CASCADE ON UPDATE CASCADE;
