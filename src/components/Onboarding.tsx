"use client";

import { useState } from "react";
import { Activity, ArrowRight, BriefcaseBusiness, Check, Dumbbell, LayoutDashboard, Sparkles } from "lucide-react";
import { verticalPresets, seedWorkspaceFromPreset } from "@/src/presets/verticals";
import type { VerticalPreset } from "@/src/db/schema";
import { useWorkspaceStore } from "@/src/store/useWorkspaceStore";
import { BrandMark } from "@/src/components/BrandMark";

const icons = { clinic: Activity, gym: Dumbbell, freelance: BriefcaseBusiness, salon: Sparkles, custom: LayoutDashboard };

export function Onboarding() {
  const [selected, setSelected] = useState<VerticalPreset>("clinic");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const setActive = useWorkspaceStore((store) => store.setActiveWorkspace);

  async function start() {
    setSaving(true);
    setError("");
    try {
      const workspace = await seedWorkspaceFromPreset(selected, name);
      setActive(workspace.id, workspace.primaryColor);
    } catch {
      setError("We couldn’t create the workspace. Check browser storage and try again.");
      setSaving(false);
    }
  }

  return (
    <main className="app-canvas relative min-h-dvh overflow-hidden px-4 py-6 text-[var(--text-primary)] sm:px-8 sm:py-10">
      <div className="pointer-events-none absolute -right-48 -top-52 size-[560px] rounded-full bg-[var(--brand-primary)]/[.07] blur-[120px]" />
      <div className="relative mx-auto max-w-[1120px]">
        <a href="#setup" className="mb-10 inline-flex items-center gap-3 rounded-xl sm:mb-16">
          <span className="grid size-10 place-items-center rounded-[14px] bg-[var(--brand-primary)] text-[var(--brand-ink)]"><BrandMark className="size-[25px]" /></span>
          <span className="text-[15px] font-bold tracking-[-.04em]">atelier<span className="text-[var(--brand-primary)]">.os</span></span>
          <span className="ml-1 hidden rounded-full border border-[var(--line)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-muted)] sm:inline">Private workspace setup</span>
        </a>

        <div id="setup" className="grid gap-10 lg:grid-cols-[.88fr_1.12fr] lg:gap-16">
          <section className="lg:sticky lg:top-12 lg:self-start">
            <div className="eyebrow mb-4 flex items-center gap-2"><span className="size-1.5 rounded-full bg-current" /> Start with your kind of work</div>
            <h1 className="max-w-[540px] text-[clamp(2.5rem,6vw,4.25rem)] font-semibold leading-[1.02] tracking-[-.065em]">A calmer way to run your <span className="text-[var(--brand-primary)]">business.</span></h1>
            <p className="mt-5 max-w-[430px] text-[15px] leading-7 text-[var(--text-secondary)]">Bookings, client details, and the little things that keep your day moving. Set it up once, then make it yours.</p>

            <div className="mt-9 grid max-w-[450px] grid-cols-3 gap-2.5">
              {[{ icon: "01", label: "Choose a base" }, { icon: "02", label: "Name your space" }, { icon: "03", label: "Start working" }].map((step, index) => <div key={step.icon} className="rounded-xl border border-[var(--line-soft)] bg-[var(--surface-1)]/65 p-3"><span className={`text-[11px] font-bold ${index === 0 ? "text-[var(--brand-primary)]" : "text-[var(--text-faint)]"}`}>{step.icon}</span><span className="mt-2 block text-[11px] font-medium leading-4 text-[var(--text-secondary)]">{step.label}</span></div>)}
            </div>
            <p className="mt-5 flex items-center gap-2 text-[12px] text-[var(--text-muted)]"><span className="size-1.5 rounded-full bg-[var(--success)]" />Your data stays in this browser. No account required.</p>
          </section>

          <section aria-labelledby="business-type" className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-1)]/90 p-4 shadow-[0_28px_90px_rgba(0,0,0,.24)] sm:p-6">
            <div className="mb-5 flex items-end justify-between gap-3 px-1 sm:mb-6"><div><h2 id="business-type" className="text-[17px] font-semibold tracking-[-.02em]">Choose your starting point</h2><p className="mt-1 text-[13px] text-[var(--text-muted)]">You can change every detail later.</p></div><span className="hidden rounded-full border border-[var(--line)] px-2.5 py-1 text-[10px] text-[var(--text-muted)] sm:inline">5 templates</span></div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {(Object.entries(verticalPresets) as [VerticalPreset, (typeof verticalPresets)[VerticalPreset]][]).map(([key, preset]) => {
                const Icon = icons[key];
                const selectedCard = selected === key;
                return <button key={key} type="button" onClick={() => setSelected(key)} aria-pressed={selectedCard} className={`group relative min-h-[124px] rounded-2xl border p-4 text-left transition duration-200 hover:-translate-y-0.5 ${selectedCard ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/[.075] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--brand-primary)_18%,transparent)]" : "border-[var(--line-soft)] bg-[var(--surface-1)] hover:border-[var(--line)] hover:bg-[var(--surface-2)]"}`}>
                  <span className="flex items-center justify-between"><span className={`grid size-9 place-items-center rounded-xl ${selectedCard ? "bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]" : "bg-[var(--surface-3)] text-[var(--text-secondary)] group-hover:text-[var(--brand-primary)]"}`}><Icon size={17} aria-hidden="true" /></span><span className={`grid size-5 place-items-center rounded-full border ${selectedCard ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-ink)]" : "border-[var(--line)] text-transparent"}`}><Check size={12} strokeWidth={3} aria-hidden="true" /></span></span>
                  <span className="mt-4 block text-[13px] font-semibold">{preset.label}</span><span className="mt-1 block max-w-[240px] text-[12px] leading-[1.45] text-[var(--text-muted)]">{preset.description}</span>
                </button>;
              })}
            </div>

            <div className="mt-5 border-t border-[var(--line-soft)] pt-5">
              <label htmlFor="business-name" className="field-label">What should we call your business?</label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row"><input id="business-name" className="field-control min-w-0 flex-1" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Northside Studio" autoComplete="organization" maxLength={80} /><button type="button" disabled={saving} onClick={() => void start()} className="btn btn-primary shrink-0 px-5">{saving ? "Creating workspace…" : "Create workspace"}<ArrowRight size={16} aria-hidden="true" /></button></div>
              {error && <p role="alert" className="mt-2 text-[12px] text-[var(--danger)]">{error}</p>}
              <p className="mt-3 text-[11px] leading-5 text-[var(--text-faint)]">A workspace can be renamed and customized at any time. Nothing leaves your device.</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
