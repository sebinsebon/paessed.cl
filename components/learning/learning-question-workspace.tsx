"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Bookmark, Check, CircleHelp, Clock, Eraser, Grid3X3, Info, Menu, Move, Pencil, RotateCcw, Settings, Trash2, X, ZoomIn } from "lucide-react";
import { PaessedBlocks } from "@/components/paessed-blocks";
import { useDrawingTools } from "@/components/use-drawing-tools";
import { M1_AXES, getM1Unit } from "@/lib/m1-curriculum";
import { QUESTION_PAPER_FONT, readQuestionPaperTheme, saveQuestionPaperTheme, type QuestionPaperTheme } from "@/lib/question-paper";
import type { LearningQuestion } from "@/lib/learning/types";
import type { BankQuestion } from "@/lib/playground-imports";
import type { PlaygroundInkStroke } from "@/components/playground-scratchpad";
import { useLearningQuestion } from "./use-learning-question";
import { motion, useReducedMotion } from "motion/react";
import { QuestionLoading } from "@/components/loading-state";
import { QuestionWorkspace } from "./workspace/question-workspace";
import { PostErrorAiHelp } from "./ai/post-error-ai-help";
import { AdaptiveAlternatives } from "./workspace/adaptive-alternatives";
import { QuestionDialog } from "./workspace/question-dialog";
import { LearningInkSheet, type LearningInkControls } from "./workspace/learning-ink-sheet";
import { useQuestionTimer } from "./workspace/use-question-timer";
import { MobilePenButton } from "./workspace/mobile-pen-button";
import { AnswerEffects } from "./workspace/answer-effects";
import { QuestionTour } from "./workspace/question-tour";
import styles from "./workspace/mobile-question.module.css";
import { listSavedQuestions, saveQuestion, scopedStorageKey, LOCAL_CHANGED } from "@/lib/sync/local";

const SAVED_QUESTIONS = "paessed-playground-saved-questions";
const INKS = ["#2563eb", "#e11d48", "#16a34a", "#f97316", "#111827"] as const;
const THEMES = [{ value: "auto", title: "Según PAESSED" }, { value: "light", title: "Hoja clara" }, { value: "dark", title: "Hoja oscura" }] as const;
type Step = { id?:string; marked?:boolean; jump?:()=>void; number: number; answered: boolean; current: boolean };

// Exact sheet palette used by Ensayos and Playground, independent of app theme.
function paperStyle(theme: QuestionPaperTheme): CSSProperties {
  const p = theme === "dark"
    ? { bg: "#161616", fg: "#f6f6f6", muted: "#b5b5b5", border: "#444", soft: "#242424", option: "#242424", optionHover: "#303030", selected: "#37291f", good: "#193329", bad: "#412320", footer: "#161616" }
    : theme === "light"
      ? { bg: "#ffffff", fg: "#111827", muted: "#64748b", border: "#e2e8f0", soft: "#f1f5f9", option: "#f8fafc", optionHover: "#fff7ed", selected: "#fff7ed", good: "#ecfdf5", bad: "#fff1f2", footer: "#fcfcfd" }
      : { bg: "var(--surface)", fg: "var(--text)", muted: "var(--muted)", border: "var(--border)", soft: "var(--surface-2)", option: "var(--surface-2)", optionHover: "var(--surface-3)", selected: "var(--primary-soft)", good: "color-mix(in srgb, #10b981 14%, var(--surface))", bad: "color-mix(in srgb, #ef4444 14%, var(--surface))", footer: "var(--surface)" };
  return { "--pg-bg": p.bg, "--pg-fg": p.fg, "--pg-muted": p.muted, "--pg-border": p.border, "--pg-soft": p.soft, "--pg-option": p.option, "--pg-option-hover": p.optionHover, "--pg-selected": p.selected, "--pg-good": p.good, "--pg-bad": p.bad, "--pg-footer": p.footer } as CSSProperties;
}

