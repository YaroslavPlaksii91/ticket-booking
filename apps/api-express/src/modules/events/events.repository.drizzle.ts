import { and, count, desc, eq, ilike, sql, type SQL } from 'drizzle-orm';
import {
  eventSeatStatus,
  eventSeats,
  events,
  priceCategories,
  sessions,
} from '../../db/drizzle/schema.js';
import type { EventStatus } from '../../generated/prisma/client.js';
import { db } from '../../lib/drizzle.js';
import { NotFoundError } from '../../common/errors.js';

interface EventFilters {
  status?: EventStatus;
  search?: string;
}

type NewEvent = typeof events.$inferInsert;

function buildWhere({ status, search }: EventFilters): SQL | undefined {
  return and(
    status ? eq(events.status, status) : undefined,
    search ? ilike(events.title, `%${search}%`) : undefined,
  );
}

type SeatStatus = (typeof eventSeatStatus.enumValues)[number];

function countSeatsWithStatus(status: SeatStatus) {
  return sql<number>`count(${eventSeats.id}) filter (where ${eventSeats.status} = ${status})`.mapWith(
    Number,
  );
}

export const eventsRepository = {
  findMany(filters: EventFilters, { skip, take }: { skip: number; take: number }) {
    return db
      .select()
      .from(events)
      .where(buildWhere(filters))
      .orderBy(desc(events.createdAt), desc(events.id))
      .limit(take)
      .offset(skip);
  },

  async count(filters: EventFilters) {
    const [row] = await db.select({ value: count() }).from(events).where(buildWhere(filters));
    return row?.value ?? 0;
  },

  async findById(id: string) {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event ?? null;
  },

  async create(data: NewEvent) {
    const [event] = await db.insert(events).values(data).returning();
    if (!event) throw new Error('Insert returned no rows');
    return event;
  },

  async update(id: string, data: Partial<NewEvent>) {
    const [event] = await db.update(events).set(data).where(eq(events.id, id)).returning();
    if (!event) throw new NotFoundError('Event not found');
    return event;
  },

  async delete(id: string) {
    const [event] = await db.delete(events).where(eq(events.id, id)).returning();
    if (!event) throw new NotFoundError('Event not found');
    return event;
  },

  findSalesReport(eventId: string) {
    return db
      .select({
        sessionId: sessions.id,
        startsAt: sessions.startsAt,
        totalSeats: count(eventSeats.id),
        available: countSeatsWithStatus('AVAILABLE'),
        held: countSeatsWithStatus('HELD'),
        sold: countSeatsWithStatus('SOLD'),
        blocked: countSeatsWithStatus('BLOCKED'),
        revenueCents:
          sql<number>`coalesce(sum(${priceCategories.priceCents}) filter (where ${eventSeats.status} = 'SOLD'), 0)`.mapWith(
            Number,
          ),
      })
      .from(sessions)
      .leftJoin(eventSeats, eq(eventSeats.sessionId, sessions.id))
      .leftJoin(priceCategories, eq(priceCategories.id, eventSeats.priceCategoryId))
      .where(eq(sessions.eventId, eventId))
      .groupBy(sessions.id, sessions.startsAt)
      .orderBy(sessions.startsAt);
  },
};
