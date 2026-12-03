"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Activity, ArrowRight, CalendarClock, Check, CircleDollarSign, Clock3, Plus, Users } from "lucide-react";
import { db } from "@/src/db";
import type { Booking } from "@/src/db/schema";
import { useWorkspaceStore } from "@/src/store/useWorkspaceStore";

const EMPTY_BOOKINGS: Booking[] = [];
function localDate(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
function currency(amount: number, code: string) { return new Intl.NumberFormat("en", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(amount); }

export function ClientApp() {
  const activeId = useWorkspaceStore((store) => store.activeWorkspaceId);
  const workspace = useLiveQuery(() => activeId ? db.workspaces.get(activeId) : undefined, [activeId]);
  const bookings = useLiveQuery(() => activeId ? db.bookings.where("workspaceId").equals(activeId).toArray() : EMPTY_BOOKINGS, [activeId]) ?? EMPTY_BOOKINGS;
  const clients = useLiveQuery(() => activeId ? db.clients.where("workspaceId").equals(activeId).toArray() : [], [activeId]) ?? [];
  const services = useLiveQuery(() => activeId ? db.services.where("workspaceId").equals(activeId).toArray() : [], [activeId]) ?? [];
  const [today] = useState(() => localDate(new Date()));
  const todaysBookings = useMemo(() => bookings.filter((booking) => booking.date === today).sort((a, b) => a.startTime.localeCompare(b.startTime)), [bookings, today]);
  const collected = bookings.filter((booking) => booking.isPaid).reduce((total, booking) => total + booking.price, 0);
  const thisWeek = Array.from({ length: 7 }, (_, index) => { const date = new Date(`${today}T12:00:00`); date.setDate(date.getDate() - (6 - index)); const key = localDate(date); return { key, day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date), count: bookings.filter((booking) => booking.date === key).length }; });
  const weekMax = Math.max(1, ...thisWeek.map((day) => day.count));
  const setupItems = [
    { label: `Add your first ${workspace?.terminology.clientSingular.toLowerCase() ?? "client"}`, done: clients.length > 0, href: "/clients" },
    { label: "Set your working hours", done: Object.values(workspace?.workingHours ?? {}).some((day) => day.enabled), href: "/settings#hours" },
    { label: "Shape your client fields", done: (workspace?.customFields.length ?? 0) > 0, href: "/settings#fields" },
  ];
  const readyCount = setupItems.filter((item) => item.done).length;

  return (
    <div className="space-y-8 sm:space-y-9">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><div className="eyebrow mb-3">{new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date(`${today}T12:00:00`))}</div><h1 className="page-title">Your day, <span className="text-[var(--text-muted)]">at a glance.</span></h1><p className="mt-3 text-[14px] leading-6 text-[var(--text-muted)]">A clear view of what’s happening at {workspace?.name ?? "your business"}.</p></div>
        <Link href="/schedule" className="btn btn-primary self-start sm:self-auto"><Plus size={17} aria-hidden="true" /> Create a booking</Link>
      </section>

      <section aria-label="Workspace summary" className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Today’s bookings" value={String(todaysBookings.length).padStart(2, "0")} detail={todaysBookings.length ? "Scheduled for today" : "Nothing on the calendar"} icon={CalendarClock} />
        <MetricCard label={workspace?.terminology.clientPlural ?? "Clients"} value={String(clients.length).padStart(2, "0")} detail="In your client book" icon={Users} />
        <MetricCard label="Collected" value={currency(collected, workspace?.currency ?? "EGP")} detail="From paid bookings" icon={CircleDollarSign} />
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.85fr)]">
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--line-soft)] px-5 py-4 sm:px-6"><div><h2 className="section-title">Today’s schedule</h2><p className="section-caption">{todaysBookings.length ? `${todaysBookings.length} ${workspace?.terminology.bookingSingular.toLowerCase()}${todaysBookings.length === 1 ? "" : "s"} planned` : "Your day at a glance"}</p></div><Link href="/schedule" className="btn btn-quiet !min-h-10 !px-2.5 text-[12px]">Open schedule <ArrowRight size={15} aria-hidden="true" /></Link></div>
          {todaysBookings.length ? <ol className="divide-y divide-[var(--line-soft)]">{todaysBookings.map((booking) => { const client = clients.find((item) => item.id === booking.clientId); const service = services.find((item) => item.id === booking.serviceId); const stage = workspace?.pipelineStages.find((item) => item.id === booking.stageId); return <li key={booking.id} className="flex items-center gap-3 px-5 py-4 sm:gap-4 sm:px-6"><time className="w-[54px] shrink-0 font-mono text-[13px] font-semibold tabular-nums text-[var(--text-secondary)]">{booking.startTime}</time><span className="h-10 w-px shrink-0 bg-[var(--line)]" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">{client?.name ?? "Unknown client"}</span><span className="mt-0.5 block truncate text-[12px] text-[var(--text-muted)]">{service?.title ?? "Service"} · until {booking.endTime}</span></span><span className="hidden items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] sm:inline-flex"><span className="size-1.5 rounded-full" style={{ backgroundColor: stage?.color ?? "var(--brand-primary)" }} />{stage?.label ?? "Scheduled"}</span></li>; })}</ol> : <div className="grid min-h-[264px] place-items-center px-6 py-10 text-center"><div><span className="mx-auto grid size-12 place-items-center rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] text-[var(--brand-primary)]"><CalendarClock size={21} aria-hidden="true" /></span><h3 className="mt-4 text-[14px] font-semibold">A little breathing room</h3><p className="mx-auto mt-1.5 max-w-[290px] text-[13px] leading-5 text-[var(--text-muted)]">There are no bookings for today. Choose an available time when you’re ready.</p><Link href="/schedule" className="btn btn-secondary mt-4 !min-h-10">See available times <ArrowRight size={15} aria-hidden="true" /></Link></div></div>}
        </section>

        <section className="panel p-5 sm:p-6">
          <div className="flex items-start justify-between"><div><h2 className="section-title">A week in rhythm</h2><p className="section-caption">Bookings over the last seven days</p></div><span className="grid size-9 place-items-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"><Activity size={17} aria-hidden="true" /></span></div>
          <div className="mt-7 flex h-[142px] items-end justify-between gap-2" role="img" aria-label={`Bookings per day over the last week: ${thisWeek.map((item) => `${item.day} ${item.count}`).join(", ")}`}>
            {thisWeek.map((item, index) => <div key={item.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><span className="text-[10px] tabular-nums text-[var(--text-muted)]">{item.count || ""}</span><div className="flex h-[96px] w-full items-end overflow-hidden rounded-md bg-[var(--surface-chart)]"><div className={`w-full rounded-md transition-[height] duration-300 ${index === thisWeek.length - 1 ? "bg-[var(--brand-primary)]" : "bg-[var(--surface-chart-bar)]"}`} style={{ height: `${item.count ? Math.max(16, item.count / weekMax * 100) : 4}%` }} /></div><span className="text-[10px] font-medium text-[var(--text-faint)]">{item.day}</span></div>)}
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-[var(--line-soft)] pt-4 text-[12px]"><span className="text-[var(--text-muted)]">Total · past 7 days</span><span className="font-semibold tabular-nums">{thisWeek.reduce((total, day) => total + day.count, 0)} bookings</span></div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.85fr)]">
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--line-soft)] px-5 py-4 sm:px-6"><div><h2 className="section-title">Your services</h2><p className="section-caption">What clients can book with you</p></div><Link href="/settings#services" className="icon-button" aria-label="Manage services" title="Manage services"><ArrowRight size={17} aria-hidden="true" /></Link></div>
          {services.length ? <ul className="divide-y divide-[var(--line-soft)]">{services.map((service) => <li key={service.id} className="flex items-center gap-3 px-5 py-4 sm:px-6"><span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `color-mix(in srgb, ${service.color} 15%, transparent)`, color: service.color }}><Clock3 size={16} aria-hidden="true" /></span><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{service.title}</span><span className="mt-0.5 block text-[12px] text-[var(--text-muted)]">{service.durationMins} min{service.bufferMins ? ` · ${service.bufferMins} min buffer` : ""} · capacity {service.capacity}</span></span><span className="shrink-0 text-[13px] font-semibold tabular-nums">{currency(service.price, workspace?.currency ?? "EGP")}</span></li>)}</ul> : <div className="px-6 py-10 text-center text-[13px] text-[var(--text-muted)]">Your service list is empty.</div>}
        </section>

        <section className="panel p-5 sm:p-6">
          <div className="flex items-start justify-between"><div><h2 className="section-title">Make it yours</h2><p className="section-caption">A few details make this space work better.</p></div><span className="rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)]">{readyCount} of {setupItems.length}</span></div>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-chart)]"><div className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-300" style={{ width: `${readyCount / setupItems.length * 100}%` }} /></div>
          <ul className="mt-3 divide-y divide-[var(--line-soft)]">{setupItems.map((item) => <li key={item.label}><Link href={item.href} className="flex min-h-12 items-center gap-3 py-2 text-[13px] transition hover:text-[var(--brand-primary)]"><span className={`grid size-5 shrink-0 place-items-center rounded-full border ${item.done ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-ink)]" : "border-[var(--line)] text-transparent"}`}>{item.done && <Check size={12} strokeWidth={3} aria-hidden="true" />}</span><span className={item.done ? "text-[var(--text-muted)] line-through decoration-[var(--line)]" : "text-[var(--text-secondary)]"}>{item.label}</span><ArrowRight size={14} className="ml-auto text-[var(--text-faint)]" aria-hidden="true" /></Link></li>)}</ul>
        </section>
      </div>
    </div>
  );
}

function MetricCard({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof Users }) {
  return <article className="panel p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><span className="text-[13px] font-medium text-[var(--text-secondary)]">{label}</span><span className="grid size-9 place-items-center rounded-xl border border-[var(--line-soft)] bg-[var(--surface-2)] text-[var(--brand-primary)]"><Icon size={17} aria-hidden="true" /></span></div><div className="mt-4 flex items-end justify-between gap-2"><span className="min-w-0 truncate text-[clamp(1.45rem,3vw,1.9rem)] font-semibold leading-none tracking-[-.04em] tabular-nums">{value}</span><span className="text-right text-[11px] text-[var(--text-muted)]">{detail}</span></div></article>;
}
