import { z } from 'zod';
import { EventStatus } from '../../generated/prisma/client.js';
import { paginationQuerySchema } from '../../common/http.schemas.js';

export const eventStatusSchema = z.enum(EventStatus);
const organizerEventStatusSchema = eventStatusSchema.exclude(['HIDDEN']);

const titleSchema = z.string().trim().min(1).max(200);
const descriptionSchema = z.string().trim().max(5000);

export const createEventSchema = z.strictObject({
  title: titleSchema,
  description: descriptionSchema.default(''),
});

export const updateEventSchema = z.strictObject({
  title: titleSchema.optional(),
  description: descriptionSchema.optional(),
  status: organizerEventStatusSchema.optional(),
});

export const listEventsQuerySchema = paginationQuerySchema.extend({
  status: eventStatusSchema.optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
