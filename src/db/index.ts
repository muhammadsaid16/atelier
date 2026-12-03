import Dexie, { type EntityTable } from "dexie";
import type { Booking, Client, Service, Workspace } from "./schema";

export class CustomBookingDatabase extends Dexie {
  workspaces!: EntityTable<Workspace, "id">;
  services!: EntityTable<Service, "id">;
  clients!: EntityTable<Client, "id">;
  bookings!: EntityTable<Booking, "id">;

  constructor() {
    super("CustomBookingOS");
    this.version(1).stores({
      workspaces: "id, verticalPreset",
      services: "id, workspaceId",
      clients: "id, workspaceId, name, phone",
      bookings: "id, workspaceId, clientId, serviceId, date, stageId, [workspaceId+date]",
    });
  }
}

export const db = new CustomBookingDatabase();

export async function exportDatabase() {
  const [workspaces, services, clients, bookings] = await Promise.all([
    db.workspaces.toArray(), db.services.toArray(), db.clients.toArray(), db.bookings.toArray(),
  ]);
  return { format: "custom-booking-os", version: 1, exportedAt: new Date().toISOString(), workspaces, services, clients, bookings };
}

export async function importDatabase(value: unknown) {
  if (!value || typeof value !== "object") throw new Error("This backup file is not valid.");
  const data = value as Record<string, unknown>;
  const tableNames = ["workspaces", "services", "clients", "bookings"] as const;
  if (data.format !== "custom-booking-os" || data.version !== 1 || !tableNames.every((name) => Array.isArray(data[name]))) {
    throw new Error("This backup file is not a supported CustomBookingOS export.");
  }
  await db.transaction("rw", db.workspaces, db.services, db.clients, db.bookings, async () => {
    await Promise.all([db.workspaces.clear(), db.services.clear(), db.clients.clear(), db.bookings.clear()]);
    await Promise.all(tableNames.map((name) => db.table(name).bulkPut(data[name] as never[])));
  });
}
