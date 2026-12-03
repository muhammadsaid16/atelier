"use client";

import { useState } from "react";
import { toast } from "@ui-sdk/react/toast";
import { Activity, ArrowRight, BriefcaseBusiness, CalendarDays, Check, Clock3, Dumbbell, LayoutDashboard, LockKeyhole, Sparkles, UsersRound } from "lucide-react";
import { verticalPresets, seedWorkspaceFromPreset } from "@/src/presets/verticals";
import type { VerticalPreset } from "@/src/db/schema";
import { useWorkspaceStore } from "@/src/store/useWorkspaceStore";
import { BrandMark } from "@/src/components/BrandMark";

const icons = { clinic: Activity, gym: Dumbbell, freelance: BriefcaseBusiness, salon: Sparkles, custom: LayoutDashboard };

export function Onboarding() {
  const [selected, setSelected] = useState<VerticalPreset>("clinic");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const setActive = useWorkspaceStore((store) => store.setActiveWorkspace);

  async function start() {
    setSaving(true);
    try {
      const workspace = await seedWorkspaceFromPreset(selected, name);
      setActive(workspace.id, workspace.primaryColor);
      toast.success("Workspace created", { description: "Your business space is ready." });
    } catch {
      toast.error("Workspace could not be created", { description: "Check browser storage and try again." });
      setSaving(false);
    }
  }

  return (
    <main className="app-canvas relative min-h-dvh overflow-hidden px-4 py-5 text-[var(--text-primary)] sm:px-8 sm:py-8 lg:py-10">
      <div className="pointer-events-none absolute -right-48 -top-52 size-[560px] rounded-full bg-[var(--brand-primary)]/[.07] blur-[120px]" />
      <div className="relative mx-auto max-w-[1200px]">
        <header className="flex items-center justify-between gap-4 border-b border-[var(--line-soft)] pb-5 sm:pb-6">
          <a href="#setup" aria-label="atelier.os setup" className="inline-flex items-center gap-3 rounded-xl">
            <span className="grid size-10 place-items-center rounded-[14px] bg-[var(--brand-primary)] text-[var(--brand-ink)]"><BrandMark className="size-[25px]" /></span>
            <span className="text-[15px] font-bold tracking-[-.04em]">atelier<span className="text-[var(--brand-primary)]">.os</span></span>
          </a>
          <div className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-1)]/70 px-3 text-[11px] font-medium text-[var(--text-muted)]"><LockKeyhole size={13} className="text-[var(--brand-primary)]" aria-hidden="true" /><span>Private workspace setup</span></div>
        </header>

        <div id="setup" className="grid items-start gap-8 pt-8 sm:pt-10 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] lg:gap-14 lg:pt-12 xl:gap-20">
          <section className="lg:pt-5">
            <div className="eyebrow mb-4 flex items-center gap-2"><span className="size-1.5 rounded-full bg-current" /> A better rhythm for your work</div>
            <h1 className="max-w-[520px] text-[clamp(2.65rem,5.5vw,4.65rem)] font-semibold leading-[.99] tracking-[-.067em]">Make room for the work that <span className="text-[var(--brand-primary)]">matters.</span></h1>
            <p className="mt-5 max-w-[440px] text-[15px] leading-7 text-[var(--text-secondary)]">Keep bookings, client details, and your day in one clear place. Start with a setup that fits the way you work.</p>

            <div className="mt-7 grid max-w-[480px] gap-2 sm:grid-cols-3 lg:mt-9">
              {[
                { icon: CalendarDays, title: "Bookings", detail: "A calmer schedule" },
                { icon: UsersRound, title: "Clients", detail: "Every detail close" },
                { icon: Clock3, title: "Your time", detail: "Work on your terms" },
              ].map(({ icon: Icon, title, detail }) => <div key={title} className="flex items-center gap-3 rounded-xl border border-[var(--line-soft)] bg-[var(--surface-1)]/65 p-3 sm:block sm:p-3.5"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--surface-3)] text-[var(--brand-primary)]"><Icon size={16} aria-hidden="true" /></span><span className="min-w-0"><span className="block text-[12px] font-semibold">{title}</span><span className="mt-0.5 block text-[11px] text-[var(--text-muted)]">{detail}</span></span></div>)}
            </div>

            <div aria-hidden="true" className="panel-raised mt-7 hidden max-w-[480px] overflow-hidden p-5 shadow-[0_14px_40px_rgba(25,50,35,.07)] lg:block">
              <div className="flex items-center justify-between gap-3"><div><p className="eyebrow !text-[10px] !tracking-[.12em]">A workspace preview</p><h2 className="mt-1 text-[15px] font-semibold tracking-[-.02em]">Your day, at a glance</h2></div><span className="rounded-full border border-[var(--line-soft)] bg-[var(--surface-1)] px-2.5 py-1 text-[10px] text-[var(--text-muted)]">EXAMPLE</span></div>
              <div className="mt-5 space-y-2.5">
                {[{ time: "09:00", title: "Consultation", meta: "Client appointment", tone: "bg-[var(--brand-primary)]" }, { time: "11:30", title: "Project review", meta: "45 minutes", tone: "bg-sky-400/80" }, { time: "14:00", title: "Focus time", meta: "A little breathing room", tone: "bg-[var(--success)]/70" }].map((item) => <div key={item.time} className="grid grid-cols-[44px_1fr] items-center gap-3"><span className="text-[10px] font-medium tabular-nums text-[var(--text-faint)]">{item.time}</span><div className="flex min-h-[50px] items-center gap-3 rounded-xl border border-[var(--line-soft)] bg-[var(--surface-1)] px-3"><span className={`h-7 w-1 shrink-0 rounded-full ${item.tone}`} /><span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold">{item.title}</span><span className="block text-[10px] text-[var(--text-muted)]">{item.meta}</span></span><ArrowRight size={14} className="text-[var(--text-faint)]" /></div></div>)}
              </div>
            </div>

            <p className="mt-5 flex items-center gap-2 text-[12px] text-[var(--text-muted)]"><span className="grid size-5 place-items-center rounded-full bg-[var(--success)]/10 text-[var(--success)]"><Check size={12} strokeWidth={2.5} aria-hidden="true" /></span>Your data stays on this device. No account required.</p>
          </section>

          <section aria-labelledby="business-type" className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-1)] p-4 shadow-[0_24px_70px_rgba(25,50,35,.10)] sm:p-6 lg:p-7">
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-[var(--line-soft)] pb-5 sm:mb-7 sm:pb-6"><div><div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[var(--surface-3)] px-2.5 py-1 text-[10px] font-semibold tracking-[.06em] text-[var(--text-muted)]"><span className="size-1.5 rounded-full bg-[var(--brand-primary)]" /> YOUR FIRST STEP</div><h2 id="business-type" className="text-[20px] font-semibold tracking-[-.035em] sm:text-[22px]">What kind of work do you do?</h2><p className="mt-1.5 text-[13px] text-[var(--text-muted)]">Pick a starting point. Make it yours as you go.</p></div><span className="mt-1 hidden rounded-full border border-[var(--line)] px-2.5 py-1 text-[10px] text-[var(--text-muted)] sm:inline">5 options</span></div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(Object.entries(verticalPresets) as [VerticalPreset, (typeof verticalPresets)[VerticalPreset]][]).map(([key, preset]) => {
                const Icon = icons[key];
                const selectedCard = selected === key;
                const cardClass = `group relative rounded-2xl border p-4 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-1)] ${selectedCard ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/[.075] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--brand-primary)_18%,transparent)]" : "border-[var(--line-soft)] bg-[var(--surface-1)] hover:border-[var(--line)] hover:bg-[var(--surface-2)]"}`;
                const iconClass = `grid size-10 shrink-0 place-items-center rounded-xl ${selectedCard ? "bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]" : "bg-[var(--surface-3)] text-[var(--text-secondary)] group-hover:text-[var(--brand-primary)]"}`;
                const checkClass = `grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${selectedCard ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-ink)]" : "border-[var(--line)] text-transparent"}`;

                if (key === "custom") {
                  return <button key={key} type="button" onClick={() => setSelected(key)} aria-pressed={selectedCard} className={`${cardClass} flex min-h-[84px] items-center gap-3 sm:col-span-2 sm:gap-4`}>
                    <span className={iconClass}><Icon size={17} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-[13px] font-semibold">{preset.label}</span><span className="mt-1 block text-[12px] leading-[1.45] text-[var(--text-muted)]">{preset.description}</span></span>
                    <span className={checkClass}><Check size={12} strokeWidth={3} aria-hidden="true" /></span>
                  </button>;
                }

                return <button key={key} type="button" onClick={() => setSelected(key)} aria-pressed={selectedCard} className={`${cardClass} min-h-[142px]`}>
                  <span className="flex items-center justify-between"><span className={iconClass}><Icon size={17} aria-hidden="true" /></span><span className={checkClass}><Check size={12} strokeWidth={3} aria-hidden="true" /></span></span>
                  <span className="mt-4 block text-[13px] font-semibold">{preset.label}</span><span className="mt-1 block max-w-[240px] text-[12px] leading-[1.5] text-[var(--text-muted)]">{preset.description}</span>
                </button>;
              })}
            </div>

            <div className="mt-6 border-t border-[var(--line-soft)] pt-5 sm:mt-7 sm:pt-6">
              <label htmlFor="business-name" className="field-label">Name your workspace</label>
              <p className="mt-1 text-[12px] text-[var(--text-muted)]">You can always change this later.</p>
              <form onSubmit={(event) => { event.preventDefault(); void start(); }} className="mt-3 flex flex-col gap-2.5 sm:flex-row"><input id="business-name" className="field-control min-w-0 flex-1" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Northside Studio" autoComplete="organization" maxLength={80} /><button type="submit" disabled={saving} className="btn btn-primary min-h-[48px] shrink-0 px-5">{saving ? "Creating workspace…" : "Create my workspace"}<ArrowRight size={16} aria-hidden="true" /></button></form>
              <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-[var(--text-faint)]"><LockKeyhole size={13} className="mt-0.5 shrink-0 text-[var(--success)]" aria-hidden="true" /><span>Your information stays in this browser. No account or cloud sync required.</span></p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
