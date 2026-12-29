"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Button } from "glisse";
import { lockPageScroll } from "@/lib/scroll-lock";
import { PHONE_LAYOUT } from "../learning/workspace/phone-layout";
import { ArrowRight, Maximize2 } from "lucide-react";
import { useDiagnosticLearning } from "../learning/diagnostic";
import { LearningQuestionWorkspace } from "../learning/learning-question-workspace";
import { LearningError, LearningLoading } from "../learning/question-card";
import { PendingLabel } from "../loading-state";
import { useSyncIdentity } from "../use-sync-identity";
import { initializeSyncIdentity, watchSyncIdentity } from "@/lib/sync/client";
import { reduceLearning } from "@/lib/learning/engine";
import paper from "../learning/workspace/mobile-question.module.css";
import s from "./viewer-story.module.css";

/** El cierre de la portada es el diagnóstico real: mismas preguntas y mismo guardado que /diagnostico. */
export default function ViewerStory({ onCover }: { onCover: (covering: boolean) => void }) {
  const identity = useSyncIdentity();
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    let mounted = true;
    const stop = watchSyncIdentity();
    void initializeSyncIdentity().then(() => { if (mounted) setChecked(true); });
    return () => { mounted = false; stop(); };
  }, []);
  const ready = checked && identity.status === "verified";
  return <section className={s.finale} aria-labelledby="finale-title">
    <motion.header initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ type: "spring", bounce: 0, duration: .7 }}>
      <h2 id="finale-title">¿Respondemos las <em>16 preguntas?</em></h2>
      <p>Responde una pregunta por subeje, sin límite de tiempo. Cada respuesta que confirmes queda guardada.</p>
    </motion.header>
    {ready ? <Session key={`${identity.epoch}`} owner={identity.owner} onCover={onCover} />
      : <Frame onCover={onCover}><div className={s.state}>{identity.status === "unavailable"
        ? <LearningError message="No se pudo comprobar tu sesión." retry={() => void initializeSyncIdentity()} />
        : <LearningLoading label="Preparando tu diagnóstico…" />}</div></Frame>}
  </section>;
}

