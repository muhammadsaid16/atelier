"use client";

import { type ChangeEvent, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowDown, ArrowUp, Check, Download, Moon, Palette, Plus, Sun, Trash2, Upload, Trees } from "lucide-react";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio";
import { db, exportDatabase, importDatabase } from "@/src/db";
import type { CustomFieldDef, CustomFieldType, Service, WorkingHours } from "@/src/db/schema";
import { type AppTheme, useWorkspaceStore } from "@/src/store/useWorkspaceStore";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const sections = [{ id: "appearance", label: "Appearance" }, { id: "identity", label: "Workspace" }, { id: "hours", label: "Working hours" }, { id: "services", label: "Services" }, { id: "fields", label: "Client fields" }, { id: "stages", label: "Booking stages" }, { id: "backup", label: "Backup & restore" }];
const themes: { id: AppTheme; label: string; description: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", description: "Bright, clear surfaces", icon: Sun },
  { id: "dark", label: "Dark", description: "A calm, low-light workspace", icon: Moon },
  { id: "forest", label: "Forest", description: "Deep green with soft contrast", icon: Trees },
  { id: "sand", label: "Sand", description: "Warm, natural tones", icon: Palette },
];

export function SettingsClient() {
  const activeId = useWorkspaceStore((store) => store.activeWorkspaceId);
  const theme = useWorkspaceStore((store) => store.theme);
  const setTheme = useWorkspaceStore((store) => store.setTheme);
  const setActiveWorkspace = useWorkspaceStore((store) => store.setActiveWorkspace);
  const workspace = useLiveQuery(() => activeId ? db.workspaces.get(activeId) : undefined, [activeId]);
  const services = useLiveQuery(() => activeId ? db.services.where("workspaceId").equals(activeId).toArray() : [], [activeId]) ?? [];
  const fileInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [fieldType, setFieldType] = useState<CustomFieldType>("text");
  const [fieldLabel, setFieldLabel] = useState("");
  const [stageLabel, setStageLabel] = useState("");
  const [stageColor, setStageColor] = useState("#79d7b1");
  const [serviceTitle, setServiceTitle] = useState("");

  if (!workspace) return <div className="panel grid min-h-64 place-items-center text-[14px] text-[var(--text-muted)]">Loading workspace settings…</div>;
  const current = workspace;
  const save = async (changes: Partial<typeof current>) => {
    if (changes.workingHours && Object.values(changes.workingHours).some((day) => day.enabled && day.start >= day.end)) {
      setNoticeIsError(true);
      setNotice("An open day must close after it opens.");
      return false;
    }
    try {
      const updated = await db.workspaces.update(current.id, changes);
      if (!updated) throw new Error("Workspace not found");
      setNoticeIsError(false);
      setNotice("");
      return true;
    } catch {
      setNoticeIsError(true);
      setNotice("Settings could not be saved. Check available storage and try again.");
      return false;
    }
  };
  const persist = async (write: () => Promise<unknown>) => {
    try {
      await write();
      setNotice("");
      setNoticeIsError(false);
    } catch {
      setNoticeIsError(true);
      setNotice("Changes could not be saved. Check available storage and try again.");
    }
  };
  const updateField = (id: string, changes: Partial<CustomFieldDef>) => save({ customFields: current.customFields.map((field) => field.id === id ? { ...field, ...changes } : field) });

  async function exportBackup() {
    try {
      const data = await exportDatabase();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `atelier-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setNoticeIsError(false);
      setNotice("Backup downloaded. Keep it somewhere safe.");
    } catch {
      setNoticeIsError(true);
      setNotice("The backup could not be exported. Check available storage and try again.");
    }
  }

  async function restoreBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!window.confirm("Restoring replaces all workspace data on this device. Continue?")) { event.target.value = ""; return; }
    try {
      await importDatabase(JSON.parse(await file.text()));
      const restored = await db.workspaces.get(current.id) ?? await db.workspaces.toCollection().first();
      if (restored) {
        setActiveWorkspace(restored.id, restored.primaryColor);
      } else {
        setActiveWorkspace(null);
      }
      setNoticeIsError(false);
      setNotice("Backup restored successfully.");
    } catch (error) {
      setNoticeIsError(true);
      setNotice(error instanceof Error ? error.message : "We couldn’t restore this backup. Choose a valid Atelier OS JSON export.");
    } finally { event.target.value = ""; }
  }

  async function addField() {
    const text = fieldLabel.trim();
    if (!text) return;
    const key = text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || `field_${Date.now()}`;
    const field: CustomFieldDef = { id: crypto.randomUUID(), key: `${key}_${Math.random().toString(36).slice(2, 5)}`, label: text, type: fieldType, required: false, showInBooking: false, ...(fieldType === "select" ? { options: ["Option 1", "Option 2"] } : {}) };
    if (!await save({ customFields: [...current.customFields, field] })) return;
    setFieldLabel("");
    setNotice("Client field added.");
  }

  async function addService() {
    const title = serviceTitle.trim();
    if (!title) return;
    const service: Service = { id: crypto.randomUUID(), workspaceId: current.id, title, durationMins: 60, bufferMins: 0, capacity: 1, price: 0, color: current.primaryColor };
    try {
      await db.services.add(service);
      setServiceTitle("");
      setNoticeIsError(false);
      setNotice("Service added.");
    } catch {
      setNoticeIsError(true);
      setNotice("Service could not be saved. Check available storage and try again.");
    }
  }

  async function removeStage(stageId: string) {
    const remainingStages = current.pipelineStages.filter((stage) => stage.id !== stageId);
    try {
      await db.transaction("rw", db.workspaces, db.bookings, async () => {
        await db.workspaces.update(current.id, { pipelineStages: remainingStages });
        await db.bookings.where("workspaceId").equals(current.id).filter((booking) => booking.stageId === stageId).modify({ stageId: remainingStages[0]?.id ?? "scheduled" });
      });
      setNoticeIsError(false);
      setNotice("Booking stage removed.");
    } catch {
      setNoticeIsError(true);
      setNotice("The stage could not be removed. Check available storage and try again.");
    }
  }

  function updateServiceNumber(serviceId: string, field: "durationMins" | "bufferMins" | "capacity" | "price", rawValue: string) {
    if (rawValue === "") return;
    const numericValue = Number(rawValue);
    if (!Number.isFinite(numericValue)) return;
    const value = field === "durationMins" ? Math.max(5, Math.floor(numericValue))
      : field === "capacity" ? Math.max(1, Math.floor(numericValue))
        : field === "bufferMins" ? Math.max(0, Math.floor(numericValue))
          : Math.max(0, numericValue);
    const changes: Partial<Service> = { [field]: value };
    void persist(() => db.services.update(serviceId, changes));
  }

  return (
    <div className="space-y-7 sm:space-y-8">
      <section><div className="eyebrow mb-3">Workspace setup</div><h1 className="page-title">Make this space yours.</h1><p className="mt-3 max-w-[620px] text-[14px] leading-6 text-[var(--text-muted)]">Tune your business language, availability, services, and the details you keep about each client.</p></section>

      <div className="grid gap-5 xl:grid-cols-[205px_minmax(0,1fr)] xl:gap-8">
        <nav aria-label="Settings sections" className="sticky top-[68px] z-10 -mx-4 flex gap-1 overflow-x-auto border-y border-[var(--line-soft)] bg-[var(--app-bg)]/95 px-4 py-2 backdrop-blur-xl sm:-mx-7 sm:px-7 xl:static xl:mx-0 xl:block xl:h-fit xl:space-y-1 xl:overflow-visible xl:border-0 xl:bg-transparent xl:p-0 xl:backdrop-blur-none">
          {sections.map((section) => <a key={section.id} href={`#${section.id}`} className="flex min-h-10 shrink-0 items-center rounded-lg px-3 text-[12px] font-medium text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] xl:min-h-11 xl:text-[13px]">{section.label}</a>)}
          <div className="hidden rounded-xl border border-[var(--line-soft)] bg-[var(--surface-1)] p-3 text-[11px] leading-5 text-[var(--text-muted)] xl:mt-6 xl:block"><span className="mb-1 flex items-center gap-2 font-semibold text-[var(--text-primary)]"><Check size={14} className="text-[var(--brand-primary)]" aria-hidden="true" /> Saved automatically</span>Every change is stored on this device as you make it.</div>
        </nav>

        <div className="min-w-0 space-y-5 sm:space-y-6">
          <section id="appearance" className="panel scroll-mt-28 p-5 sm:p-6">
            <SectionHeader title="Appearance" description="Choose the colors and lighting that feel right for your workspace." />
            <RadioGroup
              aria-label="Appearance theme"
              value={theme}
              onValueChange={(value) => { if (value && themes.some((option) => option.id === value)) setTheme(value as AppTheme); }}
              className="grid gap-3 sm:grid-cols-2"
            >
              {themes.map(({ id, label, description, icon: Icon }) => (
                <label key={id} onClick={() => setTheme(id)} className="theme-choice flex min-h-28 cursor-pointer items-start gap-3 rounded-xl p-4">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl theme-icon-${id}`}><Icon size={18} aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">{label}{id === "light" && <span className="rounded-full bg-[var(--brand-primary)]/12 px-2 py-0.5 text-[10px] font-semibold text-[var(--brand-primary)]">Default</span>}</span>
                    <span className="mt-1 block text-[12px] text-[var(--text-muted)]">{description}</span>
                    <span aria-hidden="true" className={`theme-preview mt-3 theme-preview-${id}`} />
                  </span>
                  <Radio value={id} aria-label={`${label} theme`}><RadioIndicator /></Radio>
                </label>
              ))}
            </RadioGroup>
            <p className="mt-3 text-[11px] text-[var(--text-faint)]">Your choice is saved on this device.</p>
          </section>

          <section id="identity" className="panel scroll-mt-28 p-5 sm:p-6">
            <SectionHeader title="Workspace identity" description="The name and language your team sees." />
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              <SettingInput label="Business name"><input className="field-control mt-1.5" maxLength={80} value={current.name} onChange={(event) => void save({ name: event.target.value })} /></SettingInput>
              <SettingInput label="Currency"><select className="field-control mt-1.5" value={current.currency} onChange={(event) => void save({ currency: event.target.value })}>{["EGP", "USD", "EUR", "GBP", "SAR", "AED"].map((currency) => <option key={currency}>{currency}</option>)}</select></SettingInput>
              <SettingInput label="Client singular"><input className="field-control mt-1.5" value={current.terminology.clientSingular} onChange={(event) => void save({ terminology: { ...current.terminology, clientSingular: event.target.value } })} /></SettingInput>
              <SettingInput label="Client plural"><input className="field-control mt-1.5" value={current.terminology.clientPlural} onChange={(event) => void save({ terminology: { ...current.terminology, clientPlural: event.target.value } })} /></SettingInput>
              <SettingInput label="Booking singular"><input className="field-control mt-1.5" value={current.terminology.bookingSingular} onChange={(event) => void save({ terminology: { ...current.terminology, bookingSingular: event.target.value } })} /></SettingInput>
              <SettingInput label="Brand color"><span className="mt-1.5 flex min-h-[46px] items-center gap-3 rounded-[10px] border border-[var(--line)] bg-[var(--surface-0)] px-3"><input aria-label="Choose brand color" type="color" className="size-8 cursor-pointer rounded-md border-0 bg-transparent p-0" value={current.primaryColor} onChange={(event) => updateBrand(event.target.value)} /><span className="font-mono text-[13px] uppercase text-[var(--text-secondary)]">{current.primaryColor}</span><span className="ml-auto text-[11px] text-[var(--text-muted)]">Live preview</span></span></SettingInput>
            </div>
          </section>

          <section id="hours" className="panel scroll-mt-28 p-5 sm:p-6">
            <SectionHeader title="Working hours" description="Let the schedule know when you’re available." />
            <div className="divide-y divide-[var(--line-soft)]">
              {days.map((dayName, index) => {
                const day = current.workingHours[index as keyof WorkingHours];
                return <div key={dayName} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 py-3 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_90px_minmax(125px,.65fr)_minmax(125px,.65fr)]">
                  <label className="flex min-h-11 items-center gap-3 text-[13px] font-medium"><input type="checkbox" checked={day.enabled} onChange={(event) => void save({ workingHours: { ...current.workingHours, [index]: { ...day, enabled: event.target.checked } } })} className="size-[17px] accent-[var(--brand-primary)]" />{dayName}</label>
                  <span className={`text-[11px] ${day.enabled ? "text-[var(--success)]" : "text-[var(--text-faint)]"}`}>{day.enabled ? "Open" : "Closed"}</span>
                  <label className="sr-only" htmlFor={`day-${index}-start`}>{dayName} opens at</label><input id={`day-${index}-start`} disabled={!day.enabled} type="time" className="field-control !min-h-10" value={day.start} onChange={(event) => void save({ workingHours: { ...current.workingHours, [index]: { ...day, start: event.target.value } } })} />
                  <label className="sr-only" htmlFor={`day-${index}-end`}>{dayName} closes at</label><input id={`day-${index}-end`} disabled={!day.enabled} type="time" className="field-control !min-h-10" value={day.end} onChange={(event) => void save({ workingHours: { ...current.workingHours, [index]: { ...day, end: event.target.value } } })} />
                </div>;
              })}
            </div>
          </section>

          <section id="services" className="panel scroll-mt-28 p-5 sm:p-6">
            <SectionHeader title="Services" description="Set duration, price, and capacity for each booking type." />
            {services.length ? <div className="space-y-3">{services.map((service) => <div key={service.id} className="grid gap-3 rounded-xl border border-[var(--line-soft)] bg-[var(--surface-inset)] p-3 sm:grid-cols-[minmax(0,1.3fr)_100px_95px_95px_125px_auto] sm:items-end">
              <SettingInput label="Service name"><input className="field-control mt-1.5 !min-h-10" value={service.title} onChange={(event) => void persist(() => db.services.update(service.id, { title: event.target.value }))} /></SettingInput>
              <SettingInput label="Minutes"><input type="number" min={5} step={5} className="field-control mt-1.5 !min-h-10" value={service.durationMins} onChange={(event) => updateServiceNumber(service.id, "durationMins", event.target.value)} /></SettingInput>
              <SettingInput label="Buffer"><input type="number" min={0} step={5} className="field-control mt-1.5 !min-h-10" value={service.bufferMins} onChange={(event) => updateServiceNumber(service.id, "bufferMins", event.target.value)} /></SettingInput>
              <SettingInput label="Capacity"><input type="number" min={1} step={1} className="field-control mt-1.5 !min-h-10" value={service.capacity} onChange={(event) => updateServiceNumber(service.id, "capacity", event.target.value)} /></SettingInput>
              <SettingInput label={`Price (${current.currency})`}><input type="number" min={0} step="any" className="field-control mt-1.5 !min-h-10" value={service.price} onChange={(event) => updateServiceNumber(service.id, "price", event.target.value)} /></SettingInput>
              <button type="button" aria-label={`Remove ${service.title}`} title="Remove service" onClick={() => { if (window.confirm(`Remove ${service.title}? Existing bookings will remain in your records.`)) void persist(() => db.services.delete(service.id)); }} className="icon-button !min-h-10 !min-w-10 justify-self-end text-[var(--text-faint)] hover:!text-[var(--danger)]"><Trash2 size={16} aria-hidden="true" /></button>
            </div>)}</div> : <EmptyHint text="No services yet. Add the first one below." />}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row"><label className="field-label flex-1">New service name<input className="field-control mt-1.5" value={serviceTitle} onChange={(event) => setServiceTitle(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void addService(); } }} placeholder="e.g. Initial consultation" /></label><button type="button" onClick={() => void addService()} className="btn btn-secondary self-end"><Plus size={15} aria-hidden="true" /> Add service</button></div>
          </section>

          <section id="fields" className="panel scroll-mt-28 p-5 sm:p-6">
            <SectionHeader title="Client fields" description="Collect only the information that helps you do your work." />
            {current.customFields.length ? <div className="space-y-2.5">{current.customFields.map((field, index) => <div key={field.id} className="grid gap-3 rounded-xl border border-[var(--line-soft)] bg-[var(--surface-inset)] p-3 sm:grid-cols-[minmax(0,1fr)_130px_auto] sm:items-center">
              <div className="flex min-w-0 items-center gap-2.5"><div className="flex flex-col"><button type="button" aria-label={`Move ${field.label} up`} disabled={index === 0} onClick={() => moveField(index, -1)} className="grid size-6 place-items-center rounded text-[var(--text-muted)] hover:bg-[var(--surface-3)] disabled:opacity-30"><ArrowUp size={13} aria-hidden="true" /></button><button type="button" aria-label={`Move ${field.label} down`} disabled={index === current.customFields.length - 1} onClick={() => moveField(index, 1)} className="grid size-6 place-items-center rounded text-[var(--text-muted)] hover:bg-[var(--surface-3)] disabled:opacity-30"><ArrowDown size={13} aria-hidden="true" /></button></div><div className="min-w-0 flex-1"><label htmlFor={`field-${field.id}`} className="sr-only">Field label</label><input id={`field-${field.id}`} className="w-full bg-transparent text-[13px] font-semibold outline-none" value={field.label} onChange={(event) => updateField(field.id, { label: event.target.value })} /><span className="mt-0.5 block truncate text-[11px] text-[var(--text-faint)]">{field.key}</span></div></div>
              <label className="sr-only" htmlFor={`type-${field.id}`}>Type for {field.label}</label><select id={`type-${field.id}`} className="field-control !min-h-10" value={field.type} onChange={(event) => { const type = event.target.value as CustomFieldType; updateField(field.id, { type, ...(type === "select" && !field.options ? { options: ["Option 1", "Option 2"] } : {}) }); }}>{["text", "number", "select", "date", "textarea", "checkbox"].map((type) => <option key={type} value={type}>{type[0].toUpperCase() + type.slice(1)}</option>)}</select>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:justify-end"><label className="flex min-h-9 items-center gap-2 text-[12px] text-[var(--text-secondary)]"><input type="checkbox" checked={field.required} onChange={(event) => updateField(field.id, { required: event.target.checked })} className="size-4 accent-[var(--brand-primary)]" />Required</label><label className="flex min-h-9 items-center gap-2 text-[12px] text-[var(--text-secondary)]"><input type="checkbox" checked={field.showInBooking} onChange={(event) => updateField(field.id, { showInBooking: event.target.checked })} className="size-4 accent-[var(--brand-primary)]" />Booking</label><button type="button" aria-label={`Remove ${field.label}`} onClick={() => void save({ customFields: current.customFields.filter((item) => item.id !== field.id) })} className="icon-button !min-h-9 !min-w-9 text-[var(--text-faint)] hover:!text-[var(--danger)]"><Trash2 size={15} aria-hidden="true" /></button></div>
              {field.type === "select" && <SettingInput label="Options, separated by commas" className="sm:col-span-3"><input className="field-control mt-1.5 !min-h-10" value={(field.options ?? []).join(", ")} onChange={(event) => updateField(field.id, { options: event.target.value.split(",").map((option) => option.trim()).filter(Boolean) })} /></SettingInput>}
            </div>)}</div> : <EmptyHint text="No custom fields yet. Your presets can add a starting set." />}
            <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_160px_auto]"><label className="field-label">New field name<input className="field-control mt-1.5" value={fieldLabel} onChange={(event) => setFieldLabel(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void addField(); } }} placeholder="e.g. Preferred contact time" /></label><label className="field-label">Field type<select className="field-control mt-1.5" value={fieldType} onChange={(event) => setFieldType(event.target.value as CustomFieldType)}>{["text", "number", "select", "date", "textarea", "checkbox"].map((type) => <option key={type} value={type}>{type[0].toUpperCase() + type.slice(1)}</option>)}</select></label><button type="button" onClick={() => void addField()} className="btn btn-secondary self-end"><Plus size={15} aria-hidden="true" /> Add field</button></div>
          </section>

          <section id="stages" className="panel scroll-mt-28 p-5 sm:p-6">
            <SectionHeader title="Booking stages" description="Name the steps you use to track a booking." />
            {current.pipelineStages.length ? <div className="space-y-2">{current.pipelineStages.map((stage, index) => <div key={stage.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--line-soft)] bg-[var(--surface-inset)] p-2 sm:flex-nowrap sm:gap-3 sm:p-2.5">
              <label className="sr-only" htmlFor={`stage-color-${stage.id}`}>Color for {stage.label}</label><input id={`stage-color-${stage.id}`} type="color" className="size-9 cursor-pointer rounded-lg border border-[var(--line)] bg-transparent p-1" value={stage.color} onChange={(event) => void save({ pipelineStages: current.pipelineStages.map((item) => item.id === stage.id ? { ...item, color: event.target.value } : item) })} />
              <label className="sr-only" htmlFor={`stage-label-${stage.id}`}>Stage label</label><input id={`stage-label-${stage.id}`} className="h-10 min-w-[130px] flex-1 bg-transparent px-1 text-[13px] font-medium outline-none" value={stage.label} onChange={(event) => void save({ pipelineStages: current.pipelineStages.map((item) => item.id === stage.id ? { ...item, label: event.target.value } : item) })} />
              <span className="mr-auto rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"><span className="mr-1.5 inline-block size-1.5 rounded-full" style={{ backgroundColor: stage.color }} />Stage {index + 1}</span>
              <button type="button" aria-label={`Move ${stage.label} up`} disabled={index === 0} onClick={() => moveStage(index, -1)} className="icon-button !min-h-9 !min-w-9"><ArrowUp size={15} aria-hidden="true" /></button><button type="button" aria-label={`Move ${stage.label} down`} disabled={index === current.pipelineStages.length - 1} onClick={() => moveStage(index, 1)} className="icon-button !min-h-9 !min-w-9"><ArrowDown size={15} aria-hidden="true" /></button><button type="button" aria-label={`Delete ${stage.label}`} onClick={() => { if (window.confirm(`Remove the “${stage.label}” stage? Existing bookings using it will move to the first remaining stage.`)) void removeStage(stage.id); }} className="icon-button !min-h-9 !min-w-9 text-[var(--text-faint)] hover:!text-[var(--danger)]"><Trash2 size={15} aria-hidden="true" /></button>
            </div>)}</div> : <EmptyHint text="Add a stage to keep bookings moving through your process." />}
            <div className="mt-4 grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_88px_auto]">
              <label className="field-label min-w-0">New stage<input className="field-control mt-1.5" value={stageLabel} onChange={(event) => setStageLabel(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void addStage(); } }} placeholder="e.g. Confirmed" /></label>
              <label className="field-label">Color<input aria-label="New stage color" type="color" className="mt-1.5 block h-[46px] w-full cursor-pointer rounded-[10px] border border-[var(--line)] bg-[var(--surface-0)] p-1" value={stageColor} onChange={(event) => setStageColor(event.target.value)} /></label>
              <button type="button" onClick={() => void addStage()} className="btn btn-secondary min-h-[46px] w-full sm:w-auto"><Plus size={15} aria-hidden="true" /> Add stage</button>
            </div>
          </section>

          <section id="backup" className="panel scroll-mt-28 p-5 sm:p-6">
            <SectionHeader title="Backup & restore" description="Take a portable copy of everything stored in this browser." />
            <div className="flex flex-col justify-between gap-5 rounded-xl border border-[var(--line-soft)] bg-[var(--surface-inset)] p-4 sm:flex-row sm:items-center sm:p-5"><div className="max-w-[440px]"><h3 className="text-[13px] font-semibold">Your records, in your hands</h3><p className="mt-1.5 text-[12px] leading-5 text-[var(--text-muted)]">Export workspaces, services, clients, and bookings as JSON. Restoring a backup replaces the data currently on this device.</p><p className="mt-2 text-[11px] leading-5 text-[var(--text-muted)]">Data in this browser and exported backup files are not encrypted by the app. They may contain private client or health information, so secure this device and any backup copies.</p></div><div className="flex shrink-0 flex-wrap gap-2"><button type="button" onClick={() => void exportBackup()} className="btn btn-secondary"><Download size={15} aria-hidden="true" /> Export JSON</button><button type="button" onClick={() => fileInput.current?.click()} className="btn btn-primary"><Upload size={15} aria-hidden="true" /> Restore backup</button><input ref={fileInput} type="file" accept="application/json,.json" onChange={(event) => void restoreBackup(event)} className="sr-only" /></div></div>
            {notice && <div role={noticeIsError ? "alert" : "status"} aria-live="polite" className={`mt-4 flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-[12px] ${noticeIsError ? "border-[var(--danger)]/25 bg-[var(--danger)]/[.07] text-[var(--danger)]" : "border-[var(--line)] bg-[var(--surface-2)] text-[var(--text-secondary)]"}`}><Check size={15} className="shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />{notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice("")} className="icon-button ml-auto !min-h-8 !min-w-8">×</button></div>}
          </section>
          <p className="pb-3 text-center text-[11px] text-[var(--text-faint)] xl:text-left">Changes save automatically to this device.</p>
        </div>
      </div>
    </div>
  );

  function updateBrand(color: string) {
    void save({ primaryColor: color });
    document.documentElement.style.setProperty("--brand-primary", color);
    document.documentElement.style.setProperty("--brand-primary-value", color);
  }
  function moveField(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= current.customFields.length) return;
    const fields = [...current.customFields];
    [fields[index], fields[target]] = [fields[target], fields[index]];
    void save({ customFields: fields });
  }
  function moveStage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= current.pipelineStages.length) return;
    const stages = [...current.pipelineStages];
    [stages[index], stages[target]] = [stages[target], stages[index]];
    void save({ pipelineStages: stages });
  }
  async function addStage() {
    const title = stageLabel.trim();
    if (!title) return;
    if (!await save({ pipelineStages: [...current.pipelineStages, { id: crypto.randomUUID(), label: title, color: stageColor }] })) return;
    setStageLabel("");
    setNoticeIsError(false);
    setNotice("Booking stage added.");
  }
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return <div className="mb-5 border-b border-[var(--line-soft)] pb-4"><h2 className="section-title">{title}</h2><p className="section-caption">{description}</p></div>;
}
function SettingInput({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`field-label ${className}`}>{label}{children}</label>;
}
function EmptyHint({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-[var(--line)] px-4 py-5 text-center text-[12px] text-[var(--text-muted)]">{text}</p>;
}
