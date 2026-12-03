import { describe, expect, it } from "vitest";
import { parseDatabaseBackup } from "./backupSchema";

const backup = {
  format: "custom-booking-os",
  version: 1,
  exportedAt: "2026-12-03T12:00:00.000Z",
  workspaces: [{
    id: "workspace",
    name: "Studio",
    verticalPreset: "custom",
    primaryColor: "#38bdf8",
    currency: "USD",
    terminology: { clientSingular: "Client", clientPlural: "Clients", bookingSingular: "Booking" },
    pipelineStages: [{ id: "scheduled", label: "Scheduled", color: "#38bdf8" }],
    customFields: [],
    workingHours: Object.fromEntries(Array.from({ length: 7 }, (_, day) => [day, { enabled: true, start: "09:00", end: "17:00" }])),
    createdAt: "2026-01-01T00:00:00.000Z",
  }],
  services: [{ id: "service", workspaceId: "workspace", title: "Session", durationMins: 60, bufferMins: 0, capacity: 1, price: 25, color: "#38bdf8" }],
  clients: [{ id: "client", workspaceId: "workspace", name: "Sam", phone: "", notes: "", customData: {}, createdAt: "2026-01-02T00:00:00.000Z" }],
  bookings: [{ id: "booking", workspaceId: "workspace", clientId: "client", serviceId: "service", date: "2026-12-07", startTime: "09:00", endTime: "10:00", stageId: "scheduled", price: 25, isPaid: false, createdAt: "2026-01-03T00:00:00.000Z" }],
};

describe("parseDatabaseBackup", () => {
  it("accepts a complete backup with valid workspace relationships", () => {
    expect(parseDatabaseBackup(backup)).toEqual(backup);
  });

  it("rejects malformed records before database replacement", () => {
    expect(() => parseDatabaseBackup({ ...backup, clients: [{ id: "missing-fields" }] })).toThrow("current data was not changed");
  });

  it("rejects duplicate IDs", () => {
    expect(() => parseDatabaseBackup({ ...backup, services: [...backup.services, backup.services[0]] })).toThrow("duplicate record IDs");
  });

  it("rejects orphaned and cross-workspace booking references", () => {
    const invalid = { ...backup, bookings: [{ ...backup.bookings[0], clientId: "missing-client" }] };
    expect(() => parseDatabaseBackup(invalid)).toThrow("missing or different workspaces");
  });
});
