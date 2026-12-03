import type { Booking, Service, Workspace } from "@/src/db/schema";

export interface AvailableSlot { startTime: string; endTime: string; availableSpots: number; isAvailable: boolean }
export function getAvailableSlots({ workspace, service, date, existingBookings }: { workspace: Workspace; service: Service; date: string; existingBookings: Booking[] }): AvailableSlot[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || service.durationMins <= 0 || service.capacity <= 0) return [];
  const day = workspace.workingHours[new Date(`${date}T12:00:00`).getDay() as keyof Workspace["workingHours"]];
  if (!day?.enabled) return [];
  const toMinutes = (time: string) => { const [h, m] = time.split(":").map(Number); return h * 60 + m; };
  const start = toMinutes(day.start), end = toMinutes(day.end), step = service.durationMins + Math.max(0, service.bufferMins);
  if (!Number.isFinite(start) || !Number.isFinite(end) || step <= 0 || end <= start) return [];
  const bookings = existingBookings.filter((booking) => booking.workspaceId === workspace.id && booking.serviceId === service.id && booking.date === date);
  const slots: AvailableSlot[] = [];
  for (let cursor = start; cursor + step <= end; cursor += step) {
    const finish = cursor + service.durationMins;
    const allocationEnd = cursor + step;
    const overlaps = bookings.filter((booking) => toMinutes(booking.startTime) < allocationEnd && toMinutes(booking.endTime) > cursor).length;
    const availableSpots = Math.max(0, service.capacity - overlaps);
    const fmt = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
    slots.push({ startTime: fmt(cursor), endTime: fmt(finish), availableSpots, isAvailable: availableSpots > 0 });
  }
  return slots;
}
