CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateIndex
CREATE INDEX "events_title_idx" ON "events" USING GIN ("title" gin_trgm_ops);
