import type { Prisma, EventStatus } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';

interface EventFilters {
  status?: EventStatus;
  search?: string;
}

interface CreateEventData {
  organizerId: string;
  title: string;
  description: string;
}

interface UpdateEventData {
  title?: string;
  description?: string;
  status?: EventStatus;
}

interface SessionSalesRow {
  sessionId: string;
  startsAt: Date;
  totalSeats: number;
  available: number;
  held: number;
  sold: number;
  blocked: number;
  revenueCents: number;
}

function buildWhere({ status, search }: EventFilters): Prisma.EventWhereInput {
  return {
    status,
    title: search ? { contains: search, mode: 'insensitive' } : undefined,
  };
}

export const eventsRepository = {
  findMany(filters: EventFilters, { skip, take }: { skip: number; take: number }) {
    return prisma.event.findMany({
      where: buildWhere(filters),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip,
      take,
    });
  },

  count(filters: EventFilters) {
    return prisma.event.count({ where: buildWhere(filters) });
  },

  findById(id: string) {
    return prisma.event.findUnique({ where: { id } });
  },

  create(data: CreateEventData) {
    return prisma.event.create({ data });
  },

  update(id: string, data: UpdateEventData) {
    return prisma.event.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.event.delete({ where: { id } });
  },

  findSalesReport(eventId: string) {
    return prisma.$queryRaw<SessionSalesRow[]>`
      SELECT
        s.id AS "sessionId",
        s.starts_at AS "startsAt",
        count(es.id)::int AS "totalSeats",
        (count(es.id) FILTER (WHERE es.status = 'AVAILABLE'))::int AS "available",
        (count(es.id) FILTER (WHERE es.status = 'HELD'))::int AS "held",
        (count(es.id) FILTER (WHERE es.status = 'SOLD'))::int AS "sold",
        (count(es.id) FILTER (WHERE es.status = 'BLOCKED'))::int AS "blocked",
        coalesce(sum(pc.price_cents) FILTER (WHERE es.status = 'SOLD'), 0)::int AS "revenueCents"
      FROM sessions s
      LEFT JOIN event_seats es ON es.session_id = s.id
      LEFT JOIN price_categories pc ON pc.id = es.price_category_id
      WHERE s.event_id = ${eventId}::uuid
      GROUP BY s.id, s.starts_at
      ORDER BY s.starts_at
    `;
  },
};
