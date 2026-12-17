import { Router } from 'express';
import { idParamsSchema } from '../../common/http.schemas.js';
import { validate } from '../../middlewares/validate.js';
import { requireAuth, requireRole } from '../../middlewares/require-auth.js';
import { createEventSchema, updateEventSchema, listEventsQuerySchema } from './events.schemas.js';
import {
  createEventController,
  deleteEventController,
  getEventController,
  listEventsController,
  updateEventController,
  getEventSalesController,
  hideEventController,
  unhideEventController,
} from './events.controller.js';

export const eventsRouter = Router();

eventsRouter.get('/', validate({ query: listEventsQuerySchema }), listEventsController);
eventsRouter.get('/:id', validate({ params: idParamsSchema }), getEventController);
eventsRouter.get(
  '/:id/sales',
  requireAuth,
  requireRole('ORGANIZER', 'ADMIN'),
  validate({ params: idParamsSchema }),
  getEventSalesController,
);
eventsRouter.post(
  '/',
  requireAuth,
  requireRole('ORGANIZER'),
  validate({ body: createEventSchema }),
  createEventController,
);
eventsRouter.patch(
  '/:id',
  requireAuth,
  requireRole('ORGANIZER'),
  validate({ params: idParamsSchema, body: updateEventSchema }),
  updateEventController,
);
eventsRouter.delete(
  '/:id',
  requireAuth,
  requireRole('ORGANIZER'),
  validate({ params: idParamsSchema }),
  deleteEventController,
);
eventsRouter.post(
  '/:id/hide',
  requireAuth,
  requireRole('ADMIN'),
  validate({ params: idParamsSchema }),
  hideEventController,
);
eventsRouter.post(
  '/:id/unhide',
  requireAuth,
  requireRole('ADMIN'),
  validate({ params: idParamsSchema }),
  unhideEventController,
);
