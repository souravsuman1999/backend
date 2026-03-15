-- =============================================================================
-- Run this entire script in Supabase SQL Editor to apply pending migrations
-- without using Prisma migrate (avoids advisory lock timeout P1002).
-- Then run the commands at the bottom of this file in your terminal.
-- =============================================================================

-- Migration: 20260315100000_add_profile_evaluations
-- CreateTable
CREATE TABLE IF NOT EXISTS "profile_evaluations" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "report_name" TEXT NOT NULL,
    "profile_input" JSONB NOT NULL,
    "report" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profile_evaluations_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "profile_evaluations_user_id_idx" ON "profile_evaluations"("user_id");
CREATE INDEX IF NOT EXISTS "profile_evaluations_created_at_idx" ON "profile_evaluations"("created_at");

-- AddForeignKey (only if constraint doesn't exist)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profile_evaluations_user_id_fkey'
  ) THEN
    ALTER TABLE "profile_evaluations"
    ADD CONSTRAINT "profile_evaluations_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
