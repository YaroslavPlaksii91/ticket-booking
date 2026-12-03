import { NotFoundError } from '../../common/errors.js';
import { eventsRepository } from './events.repository.js';
import type { CreateEventInput, UpdateEventInput } from './events.schemas.js';

export function listEvents() {
  return eventsRepository.findMany();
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
