import type { Prisma, EventStatus } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';

interface EventFilters {
  status?: EventStatus;
  search?: string;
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

  create(data: Prisma.EventUncheckedCreateInput) {
    return prisma.event.create({ data });
  },

  update(id: string, data: Prisma.EventUpdateInput) {
    return prisma.event.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.event.delete({ where: { id } });
  },
};
