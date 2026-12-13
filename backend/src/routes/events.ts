import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticate, adminOnly } from '../middleware/auth.js';
import { prisma } from '../prisma.js';
import { createBooking, getSeatAvailability } from '../services/bookingService.js';

const router = Router();

const eventInputSchema = z.object({
  code: z.string().trim().toUpperCase().min(2).max(30),
  name: z.string().trim().min(2).max(120),
  venue: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(40),
  startsAt: z.coerce.date(),
  price: z.coerce.number().nonnegative(),
  seatsAvailable: z.coerce.number().int().nonnegative()
});

const eventSearchSchema = z.object({
  q: z.string().optional(),
  name: z.string().optional(),
  venue: z.string().optional(),
  category: z.string().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional()
}).refine(
  filters => filters.minPrice === undefined || filters.maxPrice === undefined || filters.minPrice <= filters.maxPrice,
  { message: 'minPrice must be less than or equal to maxPrice' }
);

const bookingInputSchema = z.object({
  tickets: z.number({ invalid_type_error: 'Tickets must be a whole number of at least 1' })
    .int('Tickets must be a whole number of at least 1')
    .min(1, 'Tickets must be a whole number of at least 1'),
  seats: z.array(z.string().trim().min(1).max(8)).optional().default([])
}).superRefine(({ tickets, seats }, context) => {
  if (seats.length > 0 && seats.length !== tickets) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['seats'], message: 'Choose one seat for each ticket' });
  }
  if (new Set(seats).size !== seats.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['seats'], message: 'Each selected seat must be different' });
  }
});

function buildSearchFilter(filters: z.infer<typeof eventSearchSchema>, now = new Date()): Prisma.EventWhereInput {
  const searchName = filters.name || filters.q;
  return {
    startsAt: {
      gt: now,
      ...(filters.from ? { gte: filters.from } : {}),
      ...(filters.to ? { lte: filters.to } : {})
    },
    ...(searchName ? { name: { contains: searchName, mode: 'insensitive' as const } } : {}),
    ...(filters.venue ? { venue: { contains: filters.venue, mode: 'insensitive' as const } } : {}),
    ...(filters.category ? { category: { equals: filters.category, mode: 'insensitive' as const } } : {}),
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? { price: { ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}), ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}) } }
      : {})
  };
}

function eventDataFromRequest(body: unknown) {
  return eventInputSchema.parse(body);
}

router.get('/', authenticate, asyncHandler(async (_request, response) => {
  const upcomingEvents = await prisma.event.findMany({
    where: { startsAt: { gt: new Date() } },
    orderBy: { startsAt: 'asc' }
  });
  response.json(upcomingEvents);
}));

router.get('/search', authenticate, asyncHandler(async (request, response) => {
  const filters = eventSearchSchema.parse(request.query);
  const matchingEvents = await prisma.event.findMany({
    where: buildSearchFilter(filters),
    orderBy: { startsAt: 'asc' }
  });
  response.json(matchingEvents);
}));

router.get('/:id/seats', authenticate, asyncHandler(async (request, response) => {
  response.json(await getSeatAvailability(z.string().parse(request.params.id)));
}));

router.post('/', authenticate, adminOnly, asyncHandler(async (request, response) => {
  const event = await prisma.event.create({ data: eventDataFromRequest(request.body) });
  response.status(201).json(event);
}));

router.put('/:id', authenticate, adminOnly, asyncHandler(async (request, response) => {
  const event = await prisma.event.update({
    where: { id: z.string().parse(request.params.id) },
    data: eventDataFromRequest(request.body)
  });
  response.json(event);
}));

router.delete('/:id', authenticate, adminOnly, asyncHandler(async (request, response) => {
  await prisma.event.delete({ where: { id: z.string().parse(request.params.id) } });
  response.status(204).end();
}));

router.post('/:id/add-seats', authenticate, adminOnly, asyncHandler(async (request, response) => {
  const { seats } = z.object({ seats: z.number().int().positive() }).parse(request.body);
  const event = await prisma.event.update({
    where: { id: z.string().parse(request.params.id) },
    data: { seatsAvailable: { increment: seats } }
  });
  response.json(event);
}));

router.post('/:id/book', authenticate, asyncHandler(async (request, response) => {
  const { tickets, seats } = bookingInputSchema.parse(request.body);
  const userId = request.user!.id;
  const booking = await createBooking({
    userId,
    eventId: z.string().parse(request.params.id),
    tickets,
    seats
  });
  response.status(201).json(booking);
}));

export default router;
