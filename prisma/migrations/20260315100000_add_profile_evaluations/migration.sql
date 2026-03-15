-- CreateTable
CREATE TABLE "profile_evaluations" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "report_name" TEXT NOT NULL,
    "profile_input" JSONB NOT NULL,
    "report" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profile_evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "profile_evaluations_user_id_idx" ON "profile_evaluations"("user_id");

-- CreateIndex
CREATE INDEX "profile_evaluations_created_at_idx" ON "profile_evaluations"("created_at");

-- AddForeignKey
ALTER TABLE "profile_evaluations" ADD CONSTRAINT "profile_evaluations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
