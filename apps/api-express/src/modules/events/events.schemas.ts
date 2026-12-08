import { z } from 'zod';
import { EventStatus } from '../../generated/prisma/client.js';
import { paginationQuerySchema } from '../../common/http.schemas.js';

export const eventStatusSchema = z.enum(EventStatus);

const titleSchema = z.string().trim().min(1).max(200);
const descriptionSchema = z.string().trim().max(5000);

export const createEventSchema = z.strictObject({
  // Temporary: replaced by the authenticated user on the auth day
  organizerId: z.uuid(),
  title: titleSchema,
  description: descriptionSchema.default(''),
});

export const updateEventSchema = z.strictObject({
  title: titleSchema.optional(),
  description: descriptionSchema.optional(),
  status: eventStatusSchema.optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const listEventsQuerySchema = paginationQuerySchema.extend({
  status: eventStatusSchema.optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
