import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  doublePrecision,
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { v7 as uuidv7 } from 'uuid';

// Prisma owns migrations: this schema mirrors the database for queries.
// `id` and `updated_at` have no database defaults (Prisma fills them in the app),
// so they are set here with `$defaultFn` and `$onUpdate`.

export const eventSeatStatus = pgEnum('EventSeatStatus', ['AVAILABLE', 'BLOCKED', 'HELD', 'SOLD']);
export const eventStatus = pgEnum('EventStatus', ['DRAFT', 'PUBLISHED', 'HIDDEN', 'ARCHIVED']);
export const role = pgEnum('Role', ['USER', 'ORGANIZER', 'ADMIN']);
export const sessionStatus = pgEnum('SessionStatus', ['SCHEDULED', 'CANCELLED', 'FINISHED']);

const id = () =>
  uuid()
    .primaryKey()
    .$defaultFn(() => uuidv7());

const createdAt = () =>
  timestamp('created_at', { withTimezone: true, mode: 'date' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull();

const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true, mode: 'date' })
    .notNull()
    .$onUpdate(() => new Date());

export const users = pgTable(
  'users',
  {
    id: id(),
    email: text().notNull(),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true, mode: 'date' }),
    passwordHash: text('password_hash').notNull(),
    name: text().notNull(),
    role: role().default('USER').notNull(),
    blockedAt: timestamp('blocked_at', { withTimezone: true, mode: 'date' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [uniqueIndex('users_email_key').on(table.email)],
);

export const events = pgTable(
  'events',
  {
    id: id(),
    organizerId: uuid('organizer_id').notNull(),
    title: text().notNull(),
    description: text().default('').notNull(),
    posterUrl: text('poster_url'),
    refundDeadlineHours: integer('refund_deadline_hours'),
    status: eventStatus().default('DRAFT').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('events_organizer_id_idx').on(table.organizerId),
    index('events_created_at_id_idx').on(table.createdAt, table.id),
    index('events_status_created_at_id_idx').on(table.status, table.createdAt, table.id),
    index('events_title_idx').using('gin', table.title.op('gin_trgm_ops')),
    foreignKey({
      columns: [table.organizerId],
      foreignColumns: [users.id],
      name: 'events_organizer_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('restrict'),
  ],
);

export const venues = pgTable(
  'venues',
  {
    id: id(),
    ownerId: uuid('owner_id'),
    name: text().notNull(),
    city: text().notNull(),
    address: text().notNull(),
    layoutConfig: jsonb('layout_config').notNull(),
    isArchived: boolean('is_archived').default(false).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('venues_owner_id_idx').on(table.ownerId),
    foreignKey({
      columns: [table.ownerId],
      foreignColumns: [users.id],
      name: 'venues_owner_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('restrict'),
  ],
);

export const venueSeats = pgTable(
  'venue_seats',
  {
    id: id(),
    venueId: uuid('venue_id').notNull(),
    section: text().notNull(),
    row: integer().notNull(),
    number: integer().notNull(),
    x: doublePrecision().notNull(),
    y: doublePrecision().notNull(),
    isActive: boolean('is_active').default(true).notNull(),
  },
  (table) => [
    uniqueIndex('venue_seats_venue_id_section_row_number_key').on(
      table.venueId,
      table.section,
      table.row,
      table.number,
    ),
    foreignKey({
      columns: [table.venueId],
      foreignColumns: [venues.id],
      name: 'venue_seats_venue_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
  ],
);

export const sessions = pgTable(
  'sessions',
  {
    id: id(),
    eventId: uuid('event_id').notNull(),
    venueId: uuid('venue_id').notNull(),
    startsAt: timestamp('starts_at', { withTimezone: true, mode: 'date' }).notNull(),
    salesStartAt: timestamp('sales_start_at', { withTimezone: true, mode: 'date' }).notNull(),
    salesEndAt: timestamp('sales_end_at', { withTimezone: true, mode: 'date' }).notNull(),
    maxTicketsPerOrder: integer('max_tickets_per_order').default(10).notNull(),
    status: sessionStatus().default('SCHEDULED').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('sessions_event_id_idx').on(table.eventId),
    index('sessions_venue_id_idx').on(table.venueId),
    index('sessions_starts_at_idx').on(table.startsAt),
    foreignKey({
      columns: [table.eventId],
      foreignColumns: [events.id],
      name: 'sessions_event_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    foreignKey({
      columns: [table.venueId],
      foreignColumns: [venues.id],
      name: 'sessions_venue_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('restrict'),
    check('sessions_sales_window_check', sql`${table.salesStartAt} < ${table.salesEndAt}`),
    check('sessions_sales_end_check', sql`${table.salesEndAt} <= ${table.startsAt}`),
    check('sessions_max_tickets_per_order_check', sql`${table.maxTicketsPerOrder} > 0`),
  ],
);

export const priceCategories = pgTable(
  'price_categories',
  {
    id: id(),
    sessionId: uuid('session_id').notNull(),
    name: text().notNull(),
    priceCents: integer('price_cents').notNull(),
    color: text().notNull(),
  },
  (table) => [
    uniqueIndex('price_categories_session_id_name_key').on(table.sessionId, table.name),
    // A constraint, not an index: drizzle-kit creates indexes after foreign keys,
    // and the composite foreign key from event_seats needs this to exist first
    unique('price_categories_id_session_id_key').on(table.id, table.sessionId),
    foreignKey({
      columns: [table.sessionId],
      foreignColumns: [sessions.id],
      name: 'price_categories_session_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    check('price_categories_price_cents_check', sql`${table.priceCents} >= 0`),
  ],
);

export const eventSeats = pgTable(
  'event_seats',
  {
    id: id(),
    sessionId: uuid('session_id').notNull(),
    venueSeatId: uuid('venue_seat_id').notNull(),
    priceCategoryId: uuid('price_category_id').notNull(),
    status: eventSeatStatus().default('AVAILABLE').notNull(),
    heldUntil: timestamp('held_until', { withTimezone: true, mode: 'date' }),
    version: integer().default(0).notNull(),
  },
  (table) => [
    uniqueIndex('event_seats_session_id_venue_seat_id_key').on(table.sessionId, table.venueSeatId),
    index('event_seats_session_id_status_idx').on(table.sessionId, table.status),
    index('event_seats_venue_seat_id_idx').on(table.venueSeatId),
    index('event_seats_price_category_id_session_id_idx').on(
      table.priceCategoryId,
      table.sessionId,
    ),
    foreignKey({
      columns: [table.sessionId],
      foreignColumns: [sessions.id],
      name: 'event_seats_session_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('cascade'),
    foreignKey({
      columns: [table.venueSeatId],
      foreignColumns: [venueSeats.id],
      name: 'event_seats_venue_seat_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('restrict'),
    foreignKey({
      columns: [table.priceCategoryId, table.sessionId],
      foreignColumns: [priceCategories.id, priceCategories.sessionId],
      name: 'event_seats_price_category_id_session_id_fkey',
    })
      .onUpdate('cascade')
      .onDelete('restrict'),
    check(
      'event_seats_held_until_check',
      sql`(${table.status} = 'HELD') = (${table.heldUntil} IS NOT NULL)`,
    ),
  ],
);
