import { useEffect, useId, useSyncExternalStore, useRef, type CSSProperties } from "react";
import "./chest.css";

export type ChestState = "locked" | "ready" | "opening" | "open";

/** Duración de la apertura. Debe coincidir con --open en chest.css. */
export const OPEN_MS = 2400;

const ORANGE = { body: "#ff8a24", dark: "#e86c0c", light: "#ffab52", band: "#ffe2a6", bandD: "#f4c470", lock: "#ffdb6b", lockD: "#eea718", hole: "#6e3206" };
const GREY = { body: "#687ea4", dark: "#415577", light: "#92acce", band: "#d7e6fc", bandD: "#96accc", lock: "#d6d8e0", lockD: "#aeb0ba", hole: "#4a4b53" };

const BOLT = "M2-10L-7 2h5l-3 9 11-13H1Z";
const STAR = "M0-10C1-3 3-1 10 0 3 1 1 3 0 10-1 3-3 1-10 0-3-1-1-3 0-10Z";
const COINS = [[42, 53, 9], [79, 54, 9], [52, 49, 8], [68, 47, 10], [58, 56, 9]];
/* monedas que se ven por la rendija */
const PEEK = [[27, 57, 8], [40, 55, 9], [52, 57, 8], [68, 56, 8], [80, 54, 9], [93, 57, 8]];
const STARS = [[108, 20, 10], [12, 34, 7], [24, 10, 4.5]];

function Bolt({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return <path transform={`translate(${x} ${y}) scale(${scale})`} d={BOLT} fill={color} stroke={color} strokeWidth="1.6" strokeLinejoin="round" />;
}

function Coin({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y + 1.6} rx={r} ry={r * 0.82} fill="#e79a10" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.82} fill="#ffca3a" />
      <ellipse cx={x} cy={y} rx={r * 0.66} ry={r * 0.52} fill="#ffdb66" />
      <Bolt x={x} y={y} scale={r / 16} color="#e8920a" />
    </g>
  );
}

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(update: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);
}

interface ChestProps {
  /** "locked" acero, "ready" listo para abrir, "opening" abriéndose, "open" abierto. */
  state?: ChestState;
  /** Compatibilidad con la versión anterior: true = "open", false = "locked". */
  earned?: boolean;
  /** Súmale 1 cada vez que toquen un cofre bloqueado, para repetir el "no se puede". */
  attempt?: number;
  /** XP que sube flotando al abrir. */
  xp?: number;
  /** Se llama al terminar la apertura. Ahí pasa el estado a "open". */
  onOpened?: () => void;
  width?: number;
}

