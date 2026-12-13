import { prisma } from '../prisma.js';
import { HttpError } from '../utils/httpError.js';
import { canCancel, validateBooking } from './bookingRules.js';

export async function listBookingsForUser(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: 'desc' }
  });
}

export async function getSeatAvailability(eventId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { seatsAvailable: true }
  });
  if (!event) throw new HttpError(404, 'Event not found');

  const activeBookings = await prisma.booking.findMany({
    where: { eventId, status: 'CONFIRMED' },
    select: { seatLabels: true }
  });

  return {
    seatsAvailable: event.seatsAvailable,
    reserved: activeBookings.flatMap(booking => booking.seatLabels)
  };
}

export async function createBooking(input: {
  userId: string;
  eventId: string;
  tickets: number;
  seats: string[];
}) {
  return prisma.$transaction(async transaction => {
    const event = await transaction.event.findUnique({ where: { id: input.eventId } });
    if (!event) throw new HttpError(404, 'Event not found');

    const totalPrice = validateBooking(
      {
        startsAt: event.startsAt,
        seatsAvailable: event.seatsAvailable,
        price: Number(event.price)
      },
      input.tickets
    );

    // The conditional decrement is the inventory lock: concurrent requests cannot oversell.
    const inventoryUpdate = await transaction.event.updateMany({
      where: {
        id: event.id,
        startsAt: { gt: new Date() },
        seatsAvailable: { gte: input.tickets }
      },
      data: { seatsAvailable: { decrement: input.tickets } }
    });
    if (inventoryUpdate.count === 0) {
      throw new HttpError(409, 'Not enough seats available or the event has already started');
    }

    if (input.seats.length > 0) {
      const activeBookings = await transaction.booking.findMany({
        where: { eventId: event.id, status: 'CONFIRMED' },
        select: { seatLabels: true }
      });
      const reservedSeats = new Set(activeBookings.flatMap(booking => booking.seatLabels));
      if (input.seats.some(seat => reservedSeats.has(seat))) {
        // Throwing here rolls back the inventory decrement in this same transaction.
        throw new HttpError(409, 'One or more selected seats are no longer available');
      }
    }

    return transaction.booking.create({
      data: {
        userId: input.userId,
        eventId: event.id,
        tickets: input.tickets,
        seatLabels: input.seats,
        totalPrice
      }
    });
  });
}

export async function cancelBooking(bookingId: string, requestingUserId: string) {
  return prisma.$transaction(async transaction => {
    const booking = await transaction.booking.findUnique({
      where: { id: bookingId },
      include: { event: true }
    });
    if (!booking) throw new HttpError(404, 'Booking not found');
    if (booking.userId !== requestingUserId) {
      throw new HttpError(403, 'You can only cancel your own bookings');
    }
    if (booking.status !== 'CONFIRMED') {
      throw new HttpError(409, 'Booking has already been cancelled');
    }
    if (!canCancel(booking.event.startsAt)) {
      throw new HttpError(400, 'Bookings cannot be cancelled after the event starts');
    }

    const statusUpdate = await transaction.booking.updateMany({
      where: { id: booking.id, status: 'CONFIRMED' },
      data: { status: 'CANCELLED' }
    });
    if (statusUpdate.count === 0) {
      throw new HttpError(409, 'Booking has already been cancelled');
    }

    // Status and returned inventory commit together, so a retry cannot restore seats twice.
    await transaction.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } }
    });

    return transaction.booking.findUnique({ where: { id: booking.id } });
  });
}
