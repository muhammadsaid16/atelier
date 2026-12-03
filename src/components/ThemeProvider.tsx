"use client";

import { useEffect } from "react";
import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, X } from "lucide-react";
import { Toast, ToastClose, ToastDescription, ToastRegion, ToastTitle } from "@ui-sdk/react/toast";
import { useWorkspaceStore } from "@/src/store/useWorkspaceStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useWorkspaceStore((store) => store.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return <>
    {children}
    <ToastRegion side="bottom" align="end" aria-label="Notifications" className="fixed bottom-4 right-4 z-[100] flex max-h-[calc(100dvh-2rem)] w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 outline-none sm:bottom-6 sm:right-6">
      {() => <Toast className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-1)] p-4 text-[var(--text-primary)] shadow-[0_18px_60px_rgba(0,0,0,.18)] data-[type=success]:border-[var(--success)]/40 data-[type=error]:border-[var(--danger)]/40 data-ending-style:translate-y-2 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0 transition duration-200">
        <span className="mt-0.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true">
          <CircleCheck data-toast-icon="success" size={18} />
          <Info data-toast-icon="info" size={18} />
          <TriangleAlert data-toast-icon="warning" size={18} />
          <CircleAlert data-toast-icon="error" size={18} />
          <LoaderCircle data-toast-icon="loading" size={18} className="animate-spin" />
        </span>
        <span className="min-w-0 flex-1"><ToastTitle className="text-[13px] font-semibold leading-5" /><ToastDescription className="mt-1 text-[12px] leading-5 text-[var(--text-muted)]" /></span>
        <ToastClose aria-label="Dismiss notification" className="icon-button !min-h-8 !min-w-8 shrink-0 -mr-1 -mt-1"><X size={15} aria-hidden="true" /></ToastClose>
      </Toast>}
    </ToastRegion>
  </>;
}
