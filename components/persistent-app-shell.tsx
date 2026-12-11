"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { usePathname, useRouter } from "next/navigation";
import { sileo, Toaster } from "sileo";
import { DashboardTopNav, Sidebar } from "@/components/app-navigation";
import { useTheme } from "@/components/theme-provider";
import { scopedStorageKey } from "@/lib/sync/local";
import { useSyncIdentity } from "./use-sync-identity";
import { ProfileStreakProvider } from "./profile-streak";
import { EarlyAccessRibbon } from "./early-access-ribbon";

type AppNavigationContextValue = {
  dark: boolean;
  setDark: (next: boolean) => void;
  monthlyGoal: number;
  updateMonthlyGoal: (goal: number) => void;
  registerTour: (callback: () => void) => () => void;
  setImmersiveView: (immersive: boolean, sidebarOpen: boolean) => void;
  registerImmersiveToggle: (callback: () => void) => () => void;
};

const AppNavigationContext = createContext<AppNavigationContextValue | null>(null);

export function usePersistentAppShell() {
  const context = useContext(AppNavigationContext);
  if (!context) throw new Error("PAESSED navigation must be inside /app layout");
  return context;
}

/**
 * This layout is retained by Next.js during navigation inside /app.
 * Keeping the sidebar and top bar mounted prevents route changes from
 * resetting their geometry, animations, and collapse state.
 */
export function PersistentAppShell({ children }: { children: ReactNode }) {
  const identity = useSyncIdentity();
  const router = useRouter();
  const pathname = usePathname();
  const { dark, setDark: setThemeDark } = useTheme();
  const [monthlyGoal, setMonthlyGoal] = useState(780);
  const [immersiveView, setImmersiveState] = useState({ immersive: false, sidebarOpen: false });
  const tourCallback = useRef<(() => void) | null>(null);
  const immersiveToggle = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (identity.status !== "verified") return;
    const storedGoal = Number(localStorage.getItem(scopedStorageKey("paessed-monthly-goal")));
    setMonthlyGoal(Number.isInteger(storedGoal) && storedGoal >= 100 && storedGoal <= 1000 ? storedGoal : 780);
  }, [identity.status, identity.epoch]);

  const updateMonthlyGoal = useCallback((goal: number) => {
    if (!Number.isInteger(goal) || goal < 100 || goal > 1000) return;
    localStorage.setItem(scopedStorageKey("paessed-monthly-goal"), String(goal));
    setMonthlyGoal(goal);
  }, []);

  const setDark = useCallback((next: boolean) => {
    sileo.clear();
    setThemeDark(next);
  }, [setThemeDark]);

  const tourRequested = useRef(false);
  const registerTour = useCallback((callback: () => void) => {
    tourCallback.current = callback;
    if (tourRequested.current) {
      tourRequested.current = false;
      callback();
    }
    return () => {
      if (tourCallback.current === callback) tourCallback.current = null;
    };
  }, []);

  const setImmersiveView = useCallback((immersive: boolean, sidebarOpen: boolean) => {
    setImmersiveState((previous) =>
      previous.immersive === immersive && previous.sidebarOpen === sidebarOpen
        ? previous
        : { immersive, sidebarOpen }
    );
  }, []);

  const registerImmersiveToggle = useCallback((callback: () => void) => {
    immersiveToggle.current = callback;
    return () => {
      if (immersiveToggle.current === callback) immersiveToggle.current = null;
    };
  }, []);

  const openTour = () => {
    if (pathname === "/app/inicio" && tourCallback.current) {
      tourCallback.current();
    } else {
      tourRequested.current = true;
      router.push("/app/inicio");
    }
  };

  // Taking an essay uses the same collapsible immersive navigation as Playground.
  // The result page is fully standalone; no sidebar or mobile bar there.
  const examSession = pathname === "/app/ensayos/nuevo";
  const importedExamSession = pathname.startsWith("/app/ensayos/importado/");
  const standaloneResult = pathname === "/app/ensayos/resultado";
  const immersiveNav = examSession || importedExamSession || immersiveView.immersive;
  const visuallyCollapsed = standaloneResult || !immersiveNav || !immersiveView.sidebarOpen;
  const context: AppNavigationContextValue = {
    dark, setDark, monthlyGoal, updateMonthlyGoal, registerTour, setImmersiveView, registerImmersiveToggle,
  };

  return (
    <AppNavigationContext.Provider value={context}>
      <ProfileStreakProvider identity={identity} mobileCelebration={pathname !== "/app/perfil"} desktopCelebration={visuallyCollapsed && pathname !== "/app/perfil"}>
      <div className="paessed-app-canvas editorial-app min-h-screen" data-editorial-immersive={immersiveNav || standaloneResult ? "true" : "false"} style={{ "--sidebar-width": visuallyCollapsed ? "0px" : "264px" } as CSSProperties}>
        <Toaster
          position="top-right"
          options={{
            fill: dark ? "#111827" : "#ffffff",
            roundness: 16,
            autopilot: { expand: 0, collapse: 2400 },
            styles: {
              title: dark ? "text-slate-50! font-bold!" : "text-slate-900! font-bold!",
              description: dark ? "text-slate-300!" : "text-slate-500!",
              badge: "paessed-toast-badge",
              button: dark ? "bg-slate-800! text-slate-100! hover:bg-slate-700!" : "bg-slate-100! text-slate-900! hover:bg-slate-200!",
            },
          }}
        />
        {!standaloneResult && immersiveNav && <Sidebar tourFocus={false} dark={dark} collapsed={visuallyCollapsed}
          goal={identity.status === "verified" ? monthlyGoal : 780}
          progressEpoch={identity.status === "verified" ? identity.epoch : null} />}
        
        {pathname === "/app/inicio" && <EarlyAccessRibbon dashboard />}
        {!standaloneResult && !immersiveNav && (
          <DashboardTopNav dark={dark} setDark={setDark} onTour={openTour} sidebarCollapsed={true} />
        )}
        {children}
        
      </div>
      </ProfileStreakProvider>
    </AppNavigationContext.Provider>
  );
}
