"use client";

import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "@ui-sdk/react/toast";
import { AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@ui-sdk/react/alert-dialog";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@ui-sdk/react/dialog";
import { Pencil, Search, Trash2, UserRoundPlus, Users, X } from "lucide-react";
import { db } from "@/src/db";
import { z } from "zod";
import type { Client } from "@/src/db/schema";
import { buildCustomFieldSchema } from "@/src/engine/customFieldSchema";
import { useWorkspaceStore } from "@/src/store/useWorkspaceStore";

type Values = Record<string, string | number | boolean | undefined> & { name: string; phone: string; notes: string };
const EMPTY_CLIENTS: Client[] = [];

export function ClientsClient() {
  const id = useWorkspaceStore((store) => store.activeWorkspaceId);
  const workspace = useLiveQuery(() => id ? db.workspaces.get(id) : undefined, [id]);
  const clients = useLiveQuery(() => id ? db.clients.where("workspaceId").equals(id).toArray() : EMPTY_CLIENTS, [id]) ?? EMPTY_CLIENTS;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const schema = useMemo(() => buildCustomFieldSchema(workspace?.customFields ?? []).extend({ name: z.string().trim().min(1, "Add a name to continue."), phone: z.string().optional().default(""), notes: z.string().optional().default("") }), [workspace?.customFields]);
  const form = useForm<Values>({ resolver: zodResolver(schema) as never, defaultValues: { name: "", phone: "", notes: "" } });
  const filtered = useMemo(() => clients.filter((client) => `${client.name} ${client.phone}`.toLowerCase().includes(query.trim().toLowerCase())).toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)), [clients, query]);

  if (!workspace) return <div className="panel grid min-h-64 place-items-center text-[14px] text-[var(--text-muted)]">Loading your client book…</div>;
  const currentWorkspace = workspace;

  function openForm() {
    setEditingClient(null);
    form.reset({ name: "", phone: "", notes: "" });
    setOpen(true);
  }
  function editClient(client: Client) {
    setEditingClient(client);
    form.reset({ name: client.name, phone: client.phone, notes: client.notes, ...client.customData });
    setOpen(true);
  }
  function closeForm() { setOpen(false); }
  async function submit(values: Values) {
    const customData = { ...(editingClient?.customData ?? {}) };
    for (const field of currentWorkspace.customFields) customData[field.key] = values[field.key];
    const details = { name: values.name.trim(), phone: values.phone.trim(), notes: values.notes.trim(), customData };
    try {
      if (editingClient) {
        const updated = await db.clients.update(editingClient.id, details);
        if (!updated) throw new Error("This client could not be found.");
        toast.success(`${currentWorkspace.terminology.clientSingular} updated.`);
      } else {
        const client: Client = { id: crypto.randomUUID(), workspaceId: currentWorkspace.id, ...details, createdAt: new Date().toISOString() };
        await db.clients.add(client);
        toast.success(`${currentWorkspace.terminology.clientSingular} saved.`);
      }
      closeForm();
    }
    catch { toast.error("Record could not be saved", { description: "Check available storage and try again." }); }
  }

  async function deleteClient(client: Client) {
    try {
      await db.transaction("rw", db.clients, db.bookings, async () => {
        await db.bookings.where("workspaceId").equals(currentWorkspace.id).filter((booking) => booking.clientId === client.id).delete();
        await db.clients.delete(client.id);
      });
      toast.success(`${currentWorkspace.terminology.clientSingular} deleted.`);
    } catch {
      toast.error("Client could not be deleted", { description: "Check available storage and try again." });
    }
  }

  return (
    <div className="space-y-7 sm:space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><div className="eyebrow mb-3">Relationships</div><h1 className="page-title">Your {currentWorkspace.terminology.clientPlural.toLowerCase()}</h1><p className="mt-3 max-w-[560px] text-[14px] leading-6 text-[var(--text-muted)]">Keep contact details, notes, and the details unique to your work together.</p></div><button onClick={openForm} className="btn btn-primary self-start sm:self-auto"><UserRoundPlus size={17} aria-hidden="true" /> Add {currentWorkspace.terminology.clientSingular.toLowerCase()}</button></section>

      <section className="panel overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-[var(--line-soft)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div><h2 className="section-title">Client book</h2><p className="section-caption">{clients.length} {clients.length === 1 ? "record" : "records"} saved on this device</p></div>
          <label className="relative block w-full sm:max-w-[310px]"><span className="sr-only">Search clients</span><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)]" aria-hidden="true" /><input className="field-control !min-h-11 !pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${currentWorkspace.terminology.clientPlural.toLowerCase()}`} /></label>
        </div>

        {filtered.length ? <>
          <div className="hidden grid-cols-[minmax(220px,1.4fr)_minmax(160px,1fr)_minmax(130px,.7fr)_auto] gap-4 border-b border-[var(--line-soft)] bg-[var(--surface-3)] px-5 py-3 text-[10px] font-bold uppercase tracking-[.13em] text-[var(--text-faint)] sm:grid"><span>Name</span><span>Phone</span><span>Added</span><span className="sr-only">Actions</span></div>
          <ul className="divide-y divide-[var(--line-soft)]">{filtered.map((client) => <ClientRow key={client.id} client={client} onEdit={() => editClient(client)} onDelete={() => setClientToDelete(client)} />)}</ul>
        </> : <div className="grid min-h-[300px] place-items-center px-6 py-10 text-center"><div><span className="mx-auto grid size-12 place-items-center rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] text-[var(--brand-primary)]"><Users size={21} aria-hidden="true" /></span><h3 className="mt-4 text-[14px] font-semibold">{query ? "No matching clients" : `Your ${currentWorkspace.terminology.clientPlural.toLowerCase()} start here`}</h3><p className="mx-auto mt-1.5 max-w-[320px] text-[13px] leading-5 text-[var(--text-muted)]">{query ? "Try a different name or phone number." : `Add your first ${currentWorkspace.terminology.clientSingular.toLowerCase()} and keep everything you need close at hand.`}</p>{!query && <button onClick={openForm} className="btn btn-secondary mt-4 !min-h-10">Add your first client <UserRoundPlus size={15} aria-hidden="true" /></button>}</div></div>}
      </section>

      <Dialog open={open} onOpenChange={(isOpen) => setOpen(isOpen)}>
        <DialogBackdrop className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[3px] data-ending-style:opacity-0 data-starting-style:opacity-0 transition-opacity duration-200" />
        <DialogContent initialFocus="#client-name" className="fixed inset-0 z-50 m-auto max-h-[92dvh] w-[min(560px,calc(100vw-2rem))] overflow-y-auto rounded-[24px] border border-[var(--line)] bg-[var(--surface-1)] p-5 shadow-[0_30px_100px_rgba(0,0,0,.5)] sm:p-7">
          <div className="mb-6 flex items-start justify-between gap-4"><div><div className="eyebrow mb-2">{editingClient ? "Edit record" : "New record"}</div><DialogTitle className="text-[21px] font-semibold tracking-[-.03em]">{editingClient ? `Edit ${currentWorkspace.terminology.clientSingular.toLowerCase()}` : `Add ${currentWorkspace.terminology.clientSingular.toLowerCase()}`}</DialogTitle><DialogDescription className="mt-1.5 text-[13px] text-[var(--text-muted)]">Only you can see the details saved here.</DialogDescription></div><DialogClose type="button" aria-label="Close client form" className="icon-button"><X size={18} aria-hidden="true" /></DialogClose></div>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
            <FormField id="client-name" label="Name" required error={form.formState.errors.name?.message}><input id="client-name" autoComplete="name" className="field-control mt-1.5" {...form.register("name" as never)} aria-invalid={Boolean(form.formState.errors.name)} aria-describedby={form.formState.errors.name ? "client-name-error" : undefined} /></FormField>
            <FormField id="client-phone" label="Phone" error={form.formState.errors.phone?.message}><input id="client-phone" type="tel" inputMode="tel" autoComplete="tel" className="field-control mt-1.5" {...form.register("phone" as never)} /></FormField>
            {currentWorkspace.customFields.map((field) => {
              const error = form.formState.errors[field.key]?.message;
              const describedBy = error ? `${field.key}-error` : undefined;
              return <FormField key={field.id} id={field.key} label={field.label} required={field.required} error={error ? String(error) : undefined}>
                {field.type === "textarea" ? <textarea id={field.key} className="field-control mt-1.5" rows={3} {...form.register(field.key as never)} aria-describedby={describedBy} aria-invalid={Boolean(error)} />
                  : field.type === "select" ? <select id={field.key} className="field-control mt-1.5" {...form.register(field.key as never)} aria-describedby={describedBy} aria-invalid={Boolean(error)}><option value="">Choose an option…</option>{(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}</select>
                    : field.type === "checkbox" ? <span className="mt-2 flex min-h-11 items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-0)] px-3"><input id={field.key} type="checkbox" className="size-4 accent-[var(--brand-primary)]" {...form.register(field.key as never)} aria-describedby={describedBy} /><span className="text-[13px] text-[var(--text-secondary)]">Yes</span></span>
                      : <input id={field.key} type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"} inputMode={field.type === "number" ? "decimal" : undefined} className="field-control mt-1.5" {...form.register(field.key as never, field.type === "number" ? { setValueAs: (value: string) => value === "" ? undefined : Number(value) } : {})} aria-describedby={describedBy} aria-invalid={Boolean(error)} />}
              </FormField>;
            })}
            <FormField id="client-notes" label="Notes"><textarea id="client-notes" rows={3} className="field-control mt-1.5" placeholder="Anything helpful to remember…" {...form.register("notes" as never)} /></FormField>
            <div className="flex flex-col-reverse gap-2 border-t border-[var(--line-soft)] pt-4 sm:flex-row sm:justify-end"><DialogClose type="button" className="btn btn-secondary">Cancel</DialogClose><button type="submit" disabled={form.formState.isSubmitting} className="btn btn-primary">{form.formState.isSubmitting ? "Saving…" : editingClient ? "Save changes" : "Save client"}</button></div>
          </form>
      </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(clientToDelete)} onOpenChange={(isOpen, details) => {
        if (isOpen) return;
        const target = clientToDelete;
        setClientToDelete(null);
        if (details.returnValue === "confirm" && target) void deleteClient(target);
      }}>
        <AlertDialogBackdrop className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-[3px] data-ending-style:opacity-0 data-starting-style:opacity-0 transition-opacity duration-200" />
        <AlertDialogContent className="fixed inset-0 z-[60] m-auto w-[min(440px,calc(100vw-2rem))] rounded-[22px] border border-[var(--line)] bg-[var(--surface-1)] p-5 shadow-[0_30px_100px_rgba(0,0,0,.5)] sm:p-6">
          <AlertDialogTitle className="text-[18px] font-semibold">Delete {clientToDelete?.name}?</AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-[13px] leading-5 text-[var(--text-muted)]">Their appointments will also be deleted. This action cannot be undone.</AlertDialogDescription>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><AlertDialogClose className="btn btn-secondary">Cancel</AlertDialogClose><AlertDialogClose value="confirm" className="btn border border-[var(--danger)] bg-[var(--danger)] px-4 text-white hover:brightness-95">Delete client</AlertDialogClose></div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ClientRow({ client, onEdit, onDelete }: { client: Client; onEdit: () => void; onDelete: () => void }) {
  return <li className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(220px,1.4fr)_minmax(160px,1fr)_minmax(130px,.7fr)_auto] sm:items-center sm:gap-4 sm:px-5"><span className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface-3)] text-[13px] font-semibold text-[var(--brand-primary)]">{client.name.trim().slice(0, 1).toLocaleUpperCase()}</span><span className="min-w-0"><span className="block truncate text-[14px] font-semibold">{client.name}</span><span className="mt-0.5 block text-[11px] text-[var(--text-faint)] sm:hidden">Added {new Date(client.createdAt).toLocaleDateString()}</span></span></span><span className="pl-[52px] text-[13px] text-[var(--text-secondary)] sm:pl-0">{client.phone || <span className="text-[var(--text-faint)]">No phone added</span>}</span><time className="hidden text-[12px] text-[var(--text-muted)] sm:block">{new Date(client.createdAt).toLocaleDateString()}</time><span className="flex justify-end gap-1 pl-[52px] sm:pl-0"><button type="button" aria-label={`Edit client ${client.name}`} onClick={onEdit} className="icon-button !min-h-11 !min-w-11"><Pencil size={15} aria-hidden="true" /></button><button type="button" aria-label={`Delete client ${client.name}`} onClick={onDelete} className="icon-button !min-h-11 !min-w-11 text-[var(--text-faint)] hover:!text-[var(--danger)]"><Trash2 size={15} aria-hidden="true" /></button></span></li>;
}

function FormField({ id, label, required, error, children }: { id: string; label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return <div><label htmlFor={id} className="field-label">{label}{required && <span className="ml-1 text-[var(--brand-primary)]" aria-label="required">*</span>}</label>{children}{error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">{error}</p>}</div>;
}
