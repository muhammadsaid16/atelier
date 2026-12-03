import { db } from "@/src/db";
import type { CustomFieldDef, PipelineStage, Service, VerticalPreset, WorkingHours, Workspace } from "@/src/db/schema";

const hours: WorkingHours = {
  0: { enabled: true, start: "09:00", end: "17:00" }, 1: { enabled: true, start: "09:00", end: "17:00" },
  2: { enabled: true, start: "09:00", end: "17:00" }, 3: { enabled: true, start: "09:00", end: "17:00" },
  4: { enabled: true, start: "09:00", end: "17:00" }, 5: { enabled: true, start: "09:00", end: "14:00" },
  6: { enabled: false, start: "09:00", end: "17:00" },
};
const field = (key: string, label: string, type: CustomFieldDef["type"] = "text", options?: string[]): CustomFieldDef => ({ id: crypto.randomUUID(), key, label, type, required: false, showInBooking: false, options });
const stages = (labels: [string, string, string]): PipelineStage[] => labels.map((label, i) => ({ id: crypto.randomUUID(), label, color: ["#64748b", "#0ea5e9", "#22c55e"][i] }));

export const verticalPresets: Record<VerticalPreset, { label: string; description: string; icon: string; terminology: Workspace["terminology"]; fields: CustomFieldDef[]; stages: PipelineStage[]; services: Omit<Service, "id" | "workspaceId">[]; color: string }> = {
  clinic: { label: "Clinic", description: "Appointments, patient notes, and care stages.", icon: "Activity", terminology: { clientSingular: "مريض", clientPlural: "المرضى", bookingSingular: "موعد" }, fields: [field("bloodType", "Blood type", "select", ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]), field("allergies", "Allergies", "textarea")], stages: stages(["Scheduled", "In progress", "Completed"]), services: [{ title: "Consultation", durationMins: 45, bufferMins: 10, capacity: 1, price: 600, color: "#14b8a6" }, { title: "Follow-up", durationMins: 30, bufferMins: 5, capacity: 1, price: 350, color: "#38bdf8" }], color: "#0f9f8f" },
  gym: { label: "Gym & Coaching", description: "Training sessions, progress, and goals.", icon: "Dumbbell", terminology: { clientSingular: "متدرب", clientPlural: "المتدربون", bookingSingular: "جلسة" }, fields: [field("weight", "Weight (kg)", "number"), field("height", "Height (cm)", "number"), field("goal", "Training goal", "textarea")], stages: stages(["Booked", "Training", "Finished"]), services: [{ title: "Personal training", durationMins: 60, bufferMins: 10, capacity: 1, price: 500, color: "#a78bfa" }, { title: "Group class", durationMins: 50, bufferMins: 10, capacity: 8, price: 180, color: "#f97316" }], color: "#8b5cf6" },
  freelance: { label: "Freelancer / Agency", description: "Projects, client work, and discovery calls.", icon: "BriefcaseBusiness", terminology: { clientSingular: "عميل", clientPlural: "العملاء", bookingSingular: "اجتماع" }, fields: [field("budget", "Project budget", "number"), field("website", "Website", "text"), field("brief", "Project brief", "textarea")], stages: stages(["Lead", "Proposal", "Active"]), services: [{ title: "Discovery call", durationMins: 30, bufferMins: 0, capacity: 1, price: 0, color: "#38bdf8" }, { title: "Consulting", durationMins: 60, bufferMins: 10, capacity: 1, price: 1200, color: "#f59e0b" }], color: "#38bdf8" },
  salon: { label: "Salon & Beauty", description: "A polished schedule for your regulars.", icon: "Sparkles", terminology: { clientSingular: "Client", clientPlural: "Clients", bookingSingular: "Appointment" }, fields: [field("hairType", "Hair type"), field("preferences", "Preferences", "textarea")], stages: stages(["Confirmed", "In service", "Finished"]), services: [{ title: "Cut & style", durationMins: 60, bufferMins: 10, capacity: 1, price: 450, color: "#fb7185" }, { title: "Color", durationMins: 120, bufferMins: 15, capacity: 1, price: 1200, color: "#c084fc" }], color: "#e8798f" },
  custom: { label: "Custom workspace", description: "Start with a flexible blank canvas.", icon: "LayoutDashboard", terminology: { clientSingular: "Client", clientPlural: "Clients", bookingSingular: "Booking" }, fields: [], stages: stages(["New", "In progress", "Complete"]), services: [{ title: "New service", durationMins: 60, bufferMins: 0, capacity: 1, price: 0, color: "#38bdf8" }], color: "#38bdf8" },
};

export async function seedWorkspaceFromPreset(presetKey: VerticalPreset, businessName: string) {
  const preset = verticalPresets[presetKey];
  const workspace: Workspace = { id: crypto.randomUUID(), name: businessName.trim() || preset.label, verticalPreset: presetKey, primaryColor: preset.color, currency: "EGP", terminology: preset.terminology, pipelineStages: preset.stages, customFields: preset.fields, workingHours: structuredClone(hours), createdAt: new Date().toISOString() };
  const services = preset.services.map((service) => ({ ...service, id: crypto.randomUUID(), workspaceId: workspace.id }));
  await db.transaction("rw", db.workspaces, db.services, async () => { await db.workspaces.add(workspace); await db.services.bulkAdd(services); });
  return workspace;
}
