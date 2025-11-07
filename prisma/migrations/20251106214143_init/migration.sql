-- CreateTable
CREATE TABLE "log_entries" (
    "id" UUID NOT NULL,
    "timestamp" TIMESTAMPTZ(3) NOT NULL,
    "hostname" VARCHAR(128) NOT NULL,
    "facility" VARCHAR(10) NOT NULL,
    "level" VARCHAR(10) NOT NULL,
    "process" VARCHAR(50) NOT NULL,
    "pid" INTEGER,
    "message" TEXT NOT NULL,
    "source_file" VARCHAR(100) NOT NULL,
    "ingestion_time" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "log_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "log_entries_timestamp_idx" ON "log_entries"("timestamp");

-- CreateIndex
CREATE INDEX "log_entries_hostname_idx" ON "log_entries"("hostname");

-- CreateIndex
CREATE INDEX "log_entries_level_idx" ON "log_entries"("level");

-- CreateIndex
CREATE INDEX "log_entries_facility_level_idx" ON "log_entries"("facility", "level");

-- CreateIndex
CREATE INDEX "log_entries_source_file_idx" ON "log_entries"("source_file");
