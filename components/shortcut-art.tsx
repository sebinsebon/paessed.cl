import type { CSSProperties } from "react";

/* Dibujos de los accesos del Inicio. El grupo «art-extra» se oculta en tarjetas angostas. */
/* Lugar en reposo de cada ficha. La caída parte de aquí (ver app/shortcut-motion.css). */
const tiles = [
  { x: 52, y: 44, turn: 0, color: "#6a9fe8", icon: "M-3-11l-3 22M7-11l-3 22M-9-4h21M-12 5h21" },
  { x: 100, y: 72, turn: 8, color: "#b295e8", icon: "M9-11H-9L2 0l-11 11H9" },
  { x: 140, y: 34, turn: 14, color: "#57b99a", icon: "M0-11l12 21h-24Z" },
  { x: 151, y: 85, turn: -8, color: "#e3a24c", icon: "M-9 10V1M0 10v-20M9 10V-4" },
];
/* La ficha que elige el mouse. */
const chosen = tiles[1];
const signs = [
  ["π", -62, 40, 26, -10], ["√x", -18, 84, 22, 8], ["x²", 6, 30, 18, -6], ["%", -52, 92, 17, 12],
] as const;

export function PracticeArt() {
  return <svg aria-hidden="true" viewBox="-90 0 270 110" className="shortcut-art art-color art-practice">
    {/* Adornos de fondo: en gris y tenues, para que manden las fichas. */}
    <g className="art-extra" opacity=".42">
      <path d="M-80 70Q-45 20-8 56T46 92" strokeDasharray="4 6"/>
      <circle cx="-30" cy="24" r="11"/>
      <path d="M-82 14h12M-76 8v12M20 58l10 10M30 58l-10 10"/>
      {signs.map(([text, x, y, size, turn]) => <text key={text} x={x} y={y} fontSize={size} transform={`rotate(${turn} ${x} ${y})`}
        fill="currentColor" stroke="none" fontStyle="italic" fontFamily="serif">{text}</text>)}
    </g>
    <g opacity=".42">
      <circle cx="70" cy="16" r="3" fill="currentColor" stroke="none"/>
      <circle cx="66" cy="96" r="5"/>
      <path d="M110 22h10M115 17v10"/>
    </g>
    {tiles.map(({ x, y, turn, color, icon }, index) => <g key={color} transform={`translate(${x} ${y})`}>
      <g className={`tile tile-${index}`}>
        <g className={`over over-${index}`} stroke={color}>
          <g transform={`rotate(${turn})`}>
            <rect x="-22" y="-22" width="44" height="44" rx="12" fill="var(--surface-raised)" stroke="none"/>
            <rect x="-22" y="-22" width="44" height="44" rx="12" fill={color} fillOpacity=".16"/>
            <path d={icon} strokeWidth="2.6"/>
          </g>
        </g>
      </g>
    </g>)}
    <rect className="flood" x="-22" y="-22" width="44" height="44" rx="12" fill={chosen.color} stroke="none"/>
    <path className="flood-icon" d={chosen.icon} stroke="#17131f" strokeWidth="2.6" strokeLinecap="round"/>
    <g className="cursor">
      <path d="M0 0v19l5-4.5 3.5 8 4-1.8-3.5-7.7h7Z" fill="#fff" stroke="#1b1b1d" strokeWidth="1.4" strokeLinejoin="round"/>
    </g>
  </svg>;
}

const marks = ["#57b99a", "#57b99a", "#ef6b63", "#57b99a"];

export function ExamArt() {
  return <svg aria-hidden="true" viewBox="-70 0 250 110" className="shortcut-art art-color art-exam" strokeLinejoin="round">
    <g className="sheet">
    <g transform="rotate(14 92 55)">
      <rect x="32" y="24" width="86" height="98" rx="9"/>
      <rect x="49" y="12" width="86" height="106" rx="9" fill="var(--surface-raised)"/>
      <path d="M62 27h40" strokeWidth="4" strokeLinecap="round"/>
      {[43, 62, 81, 100].map((y, row) => <g key={y}>{[0, 1, 2, 3].map(column => {
        const picked = column === [1, 3, 0, 2][row];
        return <g key={column}>
          <circle cx={64 + column * 18} cy={y} r="5"/>
          {picked && <circle className={`mark mark-${row}`} cx={64 + column * 18} cy={y} r="5" fill={marks[row]} stroke={marks[row]}/>}
        </g>;
      })}</g>)}
    </g>
    </g>
    {/* Goma y lápiz con volumen: caras en tres tonos, virola, punta y sombra. */}
    <g className="art-extra tools" stroke="none">
      <g transform="translate(-5 98) rotate(8)">
        <ellipse cx="3" cy="11" rx="22" ry="4" fill="#000" opacity=".12"/>
        <path d="M-18-8l5-5h32l-5 5Z" fill="#f4a29b"/><path d="M14-8l5-5v14l-5 5Z" fill="#b9534f"/>
        <rect x="-18" y="-8" width="32" height="14" fill="#e0756f"/>
        <path d="M-6-8l5-5h12L6-8Z" fill="#8fb4ee"/><rect x="-6" y="-8" width="12" height="14" fill="#5b86cf"/>
      </g>
    </g>
    <g className="pen">
      <path className="pen-shadow" d="M0 0L-12 3L-66 45L-59 54L-5 12Z" fill="#000" opacity=".08"/>
      <g className="tools" stroke="none">
        <g transform="rotate(142)">
          <path d="M0 0L14-7.5V7.5Z" fill="#e8c393"/><path d="M0 0L14 2.5V7.5Z" fill="#c99a66"/>
          <path d="M0 0L5-2.7V2.7Z" fill="#3a3a40"/>
          <path d="M14-7.5H62V-2.5H14Z" fill="#ffd46b"/><path d="M14-2.5H62V2.5H14Z" fill="#f2ae3c"/><path d="M14 2.5H62V7.5H14Z" fill="#c9822a"/>
          <rect x="62" y="-7.5" width="10" height="15" fill="#c9ccd4"/><path d="M65-7.5v15M69-7.5v15" stroke="#878b95" strokeWidth="1.2"/>
          <path d="M72-7.5h5a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5h-5Z" fill="#e0756f"/>
        </g>
      </g>
    </g>
  </svg>;
}
