export { Chest } from "./chest";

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
