import { NotFoundError } from '../../common/errors.js';
import { eventsRepository } from './events.repository.js';
import type { CreateEventInput, UpdateEventInput } from './events.schemas.js';
import type { PaginationQuery } from '../../common/http.schemas.js';

export async function listEvents({ page, limit }: PaginationQuery) {
  const [items, total] = await Promise.all([
    eventsRepository.findMany({ skip: (page - 1) * limit, take: limit }),
    eventsRepository.count(),
  ]);

  return {
    data: items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getEventById(id: string) {
  const event = await eventsRepository.findById(id);
  if (!event) throw new NotFoundError('Event not found');
  return event;
}

export function createEvent(input: CreateEventInput) {
  return eventsRepository.create(input);
}

export async function updateEvent(id: string, input: UpdateEventInput) {
  await getEventById(id);
  return eventsRepository.update(id, input);
}

export async function deleteEvent(id: string): Promise<void> {
  await getEventById(id);
  await eventsRepository.delete(id);
}