function readSavedIds(): string[] {
  const parsed: unknown = JSON.parse(localStorage.getItem(scopedStorageKey(SAVED_QUESTIONS)) ?? "[]");
  return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
}

export function LearningQuestionWorkspace({ meta, scratchpadKey, timerKey, selected, checkedAnswer, onSelect, locked, revealSolution, onReady, number, total, progress, progressMax, subtitle, onClose, busy, footer, feedback, notices, steps, showAiHelp, onAiHelp, source, context = "learn", tools: extraTools, aiHelp: customAiHelp, initialStrokes, onStrokesChange, renderAiHelp }: {
  meta: LearningQuestion; scratchpadKey: string; timerKey?: string; selected: string; checkedAnswer?: string; onSelect: (answer: string) => void; locked: boolean; revealSolution: boolean; onReady: (ready: boolean) => void;
  number: number; total: number; progress: number; progressMax: number; subtitle: string; onClose: () => void; busy: boolean;
  footer: (drawing: boolean, aiHelp: ReactNode) => ReactNode; feedback?: ReactNode; notices?: ReactNode; steps: Step[];
  showAiHelp: boolean; onAiHelp: () => void;
  source?: { question: BankQuestion; assetUrls: Map<string,string>; ready: boolean; error?: string; retry?: () => void };
  context?: "learn" | "diagnostic" | "exam" | "playground";
  renderAiHelp?: (onOpenChange: (open: boolean) => void) => ReactNode;
  tools?: ReactNode; aiHelp?: ReactNode; initialStrokes?: PlaygroundInkStroke[]; onStrokesChange?: (strokes: PlaygroundInkStroke[]) => void;
}) {
  const loaded = useLearningQuestion(meta, undefined, !source);
  const content = source ? { question: source.question } : loaded.content;
  const resourceUrls = source ? { byId: source.assetUrls } : loaded.resourceUrls;
  const error = source ? source.error : loaded.error;
  const ready = source ? source.ready && !source.error : loaded.ready;
  const retry = source ? source.retry : loaded.retry;
  const drawing = useDrawingTools(true);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [color, setColor] = useState<string>(INKS[0]);
  const [theme, setTheme] = useState<QuestionPaperTheme>("auto");
  const [panel, setPanel] = useState<"menu" | "appearance" | "map" | "info" | "drawing" | null>(null);
  const [marks,setMarks]=useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [tourReplay, setTourReplay] = useState(0);
  const [tourOpen, setTourOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const [mobileViewport, setMobileViewport] = useState(false);
  const previousMobile = useRef(false);
  // Initialize before the first visible phone paint to avoid a flash of "pen off".
  useLayoutEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const sync = () => {
      const mobile = query.matches;
      // Each newly opened mobile question begins in drawing mode. A manual
      // toggle stays respected until the viewport next enters mobile.
      if (mobile && !previousMobile.current) {
        setTool("pen");
        drawing.setDrawingEnabled(true);
      }
      previousMobile.current = mobile;
      setMobileViewport(mobile);
    };
    sync(); query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, [drawing.setDrawingEnabled]);
  // Every question viewer uses the same touch-first ink interaction on phones.
  const mobileInk = mobileViewport;
  const [sheetReady, setSheetReady] = useState(false);
  const [inkLocked, setInkLocked] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [figures, setFigures] = useState<{ src: string; alt: string; width: number }[]>([]);
  const [figure, setFigure] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const stemRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const bodyAiRef = useRef<HTMLDivElement>(null);
  const inkControls = useRef<LearningInkControls>(null);
  const panelTrigger = useRef<HTMLElement | null>(null);
  const pointer = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const timer = useQuestionTimer({ timerKey: timerKey ?? scratchpadKey, ready: ready && sheetReady, paused: busy || aiOpen || tourOpen || panel !== null || figure !== null, frozen: !!checkedAnswer || revealSolution });
  const axis = source ? source.question.axis || "Matemática M1" : M1_AXES.find(item => item.id === meta.axisId)?.name ?? meta.axisId;
  const topic = source ? source.question.topic || undefined : getM1Unit(meta.unitId)?.name;
  useEffect(() => { onReadyRef.current(ready && sheetReady); }, [ready, sheetReady]);
  useEffect(() => {
    if (ready && sheetReady) stemRef.current?.focus({ preventScroll: true });
  }, [ready, sheetReady]);
  useEffect(() => {
    const footerElement = footerRef.current;
    if (!footerElement) return;
    const sync = () => {
      if (!matchMedia("(max-width: 767px)").matches || !(showAiHelp || customAiHelp || renderAiHelp)) { setNarrow(false); return; }
      const ai = footerElement.querySelector<HTMLButtonElement>("[data-testid=post-error-ai-help] button, [data-external-ai] button") ?? bodyAiRef.current?.querySelector<HTMLButtonElement>("button");
      if (!ai) { setNarrow(false); return; }
      const actions = Array.from(footerElement.querySelectorAll<HTMLButtonElement>("button")).filter(button => button !== ai && button.getClientRects().length);
      const context = document.createElement("canvas").getContext("2d");
      const requiredWidth = (button: HTMLButtonElement) => {
        const style = getComputedStyle(button);
        if (context) context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const text = button.innerText.trim();
        return (context?.measureText(text).width ?? text.length * 9) + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + (button.querySelector("svg") ? 24 : 0) + 4;
      };
      setNarrow(actions.reduce((width, button) => width + Math.max(44, requiredWidth(button)) + 8, requiredWidth(ai)) > footerElement.clientWidth);
    };
    const observer = new ResizeObserver(sync);
    observer.observe(footerElement);
    const frame = requestAnimationFrame(sync);
    void document.fonts.ready.then(sync);
    window.addEventListener("resize", sync);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("resize", sync); };
  }, [showAiHelp, checkedAnswer, drawing.drawingEnabled, !!renderAiHelp, !!customAiHelp]);
  useEffect(() => {
    setTheme(readQuestionPaperTheme());
    const syncSaved = () => {
      void listSavedQuestions().then(ids => {setMarks(ids);setSaved(ids.includes(meta.id))})
        .catch(() => setStorageError("No se pudieron leer tus preguntas guardadas."));
    };
    syncSaved();
    const onStorage = (event: StorageEvent) => { if (event.key === SAVED_QUESTIONS) syncSaved(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener(LOCAL_CHANGED, syncSaved);
    return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(LOCAL_CHANGED, syncSaved); };
  }, [meta.id]);
  useEffect(() => {
    if (!sheetReady) return;
    const images = Array.from(sheetRef.current?.querySelectorAll<HTMLImageElement>("img") ?? []);
    setFigures(images.map(img => ({ src: img.currentSrc || img.src, alt: img.alt || "Figura del ejercicio", width: img.naturalWidth })));
    const controller = new AbortController();
    const signal = controller.signal;
    images.forEach((img,index)=>{
      img.draggable = false;
      const answer = img.closest<HTMLElement>('[role="radio"]');
      img.tabIndex = 0;
      img.title = "Ampliar figura";
      const open = () => { panelTrigger.current = img; setZoom(1); setFigure(index); };
      img.addEventListener("keydown", event=>{
        if (event.key==="Enter" || event.key===" ") { event.preventDefault(); event.stopPropagation(); open(); }
      },{signal});
      if (answer) {
        // An image can itself be an answer. Keep the full answer clickable.
        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "zoom-choice";
        trigger.setAttribute("aria-label","Ampliar figura de alternativa");
        trigger.textContent = "⤢";
        trigger.onpointerdown = e=>e.stopPropagation();
        trigger.onclick = e=>{e.stopPropagation();open()};
        answer.appendChild(trigger);
        signal.addEventListener("abort",()=>trigger.remove());
        return;
      }
      img.addEventListener("click",event=>{
        event.stopPropagation();
        if (!drawing.drawingEnabled) open();
      },{signal});
      img.addEventListener("pointerdown", event=>{
        if (event.button!==0 || !event.isPrimary || tool==="eraser" || !drawing.drawingEnabled) return;
        const gesture = new AbortController();
        const cancel = ()=>gesture.abort();
        const options = {capture:true,signal:gesture.signal};
        const moved = (e:PointerEvent)=>Math.hypot(e.clientX-event.clientX,e.clientY-event.clientY)>6;
        window.addEventListener("pointermove",e=>{if(moved(e)) cancel()},options);
        window.addEventListener("pointercancel",cancel,options);
        window.addEventListener("pointerdown",cancel,options);
        window.addEventListener("pointerup",e=>{
          cancel();
          if (!signal.aborted && !moved(e) && e.pointerId===event.pointerId) open();
        },options);
      },{signal});
    });
    return ()=>controller.abort();
  }, [sheetReady, content?.question, tool, drawing.drawingEnabled]);
  const toggleSaved = async () => {
    try {
      const ids = await listSavedQuestions();
      const next = ids.includes(meta.id) ? ids.filter(id => id !== meta.id) : [...ids, meta.id];
      await saveQuestion(meta.id, next.includes(meta.id));
      localStorage.setItem(scopedStorageKey(SAVED_QUESTIONS), JSON.stringify(next));
      setMarks(next);setSaved(next.includes(meta.id)); setStorageError("");
      window.dispatchEvent(new Event("paessed-saved-questions-change"));
    } catch { setStorageError("No se pudo guardar la pregunta en este navegador."); }
  };
  const question = content?.question;
  const aiHelp = question ? <PostErrorAiHelp visible={showAiHelp} disabled={!ready || !sheetReady || busy} onHelp={onAiHelp} onOpenChange={setAiOpen} question={{
    number: question.number, stem: question.stemBlocks ?? question.stem,
    options: question.options.map((option, index) => ({ label: question.optionLabels?.[index] ?? String.fromCharCode(65 + index), content: question.optionBlocks?.[index] ?? option })),
  }} /> : null;
  const customHelp = renderAiHelp?.(setAiOpen) ?? customAiHelp;
  const help = customHelp ? <div data-external-ai className={styles.externalAi}>{customHelp}</div> : aiHelp;
  const buttonTone = (active: boolean) => "grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-colors " + (active ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--pg-border)] bg-[var(--pg-bg)] text-[var(--pg-fg)] hover:bg-[var(--pg-soft)]");
  const random = context === "playground";
  const marked=(step:Step)=>step.marked || !!step.id && marks.includes(step.id);
  const answeredCount=steps.filter(step=>step.answered).length;
  const flaggedCount=steps.filter(marked).length;
  const tools = <>
    <MobilePenButton enabled={drawing.drawingEnabled} disabled={!sheetReady || busy} mode={tool} onActivate={() => { setTool("pen"); drawing.setDrawingEnabled(true); }} onDeactivate={() => { drawing.setDrawingEnabled(false); setPanel(null); }} onErase={() => setTool(current => current === "eraser" ? "pen" : "eraser")} onSettings={() => setPanel(previous=>previous==="drawing"?null:"drawing")} />
    <button type="button" data-testid="desktop-question-menu" aria-label="Abrir menú de la pregunta" className={buttonTone(panel === "menu")} onClick={() => setPanel(previous=>previous==="menu"?null:"menu")}><Menu size={20}/></button>
    <button type="button" aria-label={saved ? "Quitar pregunta de guardadas" : "Guardar esta pregunta"} aria-pressed={saved} onClick={toggleSaved} className={buttonTone(saved)}><Bookmark size={18} fill={saved ? "currentColor" : "none"} /></button>
    {context==="exam" && <button type="button" aria-label="Abrir mapa de preguntas" onClick={() => setPanel(previous=>previous==="map"?null:"map")} className={buttonTone(panel === "map")}><Grid3X3 size={18} /></button>}
    <button type="button" aria-label="Ajustes de apariencia de la hoja" onClick={() => setPanel(previous=>previous==="appearance"?null:"appearance")} className={buttonTone(panel === "appearance")}><Settings size={18} /></button>
  </>;
  const panels = <>
    {panel && <QuestionDialog returnFocusRef={panelTrigger} animatedEntrance={panel === "drawing"} title={{ menu: context==="exam"?"Ensayo":"Opciones", appearance: "Apariencia de la hoja", map: "Mapa de preguntas", info: "Información de la pregunta", drawing: "Herramientas de dibujo" }[panel]} onClose={() => setPanel(null)} paperStyle={paperStyle(theme)}>
      {panel === "menu" && <div className="sheet-menu">
        {mobileInk && context==="exam" && <button onClick={()=>setPanel("map")}><Grid3X3/>Mapa de preguntas</button>}
        {mobileInk && <button aria-pressed={saved} onClick={toggleSaved}><Bookmark/>{saved?"Quitar de guardadas":"Guardar pregunta"}</button>}
        <button onClick={timer.toggle} aria-pressed={timer.enabled}><Clock/>Cronómetro<span className="clock-toggle"/></button>
        <button onClick={()=>setPanel("appearance")}><Settings/>Apariencia<small>{THEMES.find(item=>item.value===theme)?.title}</small></button>
        <button disabled={!sheetReady} onClick={()=>setPanel("drawing")}><Pencil/>Lápiz y tinta</button>
        {mobileInk && <button onClick={()=>{setTool("eraser");drawing.setDrawingEnabled(true);setPanel(null)}}><Eraser/>Goma de borrar</button>}
        <hr/>
        <button onClick={()=>setPanel("info")}><Info/>Sobre esta pregunta</button>
        <button onClick={()=>{setPanel(null);setTourReplay(value=>value+1)}}><CircleHelp/>Recorrido de ayuda</button>
        {mobileInk && context==="exam" && <div className={styles.menuNavigation}>{footer(false,null)}</div>}
        {extraTools && <div className="extra-actions" onClick={event=>{if((event.target as HTMLElement).closest("button"))setPanel(null)}}>{extraTools}</div>}
      </div>}
      {panel === "appearance" && THEMES.map(item => <button type="button" key={item.value} className={styles.menuButton} aria-pressed={theme === item.value} onClick={() => { setTheme(item.value); try { saveQuestionPaperTheme(item.value); } catch { setStorageError("No se pudo guardar la apariencia."); } setPanel(null); }}>{item.title}{theme === item.value && <Check size={18} />}</button>)}
      {panel === "info" && <div className="space-y-3 text-base leading-relaxed">{!random && <p>Pregunta N.º {number}</p>}<p>{axis}</p><p>{topic}</p><p>{subtitle}</p><p>{context === "diagnostic" ? "Responde sin pistas ni corrección durante el diagnóstico. Las respuestas confirmadas se conservan." : context === "exam" ? "Puedes revisar tus respuestas antes de entregar el ensayo." : "La primera respuesta queda guardada. La ayuda posterior no cambia ese resultado."}</p></div>}
      {panel==="map" && context==="exam" && <div className="question-index">
        <header><strong>{answeredCount} de {steps.length}</strong> respondidas
          <span><Bookmark size={14} fill="currentColor"/>{flaggedCount}</span>
        </header>
        <progress value={answeredCount} max={steps.length}/>
        <section>{steps.map(step=><button key={step.number} disabled={busy} data-answered={step.answered}
          aria-current={step.current?"step":undefined} aria-label={`Pregunta ${step.number}, ${step.answered?"respondida":"pendiente"}${marked(step)?", marcada":""}`}
          onClick={()=>{setPanel(null);if(!step.current)step.jump?.()}}>
          {step.number}{marked(step)&&<Bookmark size={12} fill="currentColor"/>}
        </button>)}</section>
        <footer><span>Respondida</span><span>Pendiente</span><span><Bookmark size={12} fill="currentColor"/>Marcada</span></footer>
      </div>}
      {panel === "drawing" && <>
        <p className={styles.drawingHint}>Puedes dibujar sobre el enunciado y todas las alternativas. En celular, desliza con dos dedos para recorrer la pregunta. Si hay tinta sobre una alternativa, toca dos veces el trazo para borrarlo sin elegir esa respuesta; un solo toque la selecciona. También puedes usar la goma.</p>
        <div className={styles.drawingTools}>
          <button type="button" aria-label="Dibujar" aria-pressed={tool === "pen"} onClick={() => { setTool("pen"); drawing.setDrawingEnabled(true); }}><Pencil size={19} /></button>
          <button type="button" aria-label="Borrar trazo" aria-pressed={tool === "eraser"} onClick={() => { setTool("eraser"); drawing.setDrawingEnabled(true); }}><Eraser size={19} /></button>
          {INKS.map(ink => <button type="button" key={ink} aria-label={`Color de tinta ${ink}`} aria-pressed={color === ink && tool === "pen"} onClick={() => { setColor(ink); setTool("pen"); drawing.setDrawingEnabled(true); }}><span className="h-5 w-5 rounded-full border border-slate-400/40" style={{ backgroundColor: ink }} /></button>)}
          <button type="button" aria-label="Deshacer último trazo" onClick={() => inkControls.current?.undo()}><RotateCcw size={19} /></button>
          <button type="button" aria-label="Borrar todos los trazos" onClick={() => inkControls.current?.clear()}><Trash2 size={19} /></button>
        </div>
        <button type="button" className={styles.menuButton} onClick={() => { drawing.setDrawingEnabled(false); setPanel(null); }}><Move size={19} />Desplazar</button>
        <button type="button" className={`${styles.menuButton} font-bold`} onClick={() => setPanel(null)}>Listo, dibujar</button>
      </>}
    </QuestionDialog>}
    {figure !== null && figures[figure] && <QuestionDialog returnFocusRef={panelTrigger} title="Ampliar figura" wide onClose={() => setFigure(null)} paperStyle={paperStyle(theme)}>
      <div className={styles.figureActions}><button type="button" onClick={() => setZoom(value => Math.max(.5, value - .25))} aria-label="Reducir figura">−</button><span>{Math.round(zoom * 100)} %</span><button type="button" onClick={() => setZoom(value => Math.min(4, value + .25))} aria-label="Ampliar figura más">+</button><button type="button" onClick={() => setZoom(1)}>Tamaño original</button></div>
      <div className={styles.figureViewport} tabIndex={0} aria-label="Figura ampliada, desplazable"><img src={figures[figure].src} alt={figures[figure].alt} style={{ width: `${zoom*100}%` }} /></div>
    </QuestionDialog>}
  </>;
  return <div onClickCapture={event => { const target = event.target as HTMLElement; const button = target.closest<HTMLElement>("button"); if (button && !button.closest("dialog")) panelTrigger.current = button; }}><QuestionWorkspace guide={<QuestionTour ready={!!question && ready && sheetReady} mobile={mobileInk} context={context} replay={tourReplay} onVisibilityChange={setTourOpen} />} modeLabel={context === "diagnostic" ? "Diagnóstico" : context === "exam" ? "Ensayos" : context === "playground" ? "Práctica libre" : "Aprender"} number={number} total={total} axis={axis} topic={topic} subtitle={subtitle} progress={progress} progressMax={progressMax} onClose={onClose} closeDisabled={busy} tools={tools} panels={panels} footer={null} paperStyle={paperStyle(theme)} contentKey={meta.id} mobile={{
    steps,
    compact: true,
    showAction: !!selected || !!checkedAnswer || revealSolution || (context === "playground" && question?.options.length === 0),
    actionKey: !!checkedAnswer || revealSolution || (locked && !busy && !!selected) ? "next" : "review",
    compactAction: footer(false, null),
    floatingPen: <button type="button"
      className={styles.floatingPencil}
      data-testid="mobile-floating-pencil"
      aria-label={drawing.drawingEnabled && tool === "pen" ? "Desactivar lápiz" : "Activar lápiz"}
      aria-pressed={drawing.drawingEnabled && tool === "pen"}
      disabled={!sheetReady || busy}
      onClick={() => {
        if (drawing.drawingEnabled && tool === "pen") { drawing.setDrawingEnabled(false); setPanel(null); }
        else { setTool("pen"); drawing.setDrawingEnabled(true); }
      }}
    ><Pencil size={22} aria-hidden="true" /></button>,
    menu: <button type="button" data-testid="mobile-question-menu" className={styles.iconButton} aria-label="Abrir menú de la pregunta" aria-expanded={panel !== null} onClick={() => setPanel(previous=>previous==="menu"?null:"menu")}><Menu size={22} /></button>,
    footer: <div className={styles.footerRow}><div className={styles.mobileOnly}><MobilePenButton enabled={drawing.drawingEnabled} disabled={!sheetReady || busy} mode={tool} onActivate={() => { setTool("pen"); drawing.setDrawingEnabled(true); }} onDeactivate={() => { drawing.setDrawingEnabled(false); setPanel(null); }} onErase={() => setTool(current => current === "eraser" ? "pen" : "eraser")} onSettings={() => setPanel(previous=>previous==="drawing"?null:"drawing")} /></div><div ref={footerRef} className={styles.footerMain}><div className={drawing.drawingEnabled ? styles.desktopOnly : undefined}>{footer(false, narrow ? null : help)}</div>{drawing.drawingEnabled && <button type="button" className={styles.penExit} onClick={() => drawing.setDrawingEnabled(false)}><Move size={18} />Desplazar</button>}</div></div>,
  }}>
    {checkedAnswer && <AnswerEffects key={`${timerKey}:${checkedAnswer}`} correct={checkedAnswer === meta.correct} />}
    {notices}
    {(storageError || timer.error) && <p role="alert" className="mb-3 max-w-[1060px] text-sm text-rose-500">{storageError || timer.error}</p>}
    {timer.enabled && <span className={`${styles.timer} ${styles.bodyTimer}`} data-testid="learning-question-timer" aria-label={`Tiempo activo: ${timer.label}`}>{timer.label}</span>}
    {error || !question || !ready ? <QuestionLoading error={error} retry={retry} /> : <>
      <motion.div initial={reducedMotion ? false : { opacity: 0.9 }} animate={{ opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 0.16 }} className="min-w-0" onPointerDownCapture={() => { if (panel === "drawing") setPanel(null); }}>
      <LearningInkSheet initialStrokes={initialStrokes} onStrokesChange={onStrokesChange} storageKey={scopedStorageKey(`paessed-learning-ink:${scratchpadKey}`)} enabled={drawing.drawingEnabled && (!panel || panel === "drawing") && figure === null} mode={tool} color={color} optionTapToSelect onReady={setSheetReady} onError={setStorageError} onLockChange={setInkLocked} controlsRef={inkControls}>
        <div ref={sheetRef} className={styles.sheet}>
          <div ref={stemRef} tabIndex={-1} data-testid="learning-paper-stem" data-question-id={meta.id} style={QUESTION_PAPER_FONT} className={`${styles.stem} max-w-[1060px] text-[18px] leading-[1.55] text-[var(--pg-fg)] focus:outline-none sm:text-[21px]`}>{question.stemBlocks?.length ? <PaessedBlocks blocks={question.stemBlocks} assetUrls={resourceUrls.byId} /> : <p className="whitespace-pre-line">{question.stem}</p>}</div>
          <AdaptiveAlternatives frozen={!!checkedAnswer || inkLocked} contentKey={meta.id}>
            {question.options.map((option, index) => {
              const letter = question.optionLabels?.[index] || String.fromCharCode(65 + index);
              const correct = !!checkedAnswer && letter === meta.correct;
              const incorrect = !!checkedAnswer && letter === checkedAnswer && !correct;
              const tone = correct ? "border-emerald-500 bg-[var(--pg-good)] ring-1 ring-emerald-500" : incorrect ? "border-rose-500 bg-[var(--pg-bad)] ring-1 ring-rose-500" : selected === letter ? "border-[var(--primary)] bg-[var(--pg-selected)] ring-1 ring-[var(--primary)]" : "border-[var(--pg-border)] bg-[var(--pg-option)] hover:border-[var(--primary)] hover:bg-[var(--pg-option-hover)]";
              return <button key={letter} type="button" role="radio" aria-checked={selected === letter} data-answer-status={correct ? "correct" : incorrect ? "incorrect" : "neutral"} disabled={locked}
                onPointerDown={event => { pointer.current = { x: event.clientX, y: event.clientY, moved: false }; }}
                onPointerMove={event => { if (pointer.current && Math.hypot(event.clientX - pointer.current.x, event.clientY - pointer.current.y) > 7) pointer.current.moved = true; }}
                onPointerCancel={() => { if (pointer.current) pointer.current.moved = true; }}
                onClick={event => { if (event.detail !== 0 && pointer.current?.moved) { event.preventDefault(); return; } onSelect(!checkedAnswer && selected === letter ? "" : letter); }}
                onKeyDown={event => {
                  if (event.target !== event.currentTarget || !["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  const next = event.key === "Home" ? 0 : event.key === "End" ? question.options.length - 1 : (index + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : question.options.length - 1)) % question.options.length;
                  onSelect(question.optionLabels?.[next] || String.fromCharCode(65 + next));
                  event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[role=radio]")[next]?.focus();
                }} className={`${styles.option} inline-flex min-h-[34px] w-fit max-w-full min-w-[72px] cursor-pointer items-start gap-2 rounded-md border px-2.5 py-1 text-left transition-[background-color,border-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:cursor-default sm:min-h-[36px] sm:px-3 ${tone}`}>
                <span style={QUESTION_PAPER_FONT} className={`${styles.optionLabel} shrink-0 text-[15px] font-semibold leading-6 text-[var(--pg-fg)] sm:text-[16px]`}>{letter})</span>
                <div data-option-content style={QUESTION_PAPER_FONT} className={`${styles.optionContent} min-w-0 break-words text-[15px] leading-6 text-[var(--pg-fg)] sm:text-[16px]`}>{question.optionBlocks?.[index]?.length ? <PaessedBlocks blocks={question.optionBlocks[index]!} assetUrls={resourceUrls.byId} /> : option}</div>
                <span className={styles.optionStatus}>{correct ? <Check size={17} aria-label="Alternativa correcta" className="text-emerald-600" /> : incorrect ? <X size={17} aria-label="Respuesta incorrecta" className="text-rose-500" /> : null}</span>
              </button>;
            })}
          </AdaptiveAlternatives>
        </div>
      </LearningInkSheet>
      </motion.div>
      {feedback && <div className={styles.bodyFeedback} aria-live="polite">{feedback}</div>}
      {revealSolution && <section aria-label="Revisión de la solución" className="mt-4 max-w-[1060px] rounded-lg border border-emerald-500/50 bg-[var(--pg-good)] px-4 py-3 text-[12px] leading-5 text-[var(--pg-fg)] sm:text-[13px]">
        <p className="font-extrabold">Alternativa correcta: {meta.correct}</p>
        {question.explanationBlocks?.length || question.explanation ? <><p className="mt-2 text-xs font-bold text-[var(--pg-muted)]">{question.explanationStatus === "verified" ? "Explicación verificada" : "Explicación provisional · pendiente de revisión docente"}</p><div className="mt-1" style={QUESTION_PAPER_FONT}>{question.explanationBlocks?.length ? <PaessedBlocks blocks={question.explanationBlocks} assetUrls={resourceUrls.byId} /> : question.explanation}</div></> : <p className="mt-2">El banco contiene la clave verificada, pero todavía no una explicación. Revisa tu procedimiento antes de continuar.</p>}
      </section>}
      {(mobileInk || narrow) && (showAiHelp || customAiHelp || renderAiHelp) && <div ref={bodyAiRef} className={styles.aiInBody}>{help}</div>}
    </>}
  </QuestionWorkspace></div>;
}
