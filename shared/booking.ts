// Общий контракт заявки: его используют браузер и сервер.
import { MAX_SEATS_PER_BOOKING } from './slots.ts';

export type Slot = 'morning' | 'evening';
export type BookingStatus = 'new' | 'confirmed' | 'cancelled';

// HW-Б1: добавьте тип сеанса, обязательное поле slot и статус отменённой заявки.
export interface Booking {
  id: string;
  name: string;
  seats: number;
  status: BookingStatus;
  source: 'web';
  slot: Slot;
}

// Поля, которые пользователь отправляет в POST. HW-Б1: добавьте slot.
export interface BookingInput {
  name: string;
  seats: number;
  slot: Slot;
}

// Проверка данных во время работы программы. Тип Booking сам данные не проверяет.
// isBooking используют чтение файла на сервере и разбор ответа API в браузере.
export function isBooking(value: unknown): value is Booking {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const row = value as Record<string, unknown>;
  return typeof row.id === 'string' && row.id.length > 0
    && typeof row.name === 'string' && row.name.trim().length > 0
    && typeof row.seats === 'number' && Number.isInteger(row.seats)
    && row.seats >= 1 && row.seats <= MAX_SEATS_PER_BOOKING
        && (row.status === 'new' || row.status === 'confirmed' || row.status === 'cancelled')
    // HW-Б1: проверьте сеанс и допустите статус отменённой заявки.
    && row.source === 'web'
    && (row.slot === 'morning' || row.slot === 'evening');
}

export function parseBookings(value: unknown): Booking[] {
  if (!Array.isArray(value)) throw new Error('Ожидался список заявок.');
  if (!value.every(isBooking)) throw new Error('В данных есть неверная заявка.');
  return value;
}
