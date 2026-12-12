export function Chest({ earned }: {earned:boolean}) {
  return <svg aria-hidden="true" viewBox="0 0 80 68" width="65" height="56" className={earned?"chest earned":"chest"}>
    <g stroke="#422716" strokeWidth="3" strokeLinejoin="round">
      <path fill="#b9521b" d="M8 31h64v26l-6 6H14l-6-6z"/>
      <path fill="#f78723" d="M8 32V21q0-11 11-11h42q11 0 11 11v11z"/>
      <path fill="#ffce57" d="M14 11h8v48h-8zm44 0h8v48h-8z"/>
      <path fill="#ffce57" d="M6 28h68v9H6z"/>
      <path fill="#ffe49a" d="M30 26h20v16l-10 6-10-6z"/>
      <path d="M40 33v7" strokeWidth="5" strokeLinecap="round"/>
    </g>
    {earned && <path d="M66 0l3 8 9 3-9 3-3 8-3-8-9-3 9-3z" fill="#ffe490"/>}
  </svg>;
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
