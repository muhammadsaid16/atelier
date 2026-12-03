"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type AppTheme = "light" | "dark" | "forest" | "sand";

interface WorkspaceStore {
  activeWorkspaceId: string | null;
  theme: AppTheme;
  setActiveWorkspace: (id: string | null, primaryColor?: string) => void;
  setTheme: (theme: AppTheme) => void;
}
const serverStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};
export const useWorkspaceStore = create<WorkspaceStore>()(persist((set) => ({
  activeWorkspaceId: null,
  theme: "light",
  setTheme: (theme) => {
    set({ theme });
    if (typeof document !== "undefined") document.documentElement.dataset.theme = theme;
  },
  setActiveWorkspace: (id, primaryColor) => {
    set({ activeWorkspaceId: id });
    if (typeof document !== "undefined" && primaryColor) {
      document.documentElement.style.setProperty("--brand-primary", primaryColor);
      document.documentElement.style.setProperty("--brand-primary-value", primaryColor);
    }
  },
}), { name: "custom-booking-os", storage: createJSONStorage(() => typeof window === "undefined" ? serverStorage : localStorage) }));
