"use client";

import { createContext, useContext, useEffect, useState, type ReactNode, type CSSProperties } from "react";
import { getLearningStats, localDate } from "@/lib/learning/engine";
import { readLearningState, subscribeLearning } from "@/lib/learning/repository";
import { LOCAL_CHANGED } from "@/lib/sync/local";
import styles from "./profile.module.css";
import { streakVisual } from "@/lib/streak-visual";

type Placement = "sidebar" | "banner";
type Identity = { status: "checking" | "unavailable"; epoch: number } |
  { status: "verified"; epoch: number; owner: string | null };

type StreakStats = { days: number | null; today: number | null; goal: number | null };
const emptyStats: StreakStats = { days: null, today: null, goal: null };
const StreakContext = createContext<StreakStats | null>(null);

export function ProfileStreakProvider({ identity, children }: { identity: Identity; children: ReactNode }) {
  const verified = identity.status === "verified";
  const owner = verified ? identity.owner : null;
  const epoch = identity.epoch;
  const [snapshot, setSnapshot] = useState<{ epoch: number; stats: StreakStats }>();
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
  return <StreakContext.Provider value={stats}>{children}</StreakContext.Provider>;
}

export function StreakBadge({ placement }: { placement: Placement }) {
  const { days, today, goal } = useContext(StreakContext)!;
  const { progress, tier, full } = streakVisual(days, today, goal);
  const fillStyle = { "--flame-empty": `${(1 - progress) * 100}%` } as CSSProperties;
  const count = days?.toLocaleString("es-CL");
  const label = days === 1 ? "día de racha" : "días de racha";
  const dailyLabel = today === null || goal === null ? "" : `, ${today} de ${goal} nodos hoy`;
  return <div className={styles.streakAnchor} data-streak-placement={placement}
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
