import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticate } from '../middleware/auth.js';
import { prisma } from '../prisma.js';

const router = Router();
const movieFilters = z.object({
  city: z.string().optional(),
  status: z.enum(['NOW_SHOWING', 'UPCOMING']).optional(),
  q: z.string().optional()
});

router.get('/', authenticate, asyncHandler(async (request, response) => {
  const filters = movieFilters.parse(request.query);
  const movies = await prisma.movie.findMany({
    where: {
      ...(filters.city ? { city: { equals: filters.city, mode: 'insensitive' } } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.q ? { title: { contains: filters.q, mode: 'insensitive' } } : {})
    },
    orderBy: [{ releaseDate: 'asc' }, { title: 'asc' }]
  });
  response.json(movies);
}));

export default router;