function Session({ owner, onCover }: { owner: string | null; onCover: (covering: boolean) => void }) {
  const learning = useDiagnosticLearning(owner, false, false);
  const router = useRouter();
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const inFlight = useRef(false);
  const { state, catalog } = learning;
  // Quien solo mira no crea ningún borrador: se calcula el mismo diagnóstico sin guardarlo.
  const preview = useMemo(() => {
    if (!state || state.diagnostic || !catalog.length) return null;
    try { return reduceLearning(state, { type: "start-diagnostic" }, catalog).diagnostic; }
    catch { return null; }
  }, [state, catalog]);
  const diagnostic = state?.diagnostic ?? preview;
  const answered = Object.keys(diagnostic?.answers ?? {}).length;
  const questionId = diagnostic?.questionIds.find(id => !diagnostic.answers[id]);
  const meta = catalog.find(question => question.id === questionId);
  const finished = !!diagnostic?.completedAt || !!state?.initialDiagnostic;

  const run = async (work: () => Promise<unknown>) => {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true);
    try { await work(); }
    finally { inFlight.current = false; setBusy(false); }
  };
  const confirm = () => run(async () => {
    if (!meta || !selected || !ready) return;
    if (!state?.diagnostic && !await learning.dispatch({ type: "start-diagnostic" })) return;
    if (await learning.dispatch({ type: "answer-diagnostic", questionId: meta.id, answer: selected })) { setSelected(""); setReady(false); }
  });
  const finish = () => run(async () => {
    if (await learning.dispatch({ type: "complete-diagnostic" })) router.push(owner ? "/diagnostico" : "/diagnostico/resultado");
  });

  // Abre la página del diagnóstico en la misma pregunta: lo confirmado ya está guardado.
  const expand = () => run(async () => {
    if (finished) { router.push(owner ? "/diagnostico" : "/diagnostico/resultado"); return; }
    if (!state?.diagnostic && !await learning.dispatch({ type: "start-diagnostic" })) return;
    router.push("/diagnostico");
  });

  return <Frame onCover={onCover} onOpen={meta && !finished ? () => void expand() : undefined}>{close => {
    if (learning.loading) return <div className={s.state}><LearningLoading label="Preparando tu diagnóstico…" /></div>;
    if (finished) return <div className={s.state}>
      <h3>Tu diagnóstico ya está listo</h3>
      <Link href={owner ? "/diagnostico" : "/diagnostico/resultado"} className="tactile-primary">Ver resultados <ArrowRight size={17}/></Link>
    </div>;
    if (diagnostic && answered === diagnostic.questionIds.length) return <div className={s.state}>
      <h3>Respondiste las 16</h3>
      <button type="button" className="tactile-primary" disabled={busy} onClick={() => void finish()}>Ver resultados <ArrowRight size={17}/></button>
    </div>;
    if (!diagnostic || !meta) return <div className={s.state}><LearningError message={learning.error || "No se pudo preparar la pregunta."} retry={() => void learning.refresh()} /></div>;
    return <LearningQuestionWorkspace embedded key={meta.id} meta={meta} context="diagnostic" scratchpadKey={`${diagnostic.id}:${meta.id}`}
      selected={selected} onSelect={setSelected} locked={busy} revealSolution={false} onReady={setReady}
      number={meta.number} total={diagnostic.questionIds.length} progress={answered} progressMax={diagnostic.questionIds.length}
      subtitle={`${answered + 1} de ${diagnostic.questionIds.length} · Sin tiempo límite`} onClose={close} busy={busy}
      steps={diagnostic.questionIds.map((id, i) => ({ number: i + 1, answered: !!diagnostic.answers[id], current: id === meta.id }))}
      showAiHelp={false} onAiHelp={() => {}} notices={learning.error ? <LearningError message={learning.error} /> : undefined}
      footer={drawing => <div className={paper.sessionActions}>
        <button type="button" className="tactile-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold disabled:opacity-40" disabled={!selected || busy || !ready || drawing} onClick={() => void confirm()}>
          <PendingLabel pending={busy} label="Guardando…">Continuar<ArrowRight size={17}/></PendingLabel>
        </button>
      </div>} />;
  }}</Frame>;
}

