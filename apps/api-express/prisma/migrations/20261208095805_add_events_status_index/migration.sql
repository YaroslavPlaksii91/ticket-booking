-- CreateIndex
CREATE INDEX "events_status_created_at_id_idx" ON "events"("status", "created_at", "id");
