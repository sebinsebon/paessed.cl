import { useId } from "react";

export function Chest({ earned, opening = false }: { earned: boolean; opening?: boolean }) {
  const id = useId();
  const orange = `url(#${id}-orange)`;
  const gold = `url(#${id}-gold)`;
  return (
    <svg aria-hidden="true" viewBox="0 0 160 144" width="65" height="56"
      className={earned ? "chest earned" : "chest"} data-opening={opening}>
      <defs>
        <linearGradient id={`${id}-orange`} x2="0" y2="1">
          <stop stopColor="#ffb352"/>
          <stop offset=".5" stopColor="#ff8a1c"/>
          <stop offset="1" stopColor="#e86608"/>
        </linearGradient>
        <linearGradient id={`${id}-gold`} x2=".25" y2="1">
          <stop stopColor="#fff5ac"/>
          <stop offset=".48" stopColor="#ffdb53"/>
          <stop offset="1" stopColor="#ffae0b"/>
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#fff6ac"/>
          <stop offset="1" stopColor="#ffb72b" stopOpacity="0"/>
        </radialGradient>
        <g id={`${id}-coin`}>
          <circle r="16" cy="2" fill="#f39308"/>
          <circle r="16" fill={gold}/>
          <circle r="12" fill="none" stroke="#f8b522" strokeWidth="1.5"/>
          <path d="M2-10-7 2h6l-1 8L7-2H1z" fill="#d9890d"/>
        </g>
      </defs>
      <ellipse cx="80" cy="129" rx="55" ry="6" fill="#140b04" opacity=".18"/>
      <g className="chest-body">
        <g className="chest-inside">
          <path fill={orange} d="M31 76l5-43Q39 9 62 9h36q23 0 26 24l5 43Z"/>
          <path fill="#963b09" d="M41 74l4-39q2-15 18-15h34q16 0 18 15l4 39Z"/>
        </g>
        <g className="chest-loot">
          <ellipse cx="80" cy="63" rx="77" ry="60" fill={`url(#${id}-glow)`}/>
          <use href={`#${id}-coin`} transform="translate(59 70) rotate(-28)"/>
          <use href={`#${id}-coin`} transform="translate(98 64) rotate(30)"/>
          <use href={`#${id}-coin`} transform="translate(77 61) rotate(8)"/>
          <use href={`#${id}-coin`} transform="translate(90 80) rotate(-20)"/>
        </g>
        <g className="chest-lid">
          <path fill={orange} d="M28 75V52q0-24 24-24h56q24 0 24 24v23Z"/>
          <path fill="#ffe3a2" d="M43 75V29l12-1v47zm62 0V28l12 1v46z"/>
          <path d="M36 50Q39 35 54 35h25" stroke="#fff" opacity=".48" strokeWidth="5" fill="none" strokeLinecap="round"/>
        </g>
        <path fill={orange} d="M28 72h104v39q0 16-16 16H44q-16 0-16-16Z"/>
        <path fill="#ffe3a2" d="M43 76h12v51H43zm62 0h12v51h-12z"/>
        <path fill="#af4309" opacity=".21" d="M28 78h104v7H28z"/>
        <rect x="23" y="69" width="114" height="13" rx="5" fill="#ffcd72"/>
        <rect x="23" y="69" width="114" height="8" rx="4" fill="#fff0b7"/>
        <rect x="65" y="63" width="30" height="34" rx="7" fill={gold}/>
        <path fill="#793507" d="M83 67 70 82h8l-2 11 14-16h-8z"/>
        <path className="chest-stars" fill="#ffe495" d="M19 29q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10M139 9q1 11 12 12-11 1-12 12-1-11-12-12 11-1 12-12M35 4q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6"/>
      </g>
    </svg>
  );
}

export function Medal({block}:{block:number}) {
  return <div className="medal" title={`Tramo ${block} completado`}>
    <svg viewBox="0 0 88 104" width="88" aria-hidden="true">
      <path fill="#c95c20" d="M19 52h50l7 49-32-15-32 15z"/>
      <path fill="#fa8731" d="M26 50h36l6 41-24-13-24 13z"/>
      <path d="M44 3 80 23V64L44 84 8 64V23Z" fill="#f2a330" stroke="#ffe39d" strokeWidth="5"/>
      <circle cx="44" cy="43" r="28" fill="#402917" stroke="#ffcc58" strokeWidth="3"/>
      <text textAnchor="middle" x="44" y="52" fontSize="26" fontWeight="800" fill="#ffdc83">{block}</text>
    </svg>
    Medalla del tramo {block}
  </div>
}
