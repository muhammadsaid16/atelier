"use client";

import { useEffect } from "react";
import { useWorkspaceStore } from "@/src/store/useWorkspaceStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useWorkspaceStore((store) => store.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return children;
}
