"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Users } from "lucide-react";
import { db } from "@/src/db";
import type { Booking } from "@/src/db/schema";
import { getAvailableSlots } from "@/src/engine/slotGenerator";
import { useWorkspaceStore } from "@/src/store/useWorkspaceStore";

function localDate(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
function shiftDate(value: string, amount: number) { const date = new Date(`${value}T12:00:00`); date.setDate(date.getDate() + amount); return localDate(date); }
const EMPTY_BOOKINGS: Booking[] = [];

export function ScheduleClient() {
  const id = useWorkspaceStore((store) => store.activeWorkspaceId);
  const [date, setDate] = useState(() => localDate(new Date()));
  const [serviceId, setServiceId] = useState("");
  const [clientId, setClientId] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [isReserving, setIsReserving] = useState(false);
  const workspace = useLiveQuery(() => id ? db.workspaces.get(id) : undefined, [id]);
  const services = useLiveQuery(() => id ? db.services.where("workspaceId").equals(id).toArray() : [], [id]) ?? [];
  const clients = useLiveQuery(() => id ? db.clients.where("workspaceId").equals(id).toArray() : [], [id]) ?? [];
  const bookings = useLiveQuery(() => id ? db.bookings.where("[workspaceId+date]").equals([id, date]).toArray() : EMPTY_BOOKINGS, [id, date]) ?? EMPTY_BOOKINGS;
  const selectedService = services.find((service) => service.id === serviceId) ?? services[0];
  const slots = useMemo(() => workspace && selectedService ? getAvailableSlots({ workspace, service: selectedService, date, existingBookings: bookings }) : [], [workspace, selectedService, date, bookings]);

  if (!workspace) return <div className="panel grid min-h-64 place-items-center text-[14px] text-[var(--text-muted)]">Loading your schedule…</div>;
  const current = workspace;
  const dayClosed = !current.workingHours[new Date(`${date}T12:00:00`).getDay() as keyof typeof current.workingHours]?.enabled;
  const available = slots.filter((slot) => slot.isAvailable).length;
  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date(`${date}T12:00:00`));

  async function reserve(startTime: string, endTime: string) {
    if (!selectedService || !clientId || isReserving) return;
    setIsReserving(true);
    try {
      const reservation = await db.transaction("rw", db.workspaces, db.services, db.clients, db.bookings, async () => {
        const [freshWorkspace, freshService, freshClient, existingBookings] = await Promise.all([
          db.workspaces.get(current.id),
          db.services.get(selectedService.id),
          db.clients.get(clientId),
          db.bookings.where("[workspaceId+date]").equals([current.id, date]).toArray(),
        ]);
        if (!freshWorkspace || !freshService || freshService.workspaceId !== current.id || !freshClient || freshClient.workspaceId !== current.id) {
          throw new Error("This booking is no longer available. Refresh the page and try again.");
        }
        const freshSlots = getAvailableSlots({ workspace: freshWorkspace, service: freshService, date, existingBookings });
        const freshSlot = freshSlots.find((slot) => slot.startTime === startTime && slot.endTime === endTime);
        if (!freshSlot?.isAvailable) throw new Error("That time was just booked or is no longer available. Choose another time.");
        await db.bookings.add({ id: crypto.randomUUID(), workspaceId: current.id, clientId: freshClient.id, serviceId: freshService.id, date, startTime, endTime, stageId: freshWorkspace.pipelineStages[0]?.id ?? "scheduled", price: freshService.price, isPaid: false, createdAt: new Date().toISOString() });
        return freshClient;
      });
      setNoticeIsError(false);
      setNotice(`${current.terminology.bookingSingular} booked for ${reservation.name} at ${startTime}.`);
      window.setTimeout(() => setNotice(""), 3500);
    } catch (error) {
      setNoticeIsError(true);
      setNotice(error instanceof Error ? error.message : "The booking could not be saved. Check available storage and try again.");
    } finally {
      setIsReserving(false);
    }
  }

  async function updateBooking(id: string, changes: Partial<Booking>) {
    try {
      const updated = await db.bookings.update(id, changes);
      if (!updated) throw new Error("This booking could not be found. Refresh the page and try again.");
      setNoticeIsError(false);
      setNotice("Booking updated.");
    } catch {
      setNoticeIsError(true);
      setNotice("This booking could not be updated. Check available storage and try again.");
    }
  }

  return (
    <div className="space-y-7 sm:space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><div className="eyebrow mb-3">Availability</div><h1 className="page-title">Find a good time.</h1><p className="mt-3 max-w-[560px] text-[14px] leading-6 text-[var(--text-muted)]">Choose a service and a client to see available booking times.</p></div><div className="flex items-center gap-1 self-start rounded-xl border border-[var(--line)] bg-[var(--surface-1)] p-1"><button type="button" aria-label="Previous day" onClick={() => setDate(shiftDate(date, -1))} className="icon-button !min-h-9 !min-w-9"><ChevronLeft size={17} aria-hidden="true" /></button><button type="button" onClick={() => setDate(localDate(new Date()))} className="btn btn-quiet !min-h-9 !px-3 text-[12px]">Today</button><button type="button" aria-label="Next day" onClick={() => setDate(shiftDate(date, 1))} className="icon-button !min-h-9 !min-w-9"><ChevronRight size={17} aria-hidden="true" /></button></div></section>

      <section className="panel grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
        <label className="field-label">Service<select className="field-control mt-1.5" value={selectedService?.id ?? ""} onChange={(event) => setServiceId(event.target.value)}><option value="" disabled>Select a service</option>{services.map((service) => <option key={service.id} value={service.id}>{service.title} · {service.durationMins} min</option>)}</select></label>
        <label className="field-label">Date<span className="relative mt-1.5 block"><CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" /><input aria-label="Booking date" type="date" className="field-control !pl-10" value={date} onChange={(event) => setDate(event.target.value)} /></span></label>
        <label className="field-label">{current.terminology.clientSingular}<select className="field-control mt-1.5" value={clientId} onChange={(event) => setClientId(event.target.value)}><option value="">Choose a client…</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></label>
      </section>

      {notice && <div role={noticeIsError ? "alert" : "status"} aria-live="polite" className={`flex min-h-12 items-center gap-2 rounded-xl border px-4 py-3 text-[13px] ${noticeIsError ? "border-[var(--danger)]/20 bg-[var(--danger)]/[.07] text-[var(--danger)]" : "border-[var(--success)]/20 bg-[var(--success)]/[.07] text-[var(--success)]"}`}><Check size={16} aria-hidden="true" />{notice}</div>}

      <section className="panel overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-[var(--line-soft)] px-5 py-4 sm:flex-row sm:items-center sm:px-6"><div><h2 className="section-title">Available times</h2><p className="section-caption">{dateLabel}{selectedService ? ` · ${selectedService.title}` : ""}</p></div><div className="flex items-center gap-2"><span className="size-2 rounded-full bg-[var(--brand-primary)]" /><span className="text-[12px] text-[var(--text-secondary)]">{available} open {available === 1 ? "time" : "times"}</span></div></div>
        {!services.length ? <EmptySchedule icon="service" title="Add a service to get started" text="Your booking times are calculated from each service’s length, buffer, and capacity." action={{ href: "/settings#services", label: "Set up services" }} />
          : !clients.length ? <EmptySchedule icon="client" title={`Add your first ${current.terminology.clientSingular.toLowerCase()}`} text="Choose a client before booking an available time." action={{ href: "/clients", label: "Open client book" }} />
            : dayClosed ? <EmptySchedule icon="calendar" title="You’re closed on this day" text="Choose another date or update your working hours in settings." action={{ href: "/settings#hours", label: "Change working hours" }} />
              : !slots.length ? <EmptySchedule icon="calendar" title="No times fit this service" text="Check the service duration and your working hours, then try another day." action={{ href: "/settings#services", label: "Review service settings" }} />
                : <div className="grid gap-2.5 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">{slots.map((slot) => <button key={slot.startTime} type="button" disabled={!slot.isAvailable || !clientId || isReserving} onClick={() => void reserve(slot.startTime, slot.endTime)} className={`group flex min-h-[78px] items-center justify-between rounded-xl border px-4 text-left transition ${slot.isAvailable ? "border-[var(--line)] bg-[var(--surface-inset)] hover:border-[var(--brand-primary)]/50 hover:bg-[var(--brand-primary)]/[.045]" : "cursor-not-allowed border-[var(--line-soft)] bg-[var(--surface-0)] opacity-55"}`}><span><span className="block font-mono text-[15px] font-semibold tabular-nums">{slot.startTime}<span className="mx-2 text-[var(--text-faint)]">—</span>{slot.endTime}</span><span className="mt-1 block text-[11px] text-[var(--text-muted)]">{slot.isAvailable ? `${slot.availableSpots} ${slot.availableSpots === 1 ? "spot" : "spots"} available` : "At capacity"}</span></span><span className={`inline-flex min-h-8 items-center rounded-lg px-2.5 text-[11px] font-semibold ${slot.isAvailable ? "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] group-hover:bg-[var(--brand-primary)] group-hover:text-[var(--brand-ink)]" : "bg-[var(--surface-2)] text-[var(--text-faint)]"}`}>{isReserving ? "Saving…" : slot.isAvailable ? "Book time" : "Full"}</span></button>)}</div>}
        {!clientId && clients.length > 0 && services.length > 0 && !dayClosed && <p className="border-t border-[var(--line-soft)] px-5 py-3 text-[12px] text-[var(--text-muted)]">Choose a client above to enable booking times.</p>}
      </section>

      {!!bookings.length && <section className="panel overflow-hidden"><div className="flex items-center gap-2 border-b border-[var(--line-soft)] px-5 py-4"><Clock3 size={16} className="text-[var(--brand-primary)]" aria-hidden="true" /><h2 className="section-title">Already booked</h2><span className="ml-auto text-[12px] text-[var(--text-muted)]">{bookings.length} total</span></div><ul className="divide-y divide-[var(--line-soft)]">{bookings.toSorted((a, b) => a.startTime.localeCompare(b.startTime)).map((booking) => <li key={booking.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-4"><time className="w-12 shrink-0 font-mono text-[13px] font-semibold tabular-nums text-[var(--text-secondary)]">{booking.startTime}</time><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{clients.find((client) => client.id === booking.clientId)?.name ?? "Unknown client"}</span><span className="text-[11px] text-[var(--text-muted)]">{services.find((service) => service.id === booking.serviceId)?.title ?? "Service"} · until {booking.endTime}</span></span><div className="flex flex-wrap items-center gap-2"><label className="sr-only" htmlFor={`stage-${booking.id}`}>Stage for {clients.find((client) => client.id === booking.clientId)?.name ?? "booking"}</label><select id={`stage-${booking.id}`} className="field-control !min-h-9 !w-auto min-w-32 py-1 text-xs" value={current.pipelineStages.some((stage) => stage.id === booking.stageId) ? booking.stageId : ""} onChange={(event) => void updateBooking(booking.id, { stageId: event.target.value })}><option value="" disabled>Choose stage</option>{current.pipelineStages.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}</select><button type="button" aria-pressed={booking.isPaid} onClick={() => void updateBooking(booking.id, { isPaid: !booking.isPaid })} className={`btn !min-h-9 !px-3 text-xs ${booking.isPaid ? "btn-secondary" : "btn-quiet"}`}>{booking.isPaid ? "Paid" : "Mark paid"}</button></div></li>)}</ul></section>}
    </div>
  );
}

function EmptySchedule({ icon, title, text, action }: { icon: "service" | "client" | "calendar"; title: string; text: string; action: { href: string; label: string } }) {
  const Icon = icon === "service" ? Clock3 : icon === "client" ? Users : CalendarDays;
  return <div className="grid min-h-[290px] place-items-center px-5 py-10 text-center"><div><span className="mx-auto grid size-12 place-items-center rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] text-[var(--brand-primary)]"><Icon size={20} aria-hidden="true" /></span><h3 className="mt-4 text-[14px] font-semibold">{title}</h3><p className="mx-auto mt-1.5 max-w-[340px] text-[13px] leading-5 text-[var(--text-muted)]">{text}</p><Link href={action.href} className="btn btn-secondary mt-4 !min-h-10">{action.label}<ChevronRight size={15} aria-hidden="true" /></Link></div></div>;
}
