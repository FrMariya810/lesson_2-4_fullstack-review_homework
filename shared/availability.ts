// HW-Б1: расчёт мест одного сеанса.
// Экспортируйте countTakenSeats(bookings, slot) и getFreeSeats(bookings, slot).
// Модуль используют сервер (проверка POST) и браузер (показ остатка).
// Здесь не должно быть DOM, HTTP и изменения переданного массива.
import type { Booking, Slot } from './booking.ts';
import { SLOT_CAPACITY } from './slots.ts';

export function countTakenSeats(bookings: readonly Booking[], slot: Slot): number {
  let taken = 0;

  for (const booking of bookings) {
    if (booking.slot === slot && booking.status !== 'cancelled') {
      taken += booking.seats;
    }
  }

  return taken;
}

export function getFreeSeats(bookings: readonly Booking[], slot: Slot): number {
  return SLOT_CAPACITY[slot] - countTakenSeats(bookings, slot);
}