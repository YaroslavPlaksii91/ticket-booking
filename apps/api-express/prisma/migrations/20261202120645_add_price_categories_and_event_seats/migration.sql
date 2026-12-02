-- CreateEnum
CREATE TYPE "EventSeatStatus" AS ENUM ('AVAILABLE', 'BLOCKED', 'HELD', 'SOLD');

-- CreateTable
CREATE TABLE "price_categories" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "price_cents" INTEGER NOT NULL,
    "color" TEXT NOT NULL,

    CONSTRAINT "price_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_seats" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "venue_seat_id" UUID NOT NULL,
    "price_category_id" UUID NOT NULL,
    "status" "EventSeatStatus" NOT NULL DEFAULT 'AVAILABLE',
    "held_until" TIMESTAMPTZ,
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "event_seats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "price_categories_session_id_name_key" ON "price_categories"("session_id", "name");

-- CreateIndex
CREATE UNIQUE INDEX "price_categories_id_session_id_key" ON "price_categories"("id", "session_id");

-- CreateIndex
CREATE INDEX "event_seats_session_id_status_idx" ON "event_seats"("session_id", "status");

-- CreateIndex
CREATE INDEX "event_seats_venue_seat_id_idx" ON "event_seats"("venue_seat_id");

-- CreateIndex
CREATE INDEX "event_seats_price_category_id_session_id_idx" ON "event_seats"("price_category_id", "session_id");

-- CreateIndex
CREATE UNIQUE INDEX "event_seats_session_id_venue_seat_id_key" ON "event_seats"("session_id", "venue_seat_id");

-- AddForeignKey
ALTER TABLE "price_categories" ADD CONSTRAINT "price_categories_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_seats" ADD CONSTRAINT "event_seats_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_seats" ADD CONSTRAINT "event_seats_venue_seat_id_fkey" FOREIGN KEY ("venue_seat_id") REFERENCES "venue_seats"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_seats" ADD CONSTRAINT "event_seats_price_category_id_session_id_fkey" FOREIGN KEY ("price_category_id", "session_id") REFERENCES "price_categories"("id", "session_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Business rules Prisma schema cannot express
ALTER TABLE "price_categories"
  ADD CONSTRAINT "price_categories_price_cents_check" CHECK ("price_cents" >= 0);

ALTER TABLE "event_seats"
  ADD CONSTRAINT "event_seats_held_until_check" CHECK (("status" = 'HELD') = ("held_until" IS NOT NULL));