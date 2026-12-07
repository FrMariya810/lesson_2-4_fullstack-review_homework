import './style.css';
import logoUrl from './workshop.svg';
import type { Booking } from '../shared/booking.ts';
import { SLOT_CAPACITY } from '../shared/slots.ts';
import { getBookings } from './api.ts';
import { BookingCard } from './components/booking-card.ts';
import { getFreeSeats } from '../shared/availability.ts';

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Проверьте index.html: не найден ${selector}`);
  return element;
}

const logo = find<HTMLImageElement>('#logo');
const form = find<HTMLFormElement>('#form');
const submit = find<HTMLButtonElement>('#submit');
const refresh = find<HTMLButtonElement>('#refresh');
const message = find<HTMLParagraphElement>('#message');
const list = find<HTMLDivElement>('#list');
const freeMorning = find<HTMLSpanElement>('#free-morning');
const freeEvening = find<HTMLSpanElement>('#free-evening');
logo.src = logoUrl;
find<HTMLSpanElement>('#capacity-morning').textContent = String(SLOT_CAPACITY.morning);
find<HTMLSpanElement>('#capacity-evening').textContent = String(SLOT_CAPACITY.evening);

// Последние полученные данные сервера. При отказе они остаются на странице.
let bookings: Booking[] = [];
let busy = false;

function reason(error: unknown): string {
  return error instanceof Error ? error.message : 'Неизвестная ошибка.';
}

function show(text: string, isError = false): void {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

function render(): void {
  list.replaceChildren();
  for (const booking of bookings) {
    const card = new BookingCard();
    card.booking = booking;
    list.append(card);
  }
  // HW-Б1: покажите свободные места обоих сеансов через shared/availability.ts.
  freeMorning.textContent = String(getFreeSeats(bookings, 'morning'));
  freeEvening.textContent = String(getFreeSeats(bookings, 'evening'));
}

function setBusy(value: boolean): void {
  busy = value;
  refresh.disabled = value;
  submit.disabled = value;
}

async function loadBookings(): Promise<void> {
  if (busy) return;
  setBusy(true);
  show('Загружаем заявки…');
  try {
    bookings = await getBookings();
    render();
    show(`Заявок: ${bookings.length}.`);
  } catch (error) {
    show(`Не удалось обновить список. ${reason(error)} Показаны последние полученные данные.`, true);
  } finally {
    setBusy(false);
  }
}

// HW-Б4: прочитать форму, отправить POST, обновить список и форму.
async function submitBooking(): Promise<void> {
  show('Создание заявки ещё не подключено. Требования — в assignment.md.', true);
}

// HW-Б4: отправить PATCH по событию booking-cancel и обновить карточку.
async function cancel(_id: string): Promise<void> {
  show('Отмена ещё не подключена. Требования — в assignment.md.', true);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!busy) void submitBooking();
});
list.addEventListener('booking-refresh', () => { void loadBookings(); });
refresh.addEventListener('click', () => { void loadBookings(); });
void loadBookings();
