"use client";
import { createContext, useContext, type ReactNode } from "react";
const DevContext = createContext({ active: false, available: false, local: false });
export function DevModeProvider({ active, available, local = false, children }: { active: boolean; available: boolean; local?: boolean; children: ReactNode }) {
  return <DevContext.Provider value={{ active, available, local }}>{children}</DevContext.Provider>;
}
export function useDevMode() { return useContext(DevContext); }
