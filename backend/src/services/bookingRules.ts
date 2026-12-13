import { HttpError } from '../utils/httpError.js';

export type BookingEvent = {
  startsAt: Date;
  price: number;
  seatsAvailable: number;
};

export class BookingRuleError extends HttpError {
  constructor(message: string, public readonly status: number) {
    super(status, message);
    this.name = 'BookingRuleError';
  }
}

/** Validates inventory and event timing, then returns the price snapshot for a booking. */
export function validateBooking(
  event: BookingEvent,
  tickets: number,
  now = new Date()
): number {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new BookingRuleError('Tickets must be a whole number of at least 1', 400);
  }

  if (event.startsAt <= now) {
    throw new BookingRuleError('This event has already started', 400);
  }

  if (tickets > event.seatsAvailable) {
    throw new BookingRuleError('Not enough seats available', 409);
  }

  return Number((event.price * tickets).toFixed(2));
}

/** A booking can be cancelled only while the event is still in the future. */
export function canCancel(startsAt: Date, now = new Date()): boolean {
  return startsAt > now;
}
