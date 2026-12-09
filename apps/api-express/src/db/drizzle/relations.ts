import { relations } from 'drizzle-orm/relations';
import {
  users,
  venues,
  sessions,
  eventSeats,
  venueSeats,
  priceCategories,
  events,
} from './schema.js';

export const venuesRelations = relations(venues, ({ one, many }) => ({
  user: one(users, {
    fields: [venues.ownerId],
    references: [users.id],
  }),
  venueSeats: many(venueSeats),
  sessions: many(sessions),
}));

export const usersRelations = relations(users, ({ many }) => ({
  venues: many(venues),
  events: many(events),
}));

export const eventSeatsRelations = relations(eventSeats, ({ one }) => ({
  session: one(sessions, {
    fields: [eventSeats.sessionId],
    references: [sessions.id],
  }),
  venueSeat: one(venueSeats, {
    fields: [eventSeats.venueSeatId],
    references: [venueSeats.id],
  }),
  priceCategory: one(priceCategories, {
    fields: [eventSeats.sessionId],
    references: [priceCategories.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one, many }) => ({
  eventSeats: many(eventSeats),
  event: one(events, {
    fields: [sessions.eventId],
    references: [events.id],
  }),
  venue: one(venues, {
    fields: [sessions.venueId],
    references: [venues.id],
  }),
  priceCategories: many(priceCategories),
}));

export const venueSeatsRelations = relations(venueSeats, ({ one, many }) => ({
  eventSeats: many(eventSeats),
  venue: one(venues, {
    fields: [venueSeats.venueId],
    references: [venues.id],
  }),
}));

export const priceCategoriesRelations = relations(priceCategories, ({ one, many }) => ({
  eventSeats: many(eventSeats),
  session: one(sessions, {
    fields: [priceCategories.sessionId],
    references: [sessions.id],
  }),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  user: one(users, {
    fields: [events.organizerId],
    references: [users.id],
  }),
  sessions: many(sessions),
}));
