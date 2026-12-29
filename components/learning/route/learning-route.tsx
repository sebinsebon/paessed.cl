"use client";

import { lockPageScroll } from "@/lib/scroll-lock";
import { useCallback, useState, useRef, useEffect, useLayoutEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleCheck,
  ChartNoAxesCombined,
  Flame,
  Flag,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { M1_AXES, getM1Unit } from "@/lib/m1-curriculum";
import { getLearningStats, hasCompletedInitialDiagnostic } from "@/lib/learning/engine";
import { masteryPresentation } from "@/lib/learning/presentation";
import { useDevMode } from "@/components/dev-context";
import type {
  DailyGoal,
  LearningAction,
  LearningNode,
  LearningProfile,
  LearningState,
} from "@/lib/learning/types";
import { Pack, prize, rewardKey } from "../pack";
import { ChevronLeft, ChevronRight, History, Lock } from "lucide-react";
import { Chest } from "../reward";
import styles from "./route.module.css";

export interface LearningRouteDashboardProps {
  state: LearningState;
  profile: LearningProfile | null;
  onOpen: (id: string) => void;
  closedNode: string | null;
  dispatch: (action: LearningAction) => Promise<LearningState | null>;
}

const axisName = (id: string) => M1_AXES.find((axis) => axis.id === id)?.name ?? id;

type Point = { x: number; y: number };
const curveBetween = (from: Point, to: Point) => {
  const middle = (from.y + to.y) / 2;
  return `M ${from.x} ${from.y} C ${from.x} ${middle}, ${to.x} ${middle}, ${to.x} ${to.y}`;
};

const ROW_POS_CLASSES = [
  styles.pos0,
  styles.pos1,
  styles.pos2,
  styles.pos3,
  styles.pos4,
  styles.pos5,
  styles.pos6,
];

/** Hook accesible de atrapado de foco y cierre con tecla Escape */
function useAccessibleDialog(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      triggerRef.current = document.activeElement as HTMLElement | null;
      const timer = setTimeout(() => {
        if (!dialogRef.current) return;
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length > 0) {
          focusables[0].focus();
        } else {
          dialogRef.current.focus();
        }
      }, 40);
      return () => clearTimeout(timer);
    } else {
      if (triggerRef.current && typeof triggerRef.current.focus === "function") {
        triggerRef.current.focus();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const unlock = lockPageScroll();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unlock();
    };
  }, [isOpen, onClose]);

  return dialogRef;
}

