-- CreateEnum
CREATE TYPE "StoryVisibility" AS ENUM ('PUBLIC', 'INTERNAL');

-- AlterTable
ALTER TABLE "BookRead" ALTER COLUMN "author" DROP NOT NULL,
ALTER COLUMN "rating" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Story" ADD COLUMN     "isAnonymous" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "visibility" "StoryVisibility" NOT NULL DEFAULT 'PUBLIC';
