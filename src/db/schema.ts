export type VerticalPreset = "clinic" | "gym" | "freelance" | "salon" | "custom";
export type CustomFieldType = "text" | "number" | "select" | "date" | "textarea" | "checkbox";

export interface CustomFieldDef {
  id: string;
  key: string;
  label: string;
  type: CustomFieldType;
  required: boolean;
  showInBooking: boolean;
  options?: string[];
}
export interface PipelineStage { id: string; label: string; color: string }
export interface WorkingDay { enabled: boolean; start: string; end: string }
export type WorkingHours = Record<0 | 1 | 2 | 3 | 4 | 5 | 6, WorkingDay>;
export interface Workspace {
  id: string; name: string; verticalPreset: VerticalPreset; primaryColor: string; currency: string;
  terminology: { clientSingular: string; clientPlural: string; bookingSingular: string };
  pipelineStages: PipelineStage[]; customFields: CustomFieldDef[]; workingHours: WorkingHours;
  createdAt: string;
}
export interface Service { id: string; workspaceId: string; title: string; durationMins: number; bufferMins: number; capacity: number; price: number; color: string }
export interface Client { id: string; workspaceId: string; name: string; phone: string; notes: string; customData: Record<string, unknown>; createdAt: string }
export interface Booking { id: string; workspaceId: string; clientId: string; serviceId: string; date: string; startTime: string; endTime: string; stageId: string; price: number; isPaid: boolean; createdAt: string }