export function LearningRouteDashboard({
  state,
  profile,
  onOpen,
  closedNode,
  dispatch,
}: LearningRouteDashboardProps) {
  const stats = getLearningStats(state);

  // Estados de modales y diálogos
  const [activeDialogNode, setActiveDialogNode] = useState<LearningNode | null>(null);
  const [completedDialogNode, setCompletedDialogNode] = useState<LearningNode | null>(null);
  const [futureDialogNode, setFutureDialogNode] = useState<LearningNode | null>(null);
  const [chestAttempt, setChestAttempt] = useState(0);
  const [rewardBlock, setRewardBlock] = useState<number|null>(null);
  const closePack = useCallback(()=>setRewardBlock(null), []);
  const [mapaM1Open, setMapaM1Open] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<DailyGoal>(state.pendingGoal?.goal ?? state.goal);
  const [busy, setBusy] = useState(false);

  // Nodos y estado
  const current = state.nodes.find((node) => node.state !== "completed");
  const completed = state.nodes.filter((node) => node.state === "completed");
  const { active: devMode } = useDevMode();
  const diagnosticDone = devMode || hasCompletedInitialDiagnostic(state);

  // Cálculo del bloque de 7 nodos
  const currentPosition = current ? current.position : Math.max(0, state.nodes.length - 1);
  const currentBlockIndex = Math.floor(currentPosition / 7);
  const [viewBlockIndex,setBlock] = useState(currentBlockIndex);
  useEffect(()=>setBlock(currentBlockIndex),[currentBlockIndex]);
  const blocks = Math.ceil(state.nodes.length / 7);
  const storage = rewardKey(state,viewBlockIndex+1);
  const demo = state.learnerId==="10000000-0000-4000-8000-000000000002";
  const claimed = prize(storage);
  const pending = Array.from({length:Math.floor(completed.length/7)},(_,i)=>i+1).filter(i=>!prize(rewardKey(state,i)));
  const navigate = (index:number)=>{
    setChestAttempt(0);
    setBlock(index);
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const offset=index>viewBlockIndex?16:-16;
      pathRef.current?.animate([{opacity:.3,transform:`translateX(${offset}px)`},{opacity:1,transform:"none"}],{duration:240,easing:"ease-out"});
    }
  };

  const blockStart = viewBlockIndex * 7;
  const blockEnd = blockStart + 7;
  const blockNodes = state.nodes.slice(blockStart, blockEnd);

  // Progreso dentro del bloque actual
  const completedInBlock = blockNodes.filter((n) => n.state === "completed").length;
  const totalInBlock = blockNodes.length;
  const progressPercent = completedInBlock / 7 * 100;
  const pathRef = useRef<HTMLElement>(null);
  const [geometry, setGeometry] = useState<{ width: number; height: number; points: Point[]; milestone: Point | null }>({ width: 1, height: 1, points: [], milestone: null });
  useLayoutEffect(() => {
    const container = pathRef.current;
    if (!container) return;
    const column=container.parentElement!;
    const title=column.querySelector<HTMLElement>(".leg-title")!;
    const crop=()=>{
      const inset=Math.max(0,title.getBoundingClientRect().top-column.getBoundingClientRect().top);
      column.style.clipPath=inset>0?`inset(${inset}px 0 0 round 10px)`:"none";
    };
    crop();
    window.addEventListener("scroll",crop,{passive:true});
    window.addEventListener("resize",crop);
    const measure = () => {
      const bounds = container.getBoundingClientRect();
      const center = (element: Element): Point => {
        const rect = element.getBoundingClientRect();
        return { x: rect.left + rect.width / 2 - bounds.left, y: rect.top + rect.height / 2 - bounds.top };
      };
      const marker = container.querySelector('[data-learning-milestone]');
      setGeometry({ width: bounds.width, height: bounds.height, points: Array.from(container.querySelectorAll('[data-testid="learning-route-node"],[data-route-lock]'), center), milestone: marker ? center(marker) : null });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => {observer.disconnect();window.removeEventListener("scroll",crop);window.removeEventListener("resize",crop)};
  }, [blockStart, totalInBlock]);

  // Control de inicio del nodo
  const handleStartNode = async (node: LearningNode) => {
    setBusy(true);
    try {
      const next = await dispatch({ type: "start-node", nodeId: node.id });
      if (next) {
        setActiveDialogNode(null);
        onOpen(node.id);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveGoal = async () => {
    setBusy(true);
    try {
      const saved = await dispatch({ type: "set-goal", goal: selectedGoal });
      if (saved) {
        setEditingGoal(false);
      }
    } finally {
      setBusy(false);
    }
  };

  // Refs de accesibilidad
  const activeDialogRef = useAccessibleDialog(!!activeDialogNode, () => setActiveDialogNode(null));
  const completedDialogRef = useAccessibleDialog(!!completedDialogNode, () => setCompletedDialogNode(null));
  const futureDialogRef = useAccessibleDialog(!!futureDialogNode, () => setFutureDialogNode(null));
  const goalDialogRef = useAccessibleDialog(editingGoal, () => setEditingGoal(false));
  const drawerRef = useAccessibleDialog(mapaM1Open, () => setMapaM1Open(false));

  return (
    <div className={styles.root} data-testid="learning-route">
      {/* ==========================================================================
          CABECERA LIMPIA Y SOBRIA (PAESSED REAL)
          ========================================================================== */}
      <header className={styles.headerClean}>
        <div><h1 className={`${styles.title} paessed-section-title-entry`}>Aprender</h1></div>
        <button type="button" className={styles.mapButton} onClick={() => setMapaM1Open(true)} aria-label="Calibración"><ChartNoAxesCombined size={17}/>Calibración</button>
      </header>
      <div className={styles.routeLayout}>
      <div className={"study-panel " + styles.routeColumn}>
        <div className="leg-title">
          <h2>Tramo {viewBlockIndex+1}</h2>
          {viewBlockIndex>currentBlockIndex && <Lock size={16}/>}
          <span>{completedInBlock} de 7 sesiones</span>
          <div role="progressbar" aria-label="Progreso del tramo" aria-valuenow={completedInBlock} aria-valuemax={7}>
            {Array.from({length:7},(_,i)=><i key={i} data-state={i<completedInBlock?"done":blockNodes[i]?.id===current?.id?"active":"waiting"}/>)}
          </div>
        </div>
      {/* Aviso de diagnóstico pendiente si no se ha completado */}
      {!diagnosticDone && (
        <div className={styles.notice} role="status">
          Completa el diagnóstico para ajustar tu ruta.{" "}
          <Link href="/diagnostico" className="font-extrabold text-[var(--primary)] underline ml-1">
            Retomar diagnóstico →
          </Link>
        </div>
      )}

      {/* Aviso de sesión guardada previamente */}
      {closedNode && state.nodes.find((n) => n.id === closedNode)?.state !== "completed" && (
        <div className={styles.notice} role="status">
          Sesión guardada. Puedes continuar donde quedaste.
        </div>
      )}

      <section ref={pathRef} className={styles.pathContainer} aria-label="Ruta de aprendizaje M1">
        {/* Curvas SVG dinámicas entre nodos consecutivos */}
        <svg
          className={styles.pathSvgConnections}
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {geometry.points.slice(0,-1).map((_,i)=>{
            const node=blockNodes[i];
            const nextNode = blockNodes[i + 1];
            const p1 = geometry.points[i];
            const p2 = geometry.points[i + 1];
            if (!p1 || !p2) return null;
            const isCompleted = nextNode?.state === "completed";
            const isActive = !!nextNode && nextNode.id === current?.id;
            const gradient = isActive && node?.state === "completed" ? `route-active-${i}` : null;

            return (
              <g key={`line-${i}`}>
              {gradient && <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}>
                <stop offset="0%" stopColor="var(--success)"/>
                <stop offset="100%" stopColor="var(--primary)"/>
              </linearGradient>}
              <path
                key={`conn-${i}`}
                d={curveBetween(p1, p2)}
                fill="none"
                stroke={gradient ? `url(#${gradient})` : isCompleted ? "var(--success)" : isActive ? "var(--primary)" : "var(--border-strong)"}
                strokeWidth={isCompleted || isActive ? 7 : 6}
                strokeLinecap="round"
                strokeDasharray={isCompleted || isActive ? undefined : "6 6"}
              />
              {(isCompleted || isActive) && <path className="running-light" d={curveBetween(p1,p2)} fill="none" stroke={gradient?`url(#${gradient})`:isActive?"#ffb969":"#a2ffcc"} strokeWidth="4" strokeLinecap="round" strokeDasharray="10 55" style={{animationDelay:`-${i*.3}s`}}/>}
              </g>
            );
          })}

          {/* Segmento hacia el hito decorativo */}
          {geometry.points.length > 0 && geometry.milestone && (
            <path
              d={curveBetween(geometry.points[geometry.points.length - 1], {...geometry.milestone,x:geometry.points[geometry.points.length - 1].x})}
              fill="none"
              stroke={completedInBlock === 7 ? "var(--success)" : "var(--border-strong)"}
              strokeWidth={completedInBlock === 7 ? 7 : 5}
              strokeLinecap="round"
              strokeDasharray={completedInBlock === 7 ? undefined : "5 5"}
            />
          )}
        </svg>

        {/* Nodos táctiles del bloque */}
        {blockNodes.map((node, index) => {
          const isCurrent = node.id === current?.id;
          const isCompleted = node.state === "completed";
          const isFuture = !isCurrent && !isCompleted;
          const unit = getM1Unit(node.unitId);
          const posClass = ROW_POS_CLASSES[index % 7] ?? styles.pos3;

          return (
            <div key={node.id} className={`${styles.pathStepRow} ${posClass}`}>
              <div className={styles.tactileNodeWrapper}>
                {/* Botón táctil con extrusión de 6-8px */}
                <button
                  type="button"
                  data-testid="learning-route-node"
                  data-state={isCurrent ? "current" : isCompleted ? "completed" : "future"}
                  className={`
                    ${styles.tactileNode}
                    ${isCurrent ? styles.activeNode : ""}
                    ${isCompleted ? styles.completedNode : ""}
                  `}
                  onClick={() => {
                    if (isCurrent) {
                      setActiveDialogNode(node);
                    } else if (isCompleted) {
                      setCompletedDialogNode(node);
                    } else {
                      setFutureDialogNode(node);
                    }
                  }}
                  aria-label={`
                    ${isCurrent ? (node.startedAt ? "Retomar sesión" : "Comenzar nodo") : isCompleted ? "Sesión completada" : "Previsión adaptativa"}:
                    ${unit?.name ?? node.unitId}.
                    ${node.type === "M" ? "Mantenimiento" : "Refuerzo"}.
                  `}
                >
                  {isCompleted ? <Check size={28}/> : <strong className="text-xl">{node.position+1}</strong>}
                </button>
                <div className="route-copy" data-axis={node.axisId}>
                  <h3>{unit?.name ?? node.unitId}</h3>
                  <div><span>{axisName(node.axisId)}</span><span>{node.type==="M"?"Repaso":"Refuerzo"}</span>
                  <small><Zap size={13}/>{isCompleted?`+${node.xp ?? 0} XP`:"Hasta 25 XP"}</small></div>
                </div>
              </div>
            </div>
          );
        })}

        {Array.from({length:7-totalInBlock},(_,i)=><div key={i} className={styles.pathStepRow}>
          <div className={styles.tactileNodeWrapper}><span className="locked-session" data-route-lock><Lock size={17}/></span>
          <span className="text-sm text-[var(--muted)]">Sesión {blockStart+totalInBlock+i+1}</span></div>
        </div>)}
        {/* Hito decorativo de fin de bloque (separado de las 7 sesiones) */}
        <div className={`${styles.pathStepRow} ${styles.posMilestone}`}>
          <button className="end-chest" data-learning-milestone type="button" aria-disabled={completedInBlock!==7}
            style={{marginLeft:Math.max(0,(geometry.points.at(-1)?.x ?? 36)-36)}}
            onClick={()=>{
              if(completedInBlock!==7) {
                setChestAttempt(attempt=>attempt+1);
                return;
              }
              setRewardBlock(viewBlockIndex+1);
            }}>
            <Chest key={viewBlockIndex} state={completedInBlock!==7?"locked":claimed?"open":"ready"} attempt={completedInBlock!==7?chestAttempt:0}/>
            <span>{completedInBlock!==7?"Completa el tramo para abrir":claimed?`Premio recibido  +${claimed} XP`:"Abrir cofre"}</span>
          </button>
        </div>

        {/* Si no hay nodos disponibles */}
        {blockNodes.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="mx-auto mb-4 text-[var(--primary)]" size={40} />
            <h3 className="font-extrabold text-lg">Completaste los pasos disponibles</h3>
            <p className={`${styles.muted} mt-2`}>
              Tu avance está guardado. Incorpora más preguntas verificadas para seguir explorando M1.
            </p>
          </div>
        )}
      </section>


      <nav className="leg-nav" aria-label="Tramos de aprendizaje">
        <button disabled={viewBlockIndex===0} onClick={()=>navigate(viewBlockIndex-1)}><ChevronLeft size={17}/>Anterior</button>
        <span>Tramo {viewBlockIndex+1}</span>
        <button disabled={viewBlockIndex>=blocks-1} onClick={()=>navigate(viewBlockIndex+1)}>Siguiente<ChevronRight size={17}/></button>
      </nav>
      </div>
      <aside className={styles.routeAside} aria-label="Resumen de aprendizaje">
        {current && <section className={"study-panel " + styles.nextCard}>

          <div className="next-axis" data-axis={current.axisId}>{axisName(current.axisId)}</div>
          <h2>{getM1Unit(current.unitId)?.name ?? current.unitId}</h2>
          <p className={styles.muted}>{current.type==="M"?"Repaso":"Refuerzo"} de 5 preguntas</p>
          <button className={styles.btnPrimary} onClick={() => setActiveDialogNode(current)}>{current.startedAt ? "Continuar" : "Empezar sesión"}<Play size={16} fill="currentColor" /></button>
        </section>}
        <section data-guide="goal" className={"study-panel " + styles.goalCard}>
          <div className={styles.goalHeading}><h2>Hoy</h2><button onClick={() => setEditingGoal(true)} aria-label={`Meta diaria: ${stats.today} de ${stats.goal} nodos completados. Cambiar meta.`}>Cambiar meta</button></div>
          <p className={styles.goalCount}><strong>{stats.today}</strong> / {stats.goal} sesiones</p>
          <div className={styles.goalDots} aria-hidden="true">{Array.from({length:stats.goal},(_,i)=><span key={i} data-done={i < stats.today}>{i < stats.today ? <Check size={18} /> : i+1}</span>)}</div>
          {stats.today >= stats.goal && <p className={styles.asideNote}>Meta diaria completada.</p>}
        </section>
        {!!pending.length && <button className="waiting-chest" aria-label={`Abrir cofre del tramo ${pending[0]}`} onClick={()=>setRewardBlock(pending[0])}>
          <span><Chest state="ready"/></span><div><strong>{pending.length===1?"Cofre pendiente":`${pending.length} cofres pendientes`}</strong>Tramo {pending[0]}</div><ChevronRight size={18}/>
        </button>}
        <details className="session-history">
          <summary><History size={18}/>Historial <span>{completed.length} sesiones</span></summary>
          {!completed.length && <p>Aún no hay sesiones completas.</p>}
          {completed.slice().reverse().map(node=><button key={node.id} onClick={()=>setCompletedDialogNode(node)}>
            <strong>{getM1Unit(node.unitId)?.name}</strong>
            <span>{new Date(node.completedAt!).toLocaleDateString("es-CL",{day:"numeric",month:"short",year:"numeric",timeZone:"America/Santiago"})}</span>
            <span>+{node.xp} XP</span>
          </button>)}
        </details>
      </aside>
      </div>

      {/* ==========================================================================
          MODAL: NODO ACTIVO (PREVIEW + CTA)
          ========================================================================== */}
      {activeDialogNode && (
        <div
          className={styles.dialogOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveDialogNode(null);
          }}
        >
          <div
            ref={activeDialogRef}
            className={styles.dialogCard}
            role="dialog"
            aria-modal="true"
            aria-labelledby="active-node-title"
            tabIndex={-1}
          >
            <button
              type="button"
              className={styles.dialogCloseBtn}
              onClick={() => setActiveDialogNode(null)}
              aria-label="Cerrar vista previa"
            >
              ✕
            </button>

            <div className={styles.dialogBadgeGroup}>
              <span className={`${styles.dialogTag} ${activeDialogNode.type === "M" ? styles.tagM : styles.tagR}`}>
                {activeDialogNode.type === "M" ? "Repaso" : "Refuerzo"}
              </span>
              <span className="text-xs font-bold text-[var(--muted)]">
                Sesión {activeDialogNode.position + 1}
              </span>
            </div>

            <div>
              <h2 id="active-node-title" className={styles.dialogTitle}>
                {getM1Unit(activeDialogNode.unitId)?.name ?? activeDialogNode.unitId}
              </h2>
              <p className={styles.dialogSub}>
                {axisName(activeDialogNode.axisId)} · Matemática M1
              </p>
            </div>

            <div className={styles.featuresList}>
              <div className={styles.featureRow}>
                <Target size={16} />
                <span><strong>5 preguntas.</strong> Verás el resultado de cada respuesta.</span>
              </div>
              <div className={styles.featureRow}>
                <RotateCcw size={16} />
                <span><strong>Revisa tus errores.</strong> Tienes 2 reintentos; tu resultado inicial se conserva.</span>
              </div>
              <div className={styles.featureRow}>
                <Check size={16} />
                <span><strong>Respuestas verificadas.</strong> Las explicaciones pueden ser provisionales o no estar disponibles.</span>
              </div>
              <div className={styles.featureRow}>
                <Zap size={16} />
                <span><strong>Hasta 25 XP.</strong> Ganas 5 por cada pregunta nueva al completar la sesión.</span>
              </div>
            </div>

            <button
              type="button"
              className={styles.btnPrimary}
              disabled={busy}
              onClick={() => void handleStartNode(activeDialogNode)}
            >
              {busy
                ? "Iniciando…"
                : activeDialogNode.startedAt
                ? "Retomar sesión"
                : "Comenzar nodo"}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}

      {/* ==========================================================================
          MODAL: NODO COMPLETADO (INFO)
          ========================================================================== */}
      {completedDialogNode && (
        <div
          className={styles.dialogOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setCompletedDialogNode(null);
          }}
        >
          <div
            ref={completedDialogRef}
            className={styles.dialogCard}
            role="dialog"
            aria-modal="true"
            aria-labelledby="completed-node-title"
            tabIndex={-1}
          >
            <button
              type="button"
              className={styles.dialogCloseBtn}
              onClick={() => setCompletedDialogNode(null)}
              aria-label="Cerrar información de nodo completado"
            >
              ✕
            </button>

            <div className={styles.dialogBadgeGroup}>
              <span className={`${styles.dialogTag} !bg-[var(--success-soft)] !text-[var(--success)]`}>
                SESIÓN COMPLETADA
              </span>
              <span className="text-xs font-bold text-[var(--muted)]">
                PASO {completedDialogNode.position + 1}
              </span>
            </div>

            <div>
              <h2 id="completed-node-title" className={styles.dialogTitle}>
                {getM1Unit(completedDialogNode.unitId)?.name ?? completedDialogNode.unitId}
              </h2>
              <p className={styles.dialogSub}>
                {axisName(completedDialogNode.axisId)} · Matemática M1
              </p>
            </div>

            <div className={styles.featuresList}>
              <div className={styles.featureRow}>
                <CircleCheck size={16} className="text-[var(--success)]" />
                <span>
                  <strong>Resultado original:</strong> {completedDialogNode.originalCorrect ?? "—"}/5 preguntas correctas en primera vuelta.
                </span>
              </div>
              <div className={styles.featureRow}>
                <Zap size={16} />
                <span>
                  <strong>XP sumados:</strong> +{completedDialogNode.xp ?? 0} XP añadidos a tu perfil.
                </span>
              </div>
            </div>

            <p className="text-xs text-[var(--muted)] leading-5">
              Tus primeras respuestas cuentan. La corrección formativa se registra por separado para mantener la fidelidad de tu diagnóstico.
            </p>

            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => setCompletedDialogNode(null)}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* ==========================================================================
          MODAL: NODO FUTURO (PREVISIÓN ADAPTATIVA)
          ========================================================================== */}
      {futureDialogNode && (
        <div
          className={styles.dialogOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setFutureDialogNode(null);
          }}
        >
          <div
            ref={futureDialogRef}
            className={styles.dialogCard}
            role="dialog"
            aria-modal="true"
            aria-labelledby="future-node-title"
            tabIndex={-1}
          >
            <button
              type="button"
              className={styles.dialogCloseBtn}
              onClick={() => setFutureDialogNode(null)}
              aria-label="Cerrar información de previsión adaptativa"
            >
              ✕
            </button>

            <div className={styles.dialogBadgeGroup}>
              <span className={`${styles.dialogTag} ${futureDialogNode.type === "M" ? styles.tagM : styles.tagR}`}>
                Próximamente
              </span>
              <span className="text-xs font-bold text-[var(--muted)]">
                Sesión {futureDialogNode.position + 1}
              </span>
            </div>

            <div>
              <h2 id="future-node-title" className={styles.dialogTitle}>
                {getM1Unit(futureDialogNode.unitId)?.name ?? futureDialogNode.unitId}
              </h2>
              <p className={styles.dialogSub}>
                {axisName(futureDialogNode.axisId)} · 5 preguntas
              </p>
            </div>

            <div className={styles.featuresList}>
              <div className={styles.featureRow}>
                <Sparkles size={16} />
                <span>
                  Esta sesión estará disponible después de la anterior.
                </span>
              </div>
              <div className={styles.featureRow}>
                <BookOpen size={16} />
                <span>
                  Los próximos temas pueden cambiar según tus respuestas.
                </span>
              </div>
            </div>

            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => setFutureDialogNode(null)}
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* ==========================================================================
          MODAL: HITO DECORATIVO DE FIN DE BLOQUE
          ========================================================================== */}
      {rewardBlock!==null && <Pack block={rewardBlock} storage={rewardKey(state,rewardBlock)} demo={demo} close={closePack}/>}

      {editingGoal && (
        <div
          className={styles.dialogOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingGoal(false);
          }}
        >
          <div
            ref={goalDialogRef}
            className={styles.dialogCard}
            role="dialog"
            aria-modal="true"
            aria-labelledby="goal-title"
            tabIndex={-1}
          >
            <button
              type="button"
              className={styles.dialogCloseBtn}
              onClick={() => setEditingGoal(false)}
              aria-label="Cerrar selector de meta diaria"
            >
              ✕
            </button>

            <div>
              <h2 id="goal-title" className={styles.dialogTitle}>
                Tu meta diaria
              </h2>
              <p className={styles.dialogSub}>¿Cuántas sesiones quieres completar al día?</p>
            </div>

            <div className="flex flex-col gap-2 my-2">
              {([1, 2, 3] as DailyGoal[]).map((val) => (
                <button
                  key={val}
                  type="button"
                  aria-pressed={selectedGoal === val}
                  className={`
                    p-3 rounded-xl border text-left flex items-center justify-between transition-all
                    ${selectedGoal === val
                      ? "border-[var(--primary)] bg-[var(--surface-2)] shadow-sm"
                      : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)]"
                    }
                  `}
                  onClick={() => setSelectedGoal(val)}
                >
                  <div>
                    <strong className="block text-sm text-[var(--text)]">
                      {val} {val === 1 ? "sesión al día" : "sesiones al día"}
                    </strong>
                    <span className="text-xs text-[var(--muted)]">
                      {val === 1 ? "5 preguntas" : val === 2 ? "10 preguntas" : "15 preguntas"}
                    </span>
                  </div>
                  {selectedGoal === val && <Check size={18} className="text-[var(--primary)]" />}
                </button>
              ))}
            </div>

            <p className="text-xs text-[var(--muted)] leading-5">
              Los cambios se aplican mañana. La meta de hoy sigue siendo {state.goal} {state.goal === 1 ? "sesión" : "sesiones"}.
            </p>

            <button
              type="button"
              className={styles.btnPrimary}
              disabled={busy}
              onClick={() => void handleSaveGoal()}
            >
              {busy ? "Guardando…" : "Guardar cambio"}
            </button>
          </div>
        </div>
      )}

      {/* ==========================================================================
          DRAWER DESLIZABLE: "TU MAPA M1" (TAXONOMÍA REAL + REGLA DE 15 RESPUESTAS)
          ========================================================================== */}
      {mapaM1Open && (
        <div
          className={styles.dialogOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMapaM1Open(false);
          }}
        >
          <div
            ref={drawerRef}
            className={styles.drawerPanel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            tabIndex={-1}
          >
            <div className={styles.drawerHeader}>
              <div>
                <h2 id="drawer-title" className="text-lg font-extrabold text-[var(--text)]">
                  Calibración
                </h2>

              </div>
              <button
                type="button"
                className={styles.dialogCloseBtn}
                onClick={() => setMapaM1Open(false)}
                aria-label="Cerrar calibración"
              >
                ✕
              </button>
            </div>

            <aside className={styles.calibration}>
              Cada eje necesita 15 primeras respuestas sin ayuda. Hasta entonces, el porcentaje es provisional.
              <details><summary><b>?</b> ¿Cómo elige Paessed las preguntas?</summary>
              <p>El repaso alterna los cuatro ejes. El refuerzo empieza por los que tienen menos respuestas. Cuando los cuatro están calibrados, prioriza tus porcentajes más bajos.</p>
              <p>Cada sesión reúne cinco preguntas. Primero buscamos ejercicios nuevos del subeje. Si faltan, recuperamos los que viste hace más tiempo o completamos con otros temas.</p>
              <p>Las respuestas recientes pesan más. El porcentaje del eje es el promedio de los subejes que ya practicaste. Corregir un error no cambia tu primera respuesta.</p></details>
            </aside>

            {/* Ejes oficiales M1 */}
            <div className="flex flex-col gap-3">
              {[...M1_AXES].sort((a,b)=>{
                const rank = (id:string)=>{
                  const item=profile?.axes.find(x=>x.axisId===id);
                  return item?.calibrated ? item.percent ?? 101 : 102;
                };
                return rank(a.id)-rank(b.id);
              }).map((axis) => {
                const item = profile?.axes.find((a) => a.axisId === axis.id);
                const isCalibrated = item?.calibrated ?? false;
                const count = item?.count ?? 0;
                const percent = item?.percent != null ? Math.round(item.percent) : null;
                const band = masteryPresentation(item?.percent ?? null, isCalibrated);
                const covered = item?.coveredUnits ?? 0;
                const totalUnits = item?.totalUnits ?? axis.units.length;

                return (
                  <div key={axis.id} className={styles.drawerAxisCard}>
                    <div className={styles.drawerAxisRow}>
                      <span className="text-[var(--text)]">{axis.name}</span>
                      <span style={{ color: isCalibrated ? band.color : "var(--muted)" }}>
                        {percent == null ? "—" : `${percent}% · `}
                        {isCalibrated ? band.label : "En calibración"}
                      </span>
                    </div>

                    <div className={styles.drawerAxisSub}>
                      {count}{!isCalibrated && " / 15"} respuestas{count < 15 ? ` (faltan ${15 - count})` : ""} · {covered} de {totalUnits} subejes observados
                    </div>

                    <div className={styles.drawerAxisTrack}>
                      <div
                        className={styles.drawerAxisFill}
                        style={{
                          width: `${percent ?? 0}%`,
                          background: isCalibrated ? band.color : "var(--muted)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] leading-5 text-[var(--muted)] mt-auto pt-4 border-t border-[var(--border)]">
              El dominio orienta tu práctica y no predice tu puntaje PAES.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default LearningRouteDashboard;
