import { z } from "zod";

const id = z.string().trim().min(1);
const color = z.string().regex(/^#[\da-f]{6}$/i, "Expected a six-digit hex color.");
const isoDateTime = z.string().datetime();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}, "Expected a real calendar date.");
const time = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const workingDay = z.object({ enabled: z.boolean(), start: time, end: time }).strict().refine((day) => !day.enabled || day.start < day.end, "An open day must close after it opens.");

const customField = z.object({
  id,
  key: id,
  label: z.string().trim().min(1),
  type: z.enum(["text", "number", "select", "date", "textarea", "checkbox"]),
  required: z.boolean(),
  showInBooking: z.boolean(),
  options: z.array(z.string()).optional(),
}).strict();

const workspace = z.object({
  id,
  name: z.string().trim().min(1),
  verticalPreset: z.enum(["clinic", "gym", "freelance", "salon", "custom"]),
  primaryColor: color,
  currency: z.string().regex(/^[A-Z]{3}$/),
  terminology: z.object({
    clientSingular: z.string().trim().min(1),
    clientPlural: z.string().trim().min(1),
    bookingSingular: z.string().trim().min(1),
  }).strict(),
  pipelineStages: z.array(z.object({ id, label: z.string().trim().min(1), color }).strict()),
  customFields: z.array(customField),
  workingHours: z.object({
    0: workingDay,
    1: workingDay,
    2: workingDay,
    3: workingDay,
    4: workingDay,
    5: workingDay,
    6: workingDay,
  }).strict(),
  createdAt: isoDateTime,
}).strict();

const service = z.object({
  id,
  workspaceId: id,
  title: z.string().trim().min(1),
  durationMins: z.number().int().positive(),
  bufferMins: z.number().int().nonnegative(),
  capacity: z.number().int().positive(),
  price: z.number().finite().nonnegative(),
  color,
}).strict();

const client = z.object({
  id,
  workspaceId: id,
  name: z.string().trim().min(1),
  phone: z.string(),
  notes: z.string(),
  customData: z.record(z.string(), z.unknown()),
  createdAt: isoDateTime,
}).strict();

const booking = z.object({
  id,
  workspaceId: id,
  clientId: id,
  serviceId: id,
  date,
  startTime: time,
  endTime: time,
  stageId: id,
  price: z.number().finite().nonnegative(),
  isPaid: z.boolean(),
  createdAt: isoDateTime,
}).strict().refine((record) => record.endTime > record.startTime, "A booking must end after it starts.");

const backup = z.object({
  format: z.literal("custom-booking-os"),
  version: z.literal(1),
  exportedAt: isoDateTime,
  workspaces: z.array(workspace),
  services: z.array(service),
  clients: z.array(client),
  bookings: z.array(booking),
}).strict();

export type DatabaseBackup = z.infer<typeof backup>;

export function parseDatabaseBackup(value: unknown): DatabaseBackup {
  const parsed = backup.safeParse(value);
  if (!parsed.success) throw new Error("This backup is incomplete or contains invalid records. Your current data was not changed.");

  const data = parsed.data;
  const workspaceIds = new Set(data.workspaces.map((item) => item.id));
  const serviceIds = new Set(data.services.map((item) => item.id));
  const clientIds = new Set(data.clients.map((item) => item.id));

  if (workspaceIds.size !== data.workspaces.length || serviceIds.size !== data.services.length || clientIds.size !== data.clients.length || new Set(data.bookings.map((item) => item.id)).size !== data.bookings.length) {
    throw new Error("This backup contains duplicate record IDs. Your current data was not changed.");
  }

  const servicesById = new Map(data.services.map((item) => [item.id, item]));
  const clientsById = new Map(data.clients.map((item) => [item.id, item]));
  if (data.services.some((item) => !workspaceIds.has(item.workspaceId)) || data.clients.some((item) => !workspaceIds.has(item.workspaceId)) || data.bookings.some((item) => {
    const linkedService = servicesById.get(item.serviceId);
    const linkedClient = clientsById.get(item.clientId);
    return !workspaceIds.has(item.workspaceId) || linkedService?.workspaceId !== item.workspaceId || linkedClient?.workspaceId !== item.workspaceId;
  })) {
    throw new Error("This backup contains records linked to missing or different workspaces. Your current data was not changed.");
  }

  return data;
}
