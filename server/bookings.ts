import type { Booking } from '../shared/booking.ts';
import { store } from './store.ts';
import { HttpError } from './http.ts';
import { randomUUID } from 'node:crypto';
import { getFreeSeats } from '../shared/availability.ts';
import { MAX_SEATS_PER_BOOKING } from '../shared/slots.ts';

// Чтение уже работает. Параметр url понадобится только для бонуса Д1.
export async function listBookings(_url: URL): Promise<Booking[]> {
  const slots = _url.searchParams.getAll('slot');

  if (slots.length === 0) {
    return store.list();
  }

  const slot = slots[0];

  if (slots.length !== 1 || (slot !== 'morning' && slot !== 'evening')) {
    throw new HttpError(400, 'INVALID_FILTER', 'Укажите один сеанс: morning или evening.');
  }

  const bookings = await store.list();
  return bookings.filter((booking) => booking.slot === slot);
}

// HW-Б2: создание заявки. Тело запроса — недоверенный unknown.
// Проверьте поля и свободные места сеанса; запись выполняет store.edit.
export async function createBooking(_body: unknown): Promise<Booking> {
  if (typeof _body !== 'object' || _body === null || Array.isArray(_body)) {
    throw new HttpError(400, 'INVALID_INPUT', 'Ожидался объект с данными заявки.');
  }

  const { name, seats, slot } = _body as Record<string, unknown>;

  if (typeof name !== 'string' || name.trim() === '') {
    throw new HttpError(400, 'INVALID_INPUT', 'Введите имя участника.');
  }

  if (typeof seats !== 'number' || !Number.isInteger(seats)
    || seats < 1 || seats > MAX_SEATS_PER_BOOKING) {
    throw new HttpError(
      400,
      'INVALID_INPUT',
      `Число участников должно быть целым от 1 до ${MAX_SEATS_PER_BOOKING}.`,
    );
  }

  if (slot !== 'morning' && slot !== 'evening') {
    throw new HttpError(400, 'INVALID_INPUT', 'Выберите утренний или вечерний сеанс.');
  }

  return store.edit((draft) => {
    const freeSeats = getFreeSeats(draft, slot);

    if (seats > freeSeats) {
      throw new HttpError(409, 'NOT_ENOUGH_SEATS', 'На выбранном сеансе не хватает мест.');
    }

    const booking: Booking = {
      id: randomUUID(),
      name: name.trim(),
      seats,
      status: 'new',
      source: 'web',
      slot,
    };

    draft.push(booking);
    return booking;
  });
}

// HW-Б3: отмена заявки и повтор отмены.
export async function cancelBooking(_id: string, _body: unknown): Promise<Booking> {
  if (typeof _body !== 'object' || _body === null || Array.isArray(_body)) {
    throw new HttpError(400, 'INVALID_CANCEL', 'Ожидался объект с данными отмены.');
  }

  const { status } = _body as Record<string, unknown>;

  if (status !== 'cancelled') {
    throw new HttpError(400, 'INVALID_CANCEL', 'Для отмены укажите статус cancelled.');
  }

  return store.edit((draft) => {
    const booking = draft.find((row) => row.id === _id);

    if (!booking) {
      throw new HttpError(404, 'NOT_FOUND', 'Заявка не найдена.');
    }

    booking.status = 'cancelled';
    return booking;
  });
}
