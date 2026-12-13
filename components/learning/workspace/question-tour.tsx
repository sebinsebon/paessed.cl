"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { placeMobileGuide } from "@/components/mobile-guide";
import { CircleHelp, BookOpen } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { scopedStorageKey } from "@/lib/sync/local";
import { QuestionTourInkDemo } from "./question-tour-ink-demo";

type Context = "learn" | "diagnostic" | "exam" | "playground";
type Step = { id: string; selector: string; title: string; description: string };
type FocusRect = { top: number; bottom: number; left: number; right: number };

const tourKey = (mobile: boolean,context:Context) => scopedStorageKey("paessed-question-tour-v2-"+context+"-" + (mobile ? "mobile" : "desktop"));
function getSteps(mobile: boolean, context: Context): Step[] {
  const action = context === "diagnostic"
    ? "Al elegir una alternativa aparece «Continuar». En el diagnóstico no se revela la respuesta correcta al instante."
    : context === "exam"
      ? "Al elegir una alternativa aparece «Siguiente». También puedes recorrer el ensayo sin responder desde el menú."
      : mobile
        ? "Al seleccionar una alternativa aparece el botón para comprobar; después podrás continuar."
        : "Al seleccionar una alternativa se habilita la acción para comprobar y continuar con tu práctica.";
  return [
    {
      id: "pencil",
      selector: mobile ? '[data-testid="mobile-floating-pencil"]' : '[data-testid="pen-toolbox"]',
      title: mobile ? "Desliza para leer" : "El lápiz ya está activo",
      description: mobile
        ? "Desliza con un dedo para leer. Toca el lápiz de abajo para dibujar y vuelve a tocarlo para dejar de dibujar."
        : "Puedes escribir directamente sobre la pregunta. El lápiz y sus herramientas están en la barra superior; vuelve a pulsarlo para desactivar el dibujo.",
    },
    {
      id: "ink",
      selector: '[data-testid="learning-paper-stem"]',
      title: "Dibuja y borra tus trazos",
      description: mobile
        ? "Con el lápiz activo, dibuja con un dedo y desplázate con dos. Toca dos veces un trazo para borrarlo."
        : "Haz doble clic directamente sobre un trazo para borrarlo. Mira el ejemplo animado: dibuja, pulsa dos veces y desaparece. No necesitas activar la goma.",
    },
    {
      id: "answers",
      selector: '[role="radiogroup"] [role="radio"]',
      title: "Así funcionan las alternativas",
      description: "Toca una alternativa para elegirla. Con el lápiz activo, arrastra para dibujar encima sin elegirla.",
    },
    {
      id: "tools",
      selector: mobile ? '[data-testid="mobile-question-menu"]' : '[data-testid="pen-toolbox"]',
      title: mobile ? "Goma y ajustes en el menú" : "Goma y ajustes del lápiz",
      description: mobile
        ? "Abre las tres barras para encontrar la goma y los colores, deshacer y borrar trazos. El doble toque también borra trazos sin cambiar de herramienta."
        : "A la izquierda del lápiz se despliegan la goma y los ajustes. También puedes cambiar colores, deshacer o borrar trazos desde la configuración.",
    },
    ...(context==="exam"?[{
      id:"navigation",selector:mobile?'[data-testid="mobile-question-menu"]':'[aria-label="Abrir mapa de preguntas"]',
      title:"Salta entre preguntas",description:"El mapa muestra tus respuestas y las preguntas que marcaste. Pulsa un número para ir directamente a esa pregunta."
    }]:[]),
    {
      id:"save",selector:mobile?'[data-testid="mobile-question-menu"]':'.viewer-tools [aria-pressed][aria-label*="guardar" i]',
      title:"Guarda preguntas para después",description:"Usa el marcador para volver a practicar desde Solo guardadas. En el menú también puedes activar el cronómetro y ajustar la apariencia."
    },
    {
      id:"figure",selector:mobile?'[data-testid="mobile-question-menu"]':'[data-testid="desktop-question-menu"]',
      title:"Herramientas de la hoja", description:"Toca una figura para ampliarla. Con el lápiz activo puedes dibujar sobre ella. Desde el menú puedes activar el cronómetro y volver a abrir esta guía."
    },
    {
      id: "actions",
      selector: '[role="radiogroup"]',
      title: "Responde cuando estés listo",
      description: action,
    },
  ];
}

