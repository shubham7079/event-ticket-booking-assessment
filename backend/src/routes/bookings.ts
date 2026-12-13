import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticate } from '../middleware/auth.js';
import { cancelBooking, listBookingsForUser } from '../services/bookingService.js';

const router = Router();

router.get('/me', authenticate, asyncHandler(async (request, response) => {
  response.json(await listBookingsForUser(request.user!.id));
}));

router.post('/:id/cancel', authenticate, asyncHandler(async (request, response) => {
  const booking = await cancelBooking(z.string().parse(request.params.id), request.user!.id);
  response.json(booking);
}));

export default router;
