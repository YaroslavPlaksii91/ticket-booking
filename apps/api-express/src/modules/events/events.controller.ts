import type { Request, Response } from 'express';
import type { IdParams, PaginationQuery } from '../../common/http.schemas.js';
import type { CreateEventInput, UpdateEventInput } from './events.schemas.js';
import {
  createEvent,
  deleteEvent,
  getEventById,
  listEvents,
  updateEvent,
} from './events.service.js';

export async function listEventsController(req: Request, res: Response) {
  // Validated and coerced to numbers by the validate middleware
  const query = req.query as unknown as PaginationQuery;
  res.json(await listEvents(query));
}

export async function getEventController(req: Request<IdParams>, res: Response) {
  res.json(await getEventById(req.params.id));
}

export async function createEventController(
  req: Request<unknown, unknown, CreateEventInput>,
  res: Response,
) {
  const event = await createEvent(req.body);
  res.status(201).json(event);
}

export async function updateEventController(
  req: Request<IdParams, unknown, UpdateEventInput>,
  res: Response,
) {
  res.json(await updateEvent(req.params.id, req.body));
}

export async function deleteEventController(req: Request<IdParams>, res: Response) {
  await deleteEvent(req.params.id);
  res.status(204).end();
}
