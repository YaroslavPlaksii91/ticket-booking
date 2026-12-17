import { config } from '../src/config.js';
import { prisma } from '../src/lib/prisma.js';
import type { Prisma } from '../src/generated/prisma/client.js';
import { hashPassword } from '../src/lib/password.js';

async function clean() {
  await prisma.$executeRaw`TRUNCATE TABLE users, venues RESTART IDENTITY CASCADE`;
}

// Shared password for all seed users, for local development only
const SEED_PASSWORD = 'password123';

// Fixed ids so requests/*.http keep working after re-seeding
const SEED_USER_IDS = {
  admin: '01930000-0000-7000-8000-000000000001',
  organizer: '01930000-0000-7000-8000-000000000002',
  buyer: '01930000-0000-7000-8000-000000000003',
  otherOrganizer: '01930000-0000-7000-8000-000000000004',
};

async function seedUsers() {
  const passwordHash = await hashPassword(SEED_PASSWORD);
  const verifiedAt = new Date();

  const admin = await prisma.user.create({
    data: {
      id: SEED_USER_IDS.admin,
      email: 'admin@booking.local',
      name: 'Platform Admin',
      role: 'ADMIN',
      passwordHash,
      emailVerifiedAt: verifiedAt,
    },
  });

  const organizer = await prisma.user.create({
    data: {
      id: SEED_USER_IDS.organizer,
      email: 'organizer@booking.local',
      name: 'Ternopil Concert Agency',
      role: 'ORGANIZER',
      passwordHash,
      emailVerifiedAt: verifiedAt,
    },
  });

  const buyer = await prisma.user.create({
    data: {
      id: SEED_USER_IDS.buyer,
      email: 'buyer@booking.local',
      name: 'Test Buyer',
      passwordHash,
      emailVerifiedAt: verifiedAt,
    },
  });

  const otherOrganizer = await prisma.user.create({
    data: {
      id: SEED_USER_IDS.otherOrganizer,
      email: 'organizer2@booking.local',
      name: 'Lviv Events',
      role: 'ORGANIZER',
      passwordHash,
      emailVerifiedAt: verifiedAt,
    },
  });

  return { admin, organizer, buyer, otherOrganizer };
}

const hallLayout = {
  sections: [
    { name: 'Parterre', rows: 10, seatsPerRow: 20 },
    { name: 'Balcony', rows: 4, seatsPerRow: 16 },
  ],
};

async function seedVenue() {
  const venue = await prisma.venue.create({
    data: {
      name: 'City Concert Hall',
      city: 'Ternopil',
      address: '1 Shevchenka Ave',
      layoutConfig: hallLayout,
    },
  });

  const maxSeatsPerRow = Math.max(...hallLayout.sections.map((s) => s.seatsPerRow));
  const seats: Prisma.VenueSeatCreateManyInput[] = [];
  let y = 0;

  for (const section of hallLayout.sections) {
    const offset = (maxSeatsPerRow - section.seatsPerRow) / 2;

    for (let row = 1; row <= section.rows; row++) {
      for (let number = 1; number <= section.seatsPerRow; number++) {
        seats.push({
          venueId: venue.id,
          section: section.name,
          row,
          number,
          x: offset + number,
          y,
        });
      }
      y += 1;
    }

    y += 2;
  }

  const { count } = await prisma.venueSeat.createMany({ data: seats });
  console.log(`Venue "${venue.name}" created with ${count} seats`);

  return venue;
}

function daysFromNow(days: number, hour: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function seedEvent(organizerId: string, venueId: string) {
  const event = await prisma.event.create({
    data: {
      organizerId,
      title: 'Symphony Night',
      description: 'An evening of classical music performed by the city orchestra.',
      refundDeadlineHours: 48,
      status: 'PUBLISHED',
    },
  });

  const venueSeats = await prisma.venueSeat.findMany({ where: { venueId, isActive: true } });

  for (const days of [30, 37]) {
    const startsAt = daysFromNow(days, 19);

    const session = await prisma.session.create({
      data: {
        eventId: event.id,
        venueId,
        startsAt,
        salesStartAt: new Date(),
        salesEndAt: new Date(startsAt.getTime() - 60 * 60 * 1000),
        maxTicketsPerOrder: 6,
        priceCategories: {
          create: [
            { name: 'Parterre', priceCents: 80_000, color: '#E63946' },
            { name: 'Balcony', priceCents: 50_000, color: '#457B9D' },
          ],
        },
      },
      include: { priceCategories: true },
    });

    const categoryIdByName = new Map(session.priceCategories.map((c) => [c.name, c.id]));

    const eventSeats: Prisma.EventSeatCreateManyInput[] = venueSeats.map((seat) => {
      const priceCategoryId = categoryIdByName.get(seat.section);
      if (!priceCategoryId) {
        throw new Error(`No price category for section ${seat.section}`);
      }

      const isSoundDesk =
        seat.section === 'Parterre' && seat.row === 10 && seat.number >= 9 && seat.number <= 12;

      return {
        sessionId: session.id,
        venueSeatId: seat.id,
        priceCategoryId,
        status: isSoundDesk ? 'BLOCKED' : 'AVAILABLE',
      };
    });

    const { count } = await prisma.eventSeat.createMany({ data: eventSeats });
    console.log(`Session on ${startsAt.toISOString()} created with ${count} seats`);
  }

  console.log(`Event "${event.title}" created`);
}

async function main() {
  if (config.isProduction) {
    throw new Error('Seeding is disabled in production');
  }

  await clean();
  console.log('Database cleaned');

  const users = await seedUsers();
  console.log(`Users created: ${Object.keys(users).join(', ')}`);

  const venue = await seedVenue();
  await seedEvent(users.organizer.id, venue.id);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
