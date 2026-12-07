"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { getLearningStats, localDate } from "@/lib/learning/engine";
import { readLearningState, subscribeLearning } from "@/lib/learning/repository";
import { LOCAL_CHANGED } from "@/lib/sync/local";
import styles from "./profile.module.css";
import { streakVisual } from "@/lib/streak-visual";

type Placement = "sidebar" | "banner";
type Departure = { placement: Placement; bounds: DOMRect; at: number };
type Identity = { status: "checking" | "unavailable"; epoch: number } |
  { status: "verified"; epoch: number; owner: string | null };

type StreakStats = { days: number | null; today: number | null; goal: number | null };
const emptyStats: StreakStats = { days: null, today: null, goal: null };
const StreakContext = createContext<StreakStats & { register: (element: HTMLDivElement, placement: Placement) => () => void } | null>(null);

function visibleBounds(element: HTMLElement) {
  const bounds = element.getBoundingClientRect();
  return bounds.width && bounds.height && bounds.right > 0 && bounds.left < window.innerWidth &&
    bounds.bottom > 0 && bounds.top < window.innerHeight ? bounds : null;
}

function flyToBadge(element: HTMLDivElement, from: DOMRect, to: DOMRect, motionPreference: MediaQueryList) {
  const visual = element.firstElementChild as HTMLElement;
  const traveller = visual.cloneNode(true) as HTMLElement;
  traveller.dataset.streakTravel = "";
  traveller.setAttribute("aria-hidden", "true");
  Object.assign(traveller.style, {
    position: "fixed", left: to.left + "px", top: to.top + "px",
    width: to.width + "px", height: to.height + "px",
    zIndex: "95", pointerEvents: "none", transformOrigin: "top left",
  });
  document.body.appendChild(traveller);
  visual.style.opacity = "0";
  const x = from.left - to.left;
  const y = from.top - to.top;
  const scale = from.width / to.width;
  const animation = traveller.animate([
    { transform: `translate(${x}px, ${y}px) scale(${scale})` },
    { transform: `translate(${x * .37}px, ${y * .26 - 23}px) scale(${.72 + scale * .34})`, offset: .62 },
    { transform: "none" },
  ], { duration: 560, easing: "cubic-bezier(.22,.68,.25,1)", fill: "both" });
  const finish = () => {
    traveller.remove();
    visual.style.opacity = "";
    window.removeEventListener("resize", finish);
    window.removeEventListener("scroll", finish, true);
    motionPreference.removeEventListener("change", finish);
    animation.cancel();
  };
  animation.onfinish = finish;
  window.addEventListener("resize", finish, { once: true });
  window.addEventListener("scroll", finish, { once: true, capture: true });
  motionPreference.addEventListener("change", finish, { once: true });
  return finish;
}

export function ProfileStreakProvider({ identity, children }: { identity: Identity; children: ReactNode }) {
  const verified = identity.status === "verified";
  const owner = verified ? identity.owner : null;
  const epoch = identity.epoch;
  const [snapshot, setSnapshot] = useState<{ epoch: number; stats: StreakStats }>();
  const departure = useRef<Departure | null>(null);
  const flight = useRef<(() => void) | null>(null);
  const register = useRef((element: HTMLDivElement, placement: Placement) => {
    const desktopMotion = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const previous = departure.current;
    departure.current = null;
    flight.current?.();
    flight.current = null;
    if (desktopMotion.matches && previous && previous.placement !== placement && performance.now() - previous.at < 1400) {
      const visual = element.firstElementChild as HTMLElement;
      visual.style.opacity = "0";
      // Next.js can restore the document scroll position after mounting the route.
      // Measure the destination after that settles so the handoff lands on the banner.
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const arrival = visibleBounds(element);
          if (desktopMotion.matches && arrival) {
            flight.current = flyToBadge(element, previous.bounds, arrival, desktopMotion);
          } else {
            visual.style.opacity = "";
            flight.current = null;
          }
        });
      });
      flight.current = () => { cancelAnimationFrame(frame); visual.style.opacity = ""; };
    }
    return () => {
      flight.current?.();
      flight.current = null;
      const bounds = element.closest("[inert]") ? null : visibleBounds(element);
      departure.current = bounds && desktopMotion.matches ? { placement, bounds, at: performance.now() } : null;
    };
  }).current;

  useEffect(() => {
    if (!verified) return;
    let active = true;
    let request = 0;
    let calendarDay = localDate();
    const refresh = () => {
      calendarDay = localDate();
      const revision = ++request;
      const save = (stats: StreakStats) => {
        if (active && revision === request) setSnapshot({ epoch, stats });
      };
      void readLearningState(owner).then(state => {
        const stats = getLearningStats(state);
        save({ days: stats.streak, today: stats.today, goal: stats.goal });
      }, () => save(emptyStats));
    };
    const dayTimer = window.setInterval(() => { if (localDate() !== calendarDay) refresh(); }, 60_000);
    const unsubscribe = subscribeLearning(refresh);
    window.addEventListener(LOCAL_CHANGED, refresh);
    window.addEventListener("focus", refresh);
    refresh();
    return () => {
      active = false;
      unsubscribe();
      window.clearInterval(dayTimer);
      window.removeEventListener(LOCAL_CHANGED, refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [verified, owner, epoch]);

  const stats = verified && snapshot?.epoch === epoch ? snapshot.stats : emptyStats;
  return <StreakContext.Provider value={{ ...stats, register }}>{children}</StreakContext.Provider>;
}

export function StreakBadge({ placement }: { placement: Placement }) {
  const { days, today, goal, register } = useContext(StreakContext)!;
  const { progress, tier, full } = streakVisual(days, today, goal);
  const fillStyle = { "--flame-empty": `${(1 - progress) * 100}%` } as CSSProperties;
  const anchor = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (anchor.current) return register(anchor.current, placement); }, [register, placement]);
  const count = days?.toLocaleString("es-CL");
  const label = days === 1 ? "día de racha" : "días de racha";
  const dailyLabel = today === null || goal === null ? "" : `, ${today} de ${goal} nodos hoy`;
  return <div ref={anchor} className={styles.streakAnchor} data-streak-placement={placement}
    role="img" aria-label={days === null ? "Racha no disponible" : `${count} ${label}${dailyLabel}`}>
    <div className={styles.streakVisual} data-placement={placement} data-tier={tier} data-lit={progress > 0} data-full={full} aria-hidden="true">
      <div className={styles.streak}>
        <div className={styles.streakArtwork}>
          <div className={styles.streakShadow} />
          <div className={styles.streakGlow} />
          <div className={styles.streakDepth}>
            <div className={styles.streakFlame}>
              <span className={styles.flameEmptySide} />
              <span className={styles.flameEmpty} />
              <span className={styles.flameFill} style={fillStyle}>
                <span className={styles.flameSide} />
                <span className={styles.flameFace} />
                <span className={styles.flameCore} />
                <span className={styles.flameGlint} />
              </span>
              <span className={styles.streakCount} data-compact={Boolean(count && count.length >= 4)}>{count ?? "—"}</span>
            </div>
          </div>
          <span className={styles.ash} /><span className={styles.ash} /><span className={styles.ash} />
          <span className={styles.ember} />
          <span className={styles.ember} />
          <span className={styles.ember} />
        </div>
        <span className={styles.streakCaption}>{label}</span>
      </div>
    </div>
  </div>;
}

export function StreakDailyProgress() {
  const { today, goal } = useContext(StreakContext)!;
  if (today === null || goal === null) return null;
  return <span className={styles.dailyProgress}>{Math.min(today, goal)}/{goal} nodos hoy</span>;
}
