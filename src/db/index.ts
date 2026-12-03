import Dexie, { type EntityTable } from "dexie";
import type { Booking, Client, Service, Workspace } from "./schema";
import { parseDatabaseBackup } from "./backupSchema";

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
  const data = parseDatabaseBackup(value);
  await db.transaction("rw", db.workspaces, db.services, db.clients, db.bookings, async () => {
    await Promise.all([db.workspaces.clear(), db.services.clear(), db.clients.clear(), db.bookings.clear()]);
    await Promise.all([
      db.workspaces.bulkPut(data.workspaces),
      db.services.bulkPut(data.services),
      db.clients.bulkPut(data.clients),
      db.bookings.bulkPut(data.bookings),
    ]);
  });
}
