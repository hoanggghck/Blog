"use client";
import { createContext, useContext, useState, ReactNode } from "react";

import type { SidebarContextType } from "@/types/sidebar";

import { DASHBOARD_SIDEBAR } from "@/const/enum";

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<DASHBOARD_SIDEBAR>(DASHBOARD_SIDEBAR.USER);

  return (
    <SidebarContext.Provider value={{ active, setActive }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useDashboard must be used inside DashboardProvider");
  }
  return ctx;
}
