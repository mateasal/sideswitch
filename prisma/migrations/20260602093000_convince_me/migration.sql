-- DropForeignKey
ALTER TABLE "Persona" DROP CONSTRAINT "Persona_personaSetId_fkey";

-- DropForeignKey
ALTER TABLE "PromptLog" DROP CONSTRAINT "PromptLog_debateId_fkey";

-- DropForeignKey
ALTER TABLE "Vote" DROP CONSTRAINT "Vote_debateId_fkey";

-- DropTable
DROP TABLE "Debate";

-- DropTable
DROP TABLE "Persona";

-- DropTable
DROP TABLE "PersonaSet";

-- DropTable
DROP TABLE "PromptLog";

-- DropTable
DROP TABLE "Vote";

-- CreateTable
CREATE TABLE "Topic" (
    "id" TEXT NOT NULL,
    "claim" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "aiStance" TEXT NOT NULL,
    "framing" TEXT,
    "scheduledFor" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Topic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Game" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "userStance" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "persuasionScore" INTEGER NOT NULL DEFAULT 50,
    "finalScore" INTEGER,
    "outcome" TEXT,
    "verdict" TEXT,
    "shareSummary" TEXT,
    "playerId" TEXT,
    "modelName" TEXT,
    "modelVersion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Turn" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "turnNumber" INTEGER NOT NULL,
    "userArgument" TEXT NOT NULL,
    "aiRebuttal" TEXT NOT NULL,
    "persuasionDelta" INTEGER NOT NULL,
    "persuasionAfter" INTEGER NOT NULL,
    "feedback" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Turn_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Topic_scheduledFor_key" ON "Topic"("scheduledFor");

-- CreateIndex
CREATE UNIQUE INDEX "Game_slug_key" ON "Game"("slug");

-- CreateIndex
CREATE INDEX "Game_topicId_idx" ON "Game"("topicId");

-- CreateIndex
CREATE INDEX "Game_playerId_idx" ON "Game"("playerId");

-- CreateIndex
CREATE INDEX "Turn_gameId_idx" ON "Turn"("gameId");

-- CreateIndex
CREATE UNIQUE INDEX "Turn_gameId_turnNumber_key" ON "Turn"("gameId", "turnNumber");

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Turn" ADD CONSTRAINT "Turn_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