export function QuestionTour({ ready, mobile, context, replay, onVisibilityChange }: {
  ready: boolean;
  mobile: boolean;
  context: Context;
  replay: number;
  onVisibilityChange: (visible: boolean) => void;
}) {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [focus, setFocus] = useState<FocusRect | null>(null);
  const [mobileTop, setMobileTop] = useState(12);
  const initialScroll = useRef(0);
  const checked = useRef<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const steps = getSteps(mobile, context);
  const step = steps[Math.min(index, steps.length - 1)];

  useEffect(() => {
    if (!ready) return;
    const key = tourKey(mobile,context);
    if (checked.current === key) return;
    checked.current = key;
    try {
      if (localStorage.getItem(key) === "1" || localStorage.getItem("paessed:guide:3:skip")==="1") return;
    } catch { /* If storage is unavailable, the guide still works this session. */ }
    setIndex(0);
    setOpen(true);
  }, [ready, mobile, context]);

  useEffect(() => {
    if (!replay) return;
    setIndex(0);
    setOpen(true);
  }, [replay]);

  useEffect(() => onVisibilityChange(open), [open, onVisibilityChange]);

  const close = () => {
    try { localStorage.setItem(tourKey(mobile,context), "1"); } catch { /* No persistent storage. */ }
    if (mobile) {
      const scroll = panelRef.current?.closest('[data-testid="learning-session"]')?.querySelector('[data-testid="learning-question-scroll"]');
      if (scroll) scroll.scrollTop = initialScroll.current;
    }
    setOpen(false);
    setIndex(0);
  };

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (panel) panel.scrollTop = 0;
    const target = Array.from(document.querySelectorAll<HTMLElement>(step.selector))
      .find(element => !!element.getClientRects().length)
      ?? document.querySelector<HTMLElement>('[data-testid="learning-question-scroll"]');
    let frame = 0;
    let observer: ResizeObserver | undefined;
    let active = true;
    const measure = () => {
      frame = 0;
      if (!active || !target?.getClientRects().length) { setFocus(null); return; }
      if (mobile && panel) {
        if (step.id === "ink") {
          setMobileTop((window.innerHeight - panel.offsetHeight) / 2);
          setFocus(null);
          return;
        }
        const scroll = target.closest('[data-testid="learning-question-scroll"]');
        const { cardTop, ...area } = placeMobileGuide(target, panel, scroll);
        setMobileTop(cardTop);
        setFocus(previous => previous && Object.keys(area).every(key =>
          previous[key as keyof FocusRect] === area[key as keyof FocusRect]) ? previous : area);
        return;
      }
      const rect = target.getBoundingClientRect();
      const pad = 7;
      const width = window.innerWidth, height = window.innerHeight;
      const value = {
        top: Math.max(0, Math.min(height, rect.top - pad)),
        bottom: Math.max(0, Math.min(height, rect.bottom + pad)),
        left: Math.max(0, Math.min(width, rect.left - pad)),
        right: Math.max(0, Math.min(width, rect.right + pad)),
      };
      setFocus(previous => previous && Object.keys(value).every(key =>
        Math.abs(previous[key as keyof FocusRect] - value[key as keyof FocusRect]) < 0.5
      ) ? previous : value);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    // The question has its own scroll region; move the target into view only
    // when needed, then follow it while the user moves through the tutorial.
    if (!mobile && target?.closest('[data-testid="learning-question-scroll"]')) {
      const bounds = target.getBoundingClientRect();
      if (bounds.bottom > window.innerHeight - 80 || bounds.top < 66) {
        target.scrollIntoView({ block: "center", behavior: reducedMotion ? "auto" : "smooth" });
      }
    }
    schedule();
    window.addEventListener("resize", schedule);
    document.addEventListener("scroll", schedule, true);
    if (target) {
      observer = new ResizeObserver(schedule);
      observer.observe(target);
      if (panel && mobile) observer.observe(panel);
    }
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", schedule);
      document.removeEventListener("scroll", schedule, true);
    };
  }, [open, mobile, step.id, step.selector, index, reducedMotion]);

  useEffect(() => {
    if (!open) return;
    initialScroll.current = panelRef.current?.closest('[data-testid="learning-session"]')?.querySelector('[data-testid="learning-question-scroll"]')?.scrollTop ?? 0;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const first = panelRef.current?.querySelector<HTMLButtonElement>("button");
    first?.focus({ preventScroll: true });
    return () => { previous?.focus({ preventScroll: true }); };
  }, [open]);

  const onKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") { event.preventDefault(); close(); return; }
    if (event.key !== "Tab" || !panelRef.current) return;
    const buttons = Array.from(panelRef.current.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };

  if (!open) return null;
  const shade = "absolute pointer-events-auto bg-black/55";
  const cardTop = !!focus && focus.top > window.innerHeight * .56;
  const panelPlacement = mobile
    ? { top: mobileTop, maxHeight: step.id === "ink" ? "calc(100dvh - 24px)" : "calc(100dvh - 164px)" }
    : cardTop ? { top: 20 } : { bottom: 24 };

  return <>
    <div data-testid="question-tour" className="pointer-events-none fixed inset-0 z-[115]" aria-hidden="true">
      {focus ? <>
        <div className={shade} style={{ top: 0, left: 0, right: 0, height: focus.top }} />
        <div className={shade} style={{ top: focus.bottom, left: 0, right: 0, bottom: 0 }} />
        <div className={shade} style={{ top: focus.top, left: 0, width: focus.left, height: Math.max(0, focus.bottom - focus.top) }} />
        <div className={shade} style={{ top: focus.top, left: focus.right, right: 0, height: Math.max(0, focus.bottom - focus.top) }} />
        <motion.div key={step.id} initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }}
          className="pointer-events-auto absolute rounded-[15px]" style={{
            top: focus.top, left: focus.left,
            width: Math.max(0, focus.right - focus.left), height: Math.max(0, focus.bottom - focus.top),
            outline: "3px solid var(--primary)",
          }} />
      </> : <div className={shade + " inset-0"} />}
    </div>
    <motion.div ref={panelRef} role="dialog" aria-modal="true" aria-label="Recorrido del visor de preguntas"
      data-testid="question-tour-panel" data-step={step.id} onKeyDown={onKeys}
      layout={!mobile}
      initial={reducedMotion ? false : { opacity: 0, y: 12, scale: .98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        layout: reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 490, damping: 38, mass: .72 },
        opacity: { duration: reducedMotion ? 0 : .18 },
        y: { duration: reducedMotion ? 0 : .25, ease: [.22, 1, .36, 1] },
        scale: { duration: reducedMotion ? 0 : .25, ease: [.22, 1, .36, 1] },
      }}
      style={panelPlacement}
      className={`fixed inset-x-3 z-[130] mx-auto max-h-[calc(100dvh-96px)] w-[calc(100%-24px)] ${step.id === "ink" ? mobile ? "max-w-xl" : "max-w-3xl" : "max-w-md"} overscroll-contain overflow-y-auto rounded-2xl border border-[var(--pg-border)] bg-[var(--pg-bg)] p-4 text-[var(--pg-fg)] shadow-[0_16px_48px_#0005] transition-[max-width] duration-300 ease-[cubic-bezier(.22,1,.36,1)] sm:p-5`}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.div key={step.id} data-testid="question-tour-step-content"
          initial={reducedMotion ? false : { opacity: 0, y: 10, scale: .99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -8, scale: .99 }}
          transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 530, damping: 37, mass: .7 }}>
      <div className="flex items-start gap-3">
        <div className={`${mobile ? "hidden" : "grid"} h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--pg-selected)] text-[var(--primary)]`}><BookOpen size={19} /></div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-extrabold uppercase tracking-widest text-[var(--pg-muted)]">Primer recorrido · {index + 1}/{steps.length}</div>
          <h2 className="mt-1 text-base font-extrabold">{step.title}</h2>
          <p className="mt-2 text-[13px] leading-5 text-[var(--pg-muted)]">{step.description}</p>
        </div>
      </div>
      {step.id === "ink" && <QuestionTourInkDemo mobile={mobile} />}
        </motion.div>
      </AnimatePresence>
      <div className="mt-4 flex gap-1.5" aria-hidden="true">
        {steps.map((item, i) => <span key={item.id} className="h-1 flex-1 rounded-full transition-colors duration-300" style={{ background: i <= index ? "var(--primary)" : "var(--pg-border)" }} />)}
      </div>
      <div className="sticky bottom-0 mt-4 flex items-center justify-between gap-2 bg-[var(--pg-bg)]">
        <button type="button" onClick={close} className="min-h-10 rounded-lg px-2 text-xs font-bold text-[var(--pg-muted)]">Omitir</button>
        <div className="flex items-center gap-2">
          {index > 0 && <button type="button" onClick={() => setIndex(i => i - 1)}
            className="min-h-10 rounded-lg border border-[var(--pg-border)] px-3 text-xs font-extrabold">Atrás</button>}
          <motion.button type="button" onClick={() => index === steps.length - 1 ? close() : setIndex(i => i + 1)}
            whileTap={reducedMotion ? undefined : { scale: .96, y: 1 }}
            transition={{ type: "spring", stiffness: 600, damping: 35, mass: .55 }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 text-xs font-extrabold text-white">
            {index === steps.length - 1 ? "Entendido" : "Siguiente"} <CircleHelp size={15} aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  </>;
}
