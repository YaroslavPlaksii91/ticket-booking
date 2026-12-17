import { ConflictError, ForbiddenError, NotFoundError } from '../../common/errors.js';
import type { AuthUser } from '../../lib/jwt.js';
import { eventsRepository } from './events.repository.js';
import type { CreateEventInput, UpdateEventInput, ListEventsQuery } from './events.schemas.js';

function assertOwner(organizerId: string, actorId: string) {
  if (organizerId !== actorId) {
    throw new ForbiddenError('You can only manage your own events');
  }
}

export async function listEvents({ page, limit, ...filters }: ListEventsQuery) {
  const [items, total] = await Promise.all([
    eventsRepository.findMany(filters, { skip: (page - 1) * limit, take: limit }),
    eventsRepository.count(filters),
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

export function createEvent(organizerId: string, input: CreateEventInput) {
  return eventsRepository.create({ ...input, organizerId });
}

export async function updateEvent(actor: AuthUser, id: string, input: UpdateEventInput) {
  const event = await getEventById(id);
  assertOwner(event.organizerId, actor.id);

  if (input.status && event.status === 'HIDDEN') {
    throw new ForbiddenError('This event was hidden by an admin');
  }

  return eventsRepository.update(id, input);
}

export async function deleteEvent(actor: AuthUser, id: string): Promise<void> {
  const event = await getEventById(id);
  assertOwner(event.organizerId, actor.id);
  await eventsRepository.delete(id);
}

export async function getEventSalesReport(actor: AuthUser, id: string) {
  const event = await getEventById(id);
  if (actor.role !== 'ADMIN') assertOwner(event.organizerId, actor.id);

  const sessions = await eventsRepository.findSalesReport(id);
  return { eventId: id, sessions };
}

export async function hideEvent(id: string) {
  await getEventById(id);
  return eventsRepository.update(id, { status: 'HIDDEN' });
}

export async function unhideEvent(id: string) {
  const event = await getEventById(id);
  if (event.status !== 'HIDDEN') {
    throw new ConflictError('Event is not hidden');
  }
  return eventsRepository.update(id, { status: 'DRAFT' });
}
