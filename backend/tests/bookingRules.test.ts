import { describe, expect, it } from 'vitest';
import { canCancel, validateBooking } from '../src/services/bookingRules.js';
const future = new Date('2030-01-01T00:00:00Z');
describe('booking rules', () => {
  it('calculates the purchase price at booking time', () => expect(validateBooking({ startsAt: future, price: 12.5, seatsAvailable: 4 }, 2, new Date('2029-01-01'))).toBe(25));
  it.each([0, -1, 1.5])('rejects invalid ticket count %s', tickets => expect(() => validateBooking({ startsAt: future, price: 10, seatsAvailable: 4 }, tickets, new Date('2029-01-01'))).toThrow('whole number'));
  it('rejects overselling and past events', () => {
    expect(() => validateBooking({ startsAt: future, price: 10, seatsAvailable: 1 }, 2, new Date('2029-01-01'))).toThrow('Not enough seats');
    expect(() => validateBooking({ startsAt: new Date('2020-01-01'), price: 10, seatsAvailable: 1 }, 1)).toThrow('already started');
  });
  it('only permits cancellation before event start', () => { expect(canCancel(future, new Date('2029-01-01'))).toBe(true); expect(canCancel(future, new Date('2031-01-01'))).toBe(false); });
});
