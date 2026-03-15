-- CreateTable
CREATE TABLE "ResumeAi" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "file_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResumeAi_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ResumeAi_user_id_idx" ON "ResumeAi"("user_id");

-- CreateIndex
CREATE INDEX "ResumeAi_created_at_idx" ON "ResumeAi"("created_at");

-- AddForeignKey
ALTER TABLE "ResumeAi" ADD CONSTRAINT "ResumeAi_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
