"use client";

import { useEffect, useState } from "react";
import { LearningError } from "./learning/question-card";
import { Dashboard } from "./dashboard";
import { useLearning } from "./learning/use-learning";
import { hasCompletedInitialDiagnostic } from "@/lib/learning/engine";
import { useAccount } from "./use-account";
import { readDiagnosticState, subscribeDiagnostic } from "@/lib/learning/repository";
import { guestDiagnosticHandoff } from "@/lib/sync/client";
import { getSyncOwner, LOCAL_CHANGED } from "@/lib/sync/local";
import type { LearningState } from "@/lib/learning/types";
import { listExamSessions, type SavedDefaultExamSession } from "@/lib/learning/exam-repository";

type Draft = NonNullable<LearningState["diagnostic"]>;

export function DashboardHome() {
  const learning = useLearning();
  const { account } = useAccount();
  const owner = getSyncOwner();
  const [pending, setPending] = useState<{ owner: string | null; draft: Draft | null; guest: boolean }>();
  const [exams, setExams] = useState<Record<string, SavedDefaultExamSession>>();
  useEffect(() => {
    let active = true, version = 0;
    const refresh = async () => {
      const current = ++version;
      try {
        const own = (await readDiagnosticState(owner)).diagnostic;
        const guest = !own && owner ? (await readDiagnosticState()).diagnostic : null;
        const association = guest ? await guestDiagnosticHandoff(guest.id) : undefined;
        const available = !!guest && (!association || association.owner === owner && !association.confirmed);
        if (active && current === version) setPending({ owner, draft: own ?? (available ? guest : null), guest: available });
      } catch {
        if (active && current === version) setPending({ owner, draft: null, guest: false });
      }
    };
    void refresh();
    const stop = subscribeDiagnostic(() => void refresh(), owner);
    const stopGuest = owner ? subscribeDiagnostic(() => void refresh()) : undefined;
    return () => { active = false; stop(); stopGuest?.(); };
  }, [owner]);
  useEffect(() => {
    let active = true, version = 0;
    const refresh = () => {
      const current = ++version;
      void listExamSessions().then(value => {
        if (active && current === version) setExams(value);
      }).catch(() => { if (active && current === version) setExams(previous => previous ?? {}); });
    };
    refresh();
    window.addEventListener(LOCAL_CHANGED, refresh);
    return () => { active = false; window.removeEventListener(LOCAL_CHANGED, refresh); };
  }, [owner]);
  // The session and prepared local storage must agree before showing private data.
  const accountMatches = account !== null && (account.user === null ? owner === null : account.user?.id === owner);
  const state = accountMatches ? learning.state : null;
  const complete = !!state && hasCompletedInitialDiagnostic(state);
  const draft = pending?.owner === owner ? pending.draft : null;
  const answered = Object.keys(draft?.answers ?? {}).length;
  const pendingSave = !!draft?.completedAt && !!owner;
  const diagnostic = pending?.owner === owner && state && !learning.error && (!complete || pendingSave) ? {
    answered, pendingSave, href: pendingSave ? "/bienvenida" : pending.guest ? "/diagnostico?invitado=1" : "/diagnostico",
  } : undefined;
  return <Dashboard diagnostic={diagnostic}
    state={state} profile={accountMatches ? learning.profile : null} neutral={!accountMatches}
    learningLoading={learning.loading || !accountMatches || pending?.owner !== owner} learningError={accountMatches ? learning.error : ""}
    examSessions={accountMatches ? exams : undefined}
    notice={accountMatches && learning.error && <LearningError message={learning.error} retry={() => void learning.refresh()} />} />;
}
