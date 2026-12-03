import { describe, expect, it } from "vitest";
import type { Booking, Service, Workspace } from "../db/schema";
import { getAvailableSlots } from "./slotGenerator";

const workspace: Workspace = {
  id: "workspace", name: "Studio", verticalPreset: "custom", primaryColor: "#38bdf8", currency: "USD",
  terminology: { clientSingular: "Client", clientPlural: "Clients", bookingSingular: "Booking" },
  pipelineStages: [], customFields: [], createdAt: "2026-01-01T00:00:00.000Z",
  workingHours: {
    0: { enabled: true, start: "09:00", end: "12:00" }, 1: { enabled: true, start: "09:00", end: "12:00" },
    2: { enabled: true, start: "09:00", end: "12:00" }, 3: { enabled: true, start: "09:00", end: "12:00" },
    4: { enabled: true, start: "09:00", end: "12:00" }, 5: { enabled: false, start: "09:00", end: "12:00" },
    6: { enabled: false, start: "09:00", end: "12:00" },
  },
};
const service: Service = { id: "service", workspaceId: workspace.id, title: "Session", durationMins: 60, bufferMins: 15, capacity: 1, price: 0, color: "#38bdf8" };
function booking(startTime: string, endTime: string, date = "2026-12-07", serviceId = service.id): Booking {
  return { id: crypto.randomUUID(), workspaceId: workspace.id, clientId: "client", serviceId, date, startTime, endTime, stageId: "scheduled", price: 0, isPaid: false, createdAt: "2026-01-01T00:00:00.000Z" };
}

describe("getAvailableSlots", () => {
  it("generates duration plus buffer intervals inside working hours", () => {
    const slots = getAvailableSlots({ workspace, service, date: "2026-12-07", existingBookings: [] });
    expect(slots.map(({ startTime, endTime }) => [startTime, endTime])).toEqual([["09:00", "10:00"], ["10:15", "11:15"]]);
  });

  it("returns no slots on closed days", () => {
    expect(getAvailableSlots({ workspace, service, date: "2026-12-05", existingBookings: [] })).toEqual([]);
  });

  it("blocks bookings that overlap the service buffer", () => {
    const slots = getAvailableSlots({ workspace, service, date: "2026-12-07", existingBookings: [booking("10:05", "10:14")] });
    expect(slots[0].isAvailable).toBe(false);
    expect(slots[1].isAvailable).toBe(true);
  });

  it("does not count bookings for a different service against this service capacity", () => {
    const slots = getAvailableSlots({ workspace, service, date: "2026-12-07", existingBookings: [booking("09:00", "10:00", "2026-12-07", "another-service")] });
    expect(slots[0]).toMatchObject({ availableSpots: 1, isAvailable: true });
  });

  it("allows capacity until all spots are occupied", () => {
    const groupService = { ...service, capacity: 2 };
    const slots = getAvailableSlots({ workspace, service: groupService, date: "2026-12-07", existingBookings: [booking("09:10", "09:25")] });
    expect(slots[0]).toMatchObject({ availableSpots: 1, isAvailable: true });
  });

  it("ignores bookings on other dates and rejects invalid durations", () => {
    const slots = getAvailableSlots({ workspace, service, date: "2026-12-07", existingBookings: [booking("09:00", "10:00", "2026-12-08")] });
    expect(slots[0].isAvailable).toBe(true);
    expect(getAvailableSlots({ workspace, service: { ...service, durationMins: 0 }, date: "2026-12-07", existingBookings: [] })).toEqual([]);
  });
});
