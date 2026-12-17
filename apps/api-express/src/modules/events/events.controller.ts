import type { Request, Response } from 'express';
import type { IdParams } from '../../common/http.schemas.js';
import { getAuthUser } from '../../middlewares/require-auth.js';
import type { CreateEventInput, UpdateEventInput, ListEventsQuery } from './events.schemas.js';
import {
  createEvent,
  deleteEvent,
  getEventById,
  listEvents,
  updateEvent,
  getEventSalesReport,
  hideEvent,
  unhideEvent,
} from './events.service.js';

export async function listEventsController(req: Request, res: Response) {
  // Validated and coerced to numbers by the validate middleware
  const query = req.query as unknown as ListEventsQuery;
  res.json(await listEvents(query));
}

export async function getEventController(req: Request<IdParams>, res: Response) {
  res.json(await getEventById(req.params.id));
}

export async function createEventController(
  req: Request<unknown, unknown, CreateEventInput>,
  res: Response,
) {
  const event = await createEvent(getAuthUser(req).id, req.body);
  res.status(201).json(event);
}

export async function updateEventController(
  req: Request<IdParams, unknown, UpdateEventInput>,
  res: Response,
) {
  res.json(await updateEvent(getAuthUser(req), req.params.id, req.body));
}

export async function deleteEventController(req: Request<IdParams>, res: Response) {
  await deleteEvent(getAuthUser(req), req.params.id);
  res.status(204).end();
}

export async function getEventSalesController(req: Request<IdParams>, res: Response) {
  res.json(await getEventSalesReport(getAuthUser(req), req.params.id));
}

export async function hideEventController(req: Request<IdParams>, res: Response) {
  res.json(await hideEvent(req.params.id));
}

export async function unhideEventController(req: Request<IdParams>, res: Response) {
  res.json(await unhideEvent(req.params.id));
}
