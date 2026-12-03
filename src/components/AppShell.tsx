"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, ArrowUpRight, CalendarDays, ChevronDown, CircleHelp, Command, LayoutDashboard, Plus, Settings2, Sparkles, Users } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/src/db";
import { verticalPresets } from "@/src/presets/verticals";
import { useWorkspaceStore } from "@/src/store/useWorkspaceStore";
import { Onboarding } from "@/src/components/Onboarding";
import { BrandMark } from "@/src/components/BrandMark";

const nav = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Schedule", href: "/schedule", icon: CalendarDays },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Settings", href: "/settings", icon: Settings2 },
];
const subscribeHydration = () => () => undefined;
const getClientHydration = () => true;
const getServerHydration = () => false;

export function AppShell({ children }: { children: React.ReactNode }) {
  const workspaces = useLiveQuery(() => db.workspaces.toArray(), []);
  const pathname = usePathname();
  const activeId = useWorkspaceStore((store) => store.activeWorkspaceId);
  const setActive = useWorkspaceStore((store) => store.setActiveWorkspace);
  const ready = useSyncExternalStore(subscribeHydration, getClientHydration, getServerHydration);
  useEffect(() => {
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  const active = workspaces?.find((workspace) => workspace.id === activeId) ?? workspaces?.[0];
  useEffect(() => {
    if (!active) return;
    if (activeId !== active.id) setActive(active.id, active.primaryColor);
    document.documentElement.style.setProperty("--brand-primary", active.primaryColor);
    document.documentElement.style.setProperty("--brand-primary-value", active.primaryColor);
  }, [active, activeId, setActive]);

  if (!ready || !workspaces) return <div className="app-canvas min-h-screen" aria-label="Loading workspace" />;
  if (!workspaces.length) return <Onboarding />;

  const presetIcon = verticalPresets[active?.verticalPreset ?? "custom"].icon;
  const WorkspaceIcon = presetIcon === "Activity" ? Activity : presetIcon === "Dumbbell" ? Sparkles : Command;
  const current = nav.find((item) => item.href === pathname) ?? nav[0];

  return (
    <div className="app-canvas min-h-screen text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-[var(--line-soft)] bg-[var(--surface-header)]/95 px-4 py-5 backdrop-blur-xl lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-3 rounded-xl px-2 py-1 focus-visible:outline-offset-4">
          <span className="grid size-10 place-items-center rounded-[14px] bg-[var(--brand-primary)] text-[var(--brand-ink)] shadow-[0_8px_24px_color-mix(in_srgb,var(--brand-primary)_18%,transparent)]"><BrandMark className="size-[25px]" /></span>
          <span><span className="block text-[15px] font-bold tracking-[-.04em]">atelier<span className="text-[var(--brand-primary)]">.os</span></span><span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[.15em] text-[var(--text-faint)]">business workspace</span></span>
        </Link>

        <div className="mb-7 rounded-2xl border border-[var(--line)] bg-[linear-gradient(145deg,var(--surface-2),var(--surface-1))] p-3">
          <div className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[.13em] text-[var(--text-faint)]">Current workspace</div>
          <label className="flex min-w-0 items-center gap-3 rounded-xl p-1.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"><WorkspaceIcon size={18} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1"><span className="sr-only">Switch workspace</span><select aria-label="Switch workspace" value={active?.id ?? ""} onChange={(event) => { const workspace = workspaces.find((item) => item.id === event.target.value); if (workspace) setActive(workspace.id, workspace.primaryColor); }} className="w-full appearance-none truncate bg-transparent text-[13px] font-semibold text-[var(--text-primary)] outline-none focus-visible:rounded-sm">
              {workspaces.map((workspace) => <option key={workspace.id} value={workspace.id} className="bg-[var(--surface-1)]">{workspace.name}</option>)}
            </select><span className="mt-0.5 block truncate text-[11px] capitalize text-[var(--text-muted)]">{active?.verticalPreset} workspace</span></span>
            <ChevronDown size={15} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
          </label>
        </div>

        <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-[var(--text-faint)]">Workspace</div>
        <nav aria-label="Main navigation" className="space-y-1">
          {nav.slice(0, 3).map(({ label, href, icon: Icon }) => {
            const selected = pathname === href;
            return <Link key={href} href={href} aria-current={selected ? "page" : undefined} className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition ${selected ? "bg-[var(--brand-primary)]/[.1] text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"}`}>
              {selected && <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-[var(--brand-primary)]" />}
              <Icon size={17} className={selected ? "text-[var(--brand-primary)]" : "text-[var(--text-faint)] group-hover:text-[var(--text-secondary)]"} aria-hidden="true" />{label}
              {label === "Schedule" && <span className="ml-auto rounded-md border border-[var(--line)] px-1.5 py-0.5 text-[10px] text-[var(--text-faint)]">⌘2</span>}
            </Link>;
          })}
        </nav>

        <div className="mb-2 mt-8 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-[var(--text-faint)]">Manage</div>
        <Link href="/settings" aria-current={pathname === "/settings" ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition ${pathname === "/settings" ? "bg-[var(--brand-primary)]/[.1] text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"}`}><Settings2 size={17} aria-hidden="true" />Settings</Link>

        <div className="mt-auto rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-4">
          <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold"><span className="grid size-7 place-items-center rounded-lg bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"><Sparkles size={14} aria-hidden="true" /></span>Private by default</div>
          <p className="text-[12px] leading-[1.55] text-[var(--text-muted)]">Your records stay on this device. Export a backup whenever you need one.</p>
          <Link href="/settings#backup" className="mt-3 inline-flex min-h-9 items-center gap-1.5 text-[12px] font-semibold text-[var(--brand-primary)]">Backup data <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </div>

        <div className="mt-4 flex items-center gap-3 border-t border-[var(--line-soft)] px-2 pt-4">
          <span className="grid size-9 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface-3)] text-[11px] font-bold text-[var(--text-secondary)]">OS</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-[12px] font-semibold">Workspace owner</span><span className="block text-[11px] text-[var(--text-muted)]">On this device</span></span>
          <button className="icon-button !min-h-9 !min-w-9" aria-label="Local-first information" title="All records are stored on this device"><CircleHelp size={16} aria-hidden="true" /></button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-20 border-b border-[var(--line-soft)] bg-[var(--surface-header)]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="mx-auto flex h-[68px] max-w-[1480px] items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface-1)] text-[var(--brand-primary)] lg:hidden"><BrandMark className="size-5" /></div>
              <div className="min-w-0"><div className="hidden items-center gap-2 text-[11px] font-medium text-[var(--text-faint)] sm:flex"><span>{active?.name}</span><span aria-hidden="true">/</span><span className="text-[var(--text-secondary)]">{current.label}</span></div><h1 className="truncate text-[14px] font-semibold sm:hidden">{current.label}</h1><div className="hidden text-[14px] font-semibold sm:block">{current.label}</div></div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-1)] px-3 py-1.5 text-[11px] text-[var(--text-secondary)] md:inline-flex"><span className="size-1.5 rounded-full bg-[var(--success)]" />Saved on this device</span>
              <Link href="/schedule" className="btn btn-primary !min-h-10 !rounded-xl !px-3.5"><Plus size={16} aria-hidden="true" /><span className="hidden sm:inline">New booking</span><span className="sm:hidden">Book</span></Link>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1480px] px-4 pb-28 pt-7 outline-none sm:px-7 sm:pb-12 sm:pt-9 lg:px-9">
          {children}
        </main>
      </div>

      <nav aria-label="Mobile navigation" className="safe-bottom fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-[var(--line)] bg-[var(--surface-header)]/95 px-2 pt-2 backdrop-blur-xl lg:hidden">
        {nav.map(({ label, href, icon: Icon }) => {
          const selected = pathname === href;
          return <Link key={href} href={href} aria-current={selected ? "page" : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition ${selected ? "text-[var(--brand-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}><Icon size={19} aria-hidden="true" /><span>{label}</span></Link>;
        })}
      </nav>
    </div>
  );
}