export function Chest({ state, earned, attempt = 0, xp, onOpened, width = 65 }: ChestProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reduced = useReducedMotion();
  const requested: ChestState = state ?? (earned ? "open" : "locked");
  const view: ChestState = reduced && requested === "opening" ? "open" : requested;

  const openedCallback = useRef(onOpened);
  useEffect(() => { openedCallback.current = onOpened; }, [onOpened]);
  useEffect(() => {
    if (requested !== "opening") return;
    const timer = window.setTimeout(() => openedCallback.current?.(), reduced ? 0 : OPEN_MS);
    return () => window.clearTimeout(timer);
  }, [requested, reduced]);

  const c = view === "locked" ? GREY : ORANGE;
  const closed = view !== "open";
  const opened = view === "opening" || view === "open";
  const gradient = (key: string, from: string, to: string) => (
    <linearGradient id={id + key} x1="0" y1="0" x2="0" y2="1">
      <stop stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
  const className = `chest chest--${view}${view === "locked" && attempt > 0 ? " chest--try" : ""}`;

  return (
    <svg aria-hidden="true" viewBox="-6 -6 132 118" width={width} height={Math.round((width * 118) / 132)} overflow="visible" className={className} data-chest-state={requested}>
      <defs>
        {gradient("lid", c.light, c.body)}
        {gradient("body", c.body, c.dark)}
        {gradient("lock", c.lock, c.lockD)}
        <linearGradient id={id + "glow"} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffb020" stopOpacity="0" />
          <stop offset="1" stopColor="#ffd23f" />
        </linearGradient>
        <radialGradient id={id + "halo"}>
          <stop stopColor="#ffd76a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffd76a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* la key reinicia las animaciones al cambiar de estado o reintentar */}
      <g key={`${view}-${view === "locked" ? attempt : 0}`}>
        <ellipse className="ch-shadow" cx="60" cy="107" rx="45" ry="4.5" fill="#000" opacity=".2" />

        {(opened || view === "ready") && <ellipse className="ch-halo" cx="60" cy="42" rx="64" ry="46" fill={`url(#${id}halo)`} />}

        {view === "opening" && (
          <g className="ch-rays">
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} transform={`rotate(${i * 36} 60 50)`} d="M60 50L53-24H67Z" fill="#ffd76a" />
            ))}
          </g>
        )}

        <g className="ch-rig">
          {opened && (
            <g className="ch-lid-open">
              <path d="M20 60L24 27Q27 9 46 9H74Q93 9 96 27L100 60Z" fill={view === "open" ? `url(#${id}lid)` : ORANGE.body} />
              <path d="M28 60L31 30Q33 18 47 18H73Q87 18 89 30L92 60Z" fill="#9a3f0a" />
              <path d="M28 60L29.5 45H90.5L92 60Z" fill="#7c3007" />
            </g>
          )}
          {opened && (
            <g className="ch-loot">
              <path d="M32 62Q34 46 42 48Q50 34 66 40Q80 34 88 47Q86 46 88 62Z" fill="#f4ac1c" />
              {COINS.map(([x, y, r]) => <Coin key={x} x={x} y={y} r={r} />)}
            </g>
          )}

          {/* interior que asoma cuando la tapa se levanta */}
          {closed && view !== "locked" && (
            <g className="ch-gap">
              <rect x="18" y="40" width="84" height="21" rx="4" fill="#7c3007" />
              <rect x="18" y="44" width="84" height="17" fill={`url(#${id}glow)`} />
              {PEEK.map(([x, y, r]) => <Coin key={x} x={x} y={y} r={r} />)}
            </g>
          )}

          {/* cuerpo */}
          <path d="M18 60H102V91Q102 103 90 103H30Q18 103 18 91Z" fill={`url(#${id}body)`} />
          <path d="M18 62H102V70H18Z" fill={c.dark} opacity=".8" />
          {[30, 80].map((x) => (
            <g key={x}>
              <path d={`M${x} 62h10v41h-10Z`} fill={c.band} />
              <path d={`M${x} 64h10v6h-10Z`} fill={c.bandD} />
            </g>
          ))}

          {closed && (
            <g className="ch-lid">
              <path d="M16 61V46Q16 23 43 23H77Q104 23 104 46V61Z" fill={`url(#${id}lid)`} />
              {[30, 80].map((x) => <path key={x} d={`M${x} 23h10V61h-10Z`} fill={c.band} />)}
              <path d="M24 40Q26 28 42 28H60" stroke="#fff" strokeOpacity=".45" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <rect x="16" y="54" width="88" height="7" rx="2" fill={c.band} />
              <path d="M18 60H102" stroke={c.bandD} strokeWidth="2" />
            </g>
          )}

          {/* borde y candado */}
          <rect x="14" y="56" width="92" height="10" rx="5" fill={c.band} />
          <rect x="14" y="62" width="92" height="4" rx="2" fill={c.bandD} />
          <g className="ch-lock">
            {view === "locked" && (
              <path d="M50 58V49a10 10 0 0 1 20 0v9" stroke="#323652" strokeWidth="7" fill="none" />
            )}
            <rect x="43" y="53" width="34" height="31" rx="8" fill={view === "locked" ? "#303553" : "#bd650b"} />
            <rect x="43" y="50" width="34" height="30" rx="8" fill={view === "locked" ? "#f1f7ff" : `url(#${id}lock)`} />
            {view === "locked" ? (
              <path fill="#333653" d="M58 66a5 5 0 1 1 4 0l2 7h-8Z" />
            ) : (
              <Bolt x={60} y={65} scale={1.05} color={c.hole} />
            )}
          </g>
        </g>

        {view === "locked" && (
          <>
            {/* polvo del portazo */}
            {[[18, -1], [102, 1]].map(([x, dir]) => (
              <g key={x} className="ch-dust" style={{ "--dir": dir } as CSSProperties}>
                <circle cx={x} cy="101" r="4" fill="#a9abb5" />
                <circle cx={x + dir * 7} cy="104" r="2.8" fill="#a9abb5" />
              </g>
            ))}
          </>
        )}

        {view === "ready" && [[18, -1], [102, 1]].map(([x, dir]) => (
          <g key={x} className="ch-dust" style={{ "--dir": dir } as CSSProperties}>
            <circle cx={x} cy="103" r="4" fill="#ffd08a" />
            <circle cx={x + dir * 7} cy="105" r="2.5" fill="#ffd08a" />
          </g>
        ))}

        {view === "opening" && (
          <>
            <circle className="ch-flash" cx="60" cy="52" r="42" fill="#fff3c4" stroke="#ffd76a" strokeWidth="5" />
          </>
        )}

        {(opened || view === "ready") && STARS.map(([x, y, r]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${r / 10})`}>
            <g className="ch-star-pop"><path className="chest-star" d={STAR} fill={view === "ready" ? "#ffc53d" : "#ffe08a"} /></g>
          </g>
        ))}

        {view === "opening" && xp != null && (
          <text className="ch-xp" x="60" y="-6" textAnchor="middle">+{xp} XP</text>
        )}
      </g>
    </svg>
  );
}
