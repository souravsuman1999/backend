-- CreateTable
CREATE TABLE "mba_schools" (
    "id" TEXT NOT NULL,
    "school_name" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "ranking" INTEGER,
    "avg_gmat" INTEGER,
    "acceptance_rate" TEXT,
    "region" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mba_schools_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "mba_schools_country_idx" ON "mba_schools"("country");

-- CreateIndex
CREATE INDEX "mba_schools_region_idx" ON "mba_schools"("region");

-- CreateIndex
CREATE INDEX "mba_schools_ranking_idx" ON "mba_schools"("ranking");