/** La ventana que se asoma, crece y cabe entera en la pantalla. */
function Frame({ onOpen, onCover, children }: { onCover: (covering: boolean) => void; onOpen?: () => void; children: ReactNode | ((close: () => void) => ReactNode) }) {
  const stage = useRef<HTMLDivElement>(null);
  const shell = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (expanded) return lockPageScroll();
  }, [expanded]);

  // La misma hoja pasa al primer plano. No se pierde la selección ni la tinta.
  const enlarge = () => {
    const dialog = shell.current;
    if (!dialog || !matchMedia(PHONE_LAYOUT).matches) return onOpen?.();
    dialog.close();
    dialog.showModal();
    setExpanded(true);
  };
  const minimize = () => {
    const dialog = shell.current;
    if (!dialog) return;
    dialog.close();
    dialog.open = true;
    setExpanded(false);
  };
  useEffect(() => {
    if (expanded && !onOpen) minimize();
  }, [expanded, onOpen]);
  const reduced = useReducedMotion();
  const [hint, setHint] = useState(false);
  const hinted = useRef(false);

  // Cuando la hoja llega al centro, el resto se oscurece y la cabecera se retira.
  const covering = useInView(shell, { amount: .5 });
  useEffect(() => { onCover(covering); return () => onCover(false); }, [covering, onCover]);

  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 300, damping: 40, restDelta: .0005 });
  const scale = useTransform(p, [0, 1], [.8, 1]);
  const y = useTransform(p, [0, 1], [110, 0]);
  const rotateX = useTransform(p, [0, 1], [24, 0]);

  const close = () => expanded ? minimize() : window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });

  // Tras 10 segundos mirando el visor, el botón de pantalla completa parpadea. Una sola vez.
  useEffect(() => {
    if (!covering || hinted.current || matchMedia(PHONE_LAYOUT).matches) return;
    const timer = window.setTimeout(() => { hinted.current = true; setHint(true); }, 10000);
    return () => window.clearTimeout(timer);
  }, [covering]);

  // Una pregunta larga se achica un poco para que entre completa en la ventana.
  useEffect(() => {
    const root = shell.current;
    if (!root) return;
    let frame = 0;
    const offset = (element: HTMLElement | null): number => element ? element.offsetTop + offset(element.offsetParent as HTMLElement | null) : 0;
    const fit = () => {
      const scroll = root.querySelector<HTMLElement>('[data-testid="learning-question-scroll"]');
      const ink = scroll?.querySelector<HTMLElement>('[data-testid="learning-ink-scroll"]');
      const content = ink?.querySelector<HTMLElement>('[data-testid="learning-ink-sheet"] > div');
      const paper = ink?.parentElement;
      if (!scroll || !ink || !content || !paper) return;
      paper.style.zoom = "";
      if (matchMedia(PHONE_LAYOUT).matches) {
        for (const el of [scroll, ink]) {
          el.style.overflowY = "auto";
          el.style.overscrollBehaviorY = root.matches(":modal") ? "contain" : "auto";
        }
        return;
      }
      const room = scroll.clientHeight - (offset(paper) - offset(scroll)) - parseFloat(getComputedStyle(scroll).paddingBottom);
      const need = Math.min(1, room / content.offsetHeight);
      // Al cambiar de escala el texto puede ocupar menos líneas. Medir de nuevo
      // antes de decidir si realmente hace falta desplazar la pregunta.
      const zoom = Math.max(.7, need);
      if (zoom < 1) paper.style.zoom = String(zoom);
      const fits = content.offsetHeight * zoom <= room + 1;
      if (!fits && need < .7) paper.style.zoom = ".9";
      for (const el of [scroll, ink]) {
        el.style.overflowY = fits ? "hidden" : "auto";
        el.style.overscrollBehaviorY = "auto";
        el.style.scrollbarWidth = "thin";
      }
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit); };
    const resize = new ResizeObserver(schedule);
    // La tinta agrega nodos al SVG. Solo recalcular la escala al cambiar de
    // pregunta o de tamaño, nunca por el mero hecho de dibujar un trazo.
    let observed: Element | null = null;
    const watch = () => {
      const content = root.querySelector('[data-testid="learning-ink-sheet"] > div');
      if (content === observed) return;
      resize.disconnect();
      observed = content;
      if (!content) return;
      resize.observe(content);
      resize.observe(root);
      const scroll = content.closest('[data-testid="learning-question-scroll"]');
      if (scroll) resize.observe(scroll);
    };
    const mutation = new MutationObserver(watch);
    mutation.observe(root, { childList: true, subtree: true });
    watch();
    return () => { cancelAnimationFrame(frame); resize.disconnect(); mutation.disconnect(); };
  }, []);

  return <div ref={stage} className={s.stage}>
    <motion.div className={s.tilt} style={reduced ? undefined : { y, scale, rotateX, transformPerspective: 1400 }}>
      <dialog open ref={shell} className={s.window} aria-label="Diagnóstico M1"
        onCancel={event => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          if (expanded) minimize();
        }}>
        {/* contain: el visor usa position fixed y así queda dentro de la ventana. */}
        <div className={s.screen}>{typeof children === "function" ? children(close) : children}</div>
      </dialog>
      {onOpen && <div className={s.dock}>
        <Button type="button" size="lg" className={s.expand} data-hint={hint || undefined} onClick={enlarge}><Maximize2 size={16} aria-hidden="true"/> Pantalla completa</Button>
      </div>}
    </motion.div>
  </div>;
}
