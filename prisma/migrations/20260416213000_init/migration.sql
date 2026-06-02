CREATE TABLE "PersonaSet" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PersonaSet_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Persona" (
    "id" TEXT NOT NULL,
    "personaSetId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "shortLabel" TEXT NOT NULL,
    "worldview" TEXT NOT NULL,
    "priorities" JSONB NOT NULL,
    "speakingStyle" TEXT NOT NULL,
    "voteLogic" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "Persona_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Debate" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "countryCode" TEXT,
    "languageCode" TEXT NOT NULL DEFAULT 'en',
    "tone" TEXT NOT NULL DEFAULT 'neutral',
    "status" TEXT NOT NULL DEFAULT 'completed',
    "personaSetVersion" INTEGER NOT NULL,
    "inputHash" TEXT,
    "modelName" TEXT NOT NULL,
    "modelVersion" TEXT,
    "safetyFlag" BOOLEAN NOT NULL DEFAULT false,
    "result" JSONB NOT NULL,
    "shareTitle" TEXT,
    "shareSummary" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Debate_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Vote" (
    "id" TEXT NOT NULL,
    "debateId" TEXT NOT NULL,
    "personaCode" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,

    CONSTRAINT "Vote_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PromptLog" (
    "id" TEXT NOT NULL,
    "debateId" TEXT,
    "requestPayload" JSONB NOT NULL,
    "responsePayload" JSONB NOT NULL,
    "latencyMs" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PromptLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PersonaSet_slug_key" ON "PersonaSet"("slug");
CREATE UNIQUE INDEX "Persona_personaSetId_code_key" ON "Persona"("personaSetId", "code");
CREATE INDEX "Persona_personaSetId_sortOrder_idx" ON "Persona"("personaSetId", "sortOrder");
CREATE UNIQUE INDEX "Debate_slug_key" ON "Debate"("slug");
CREATE INDEX "Vote_debateId_idx" ON "Vote"("debateId");
CREATE INDEX "PromptLog_debateId_idx" ON "PromptLog"("debateId");

ALTER TABLE "Persona" ADD CONSTRAINT "Persona_personaSetId_fkey" FOREIGN KEY ("personaSetId") REFERENCES "PersonaSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_debateId_fkey" FOREIGN KEY ("debateId") REFERENCES "Debate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PromptLog" ADD CONSTRAINT "PromptLog_debateId_fkey" FOREIGN KEY ("debateId") REFERENCES "Debate"("id") ON DELETE SET NULL ON UPDATE CASCADE;
