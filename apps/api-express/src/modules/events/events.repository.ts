import type { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';

export const eventsRepository = {
  findMany({ skip, take }: { skip: number; take: number }) {
    return prisma.event.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip,
      take,
    });
  },

  count() {
    return prisma.event.count();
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
