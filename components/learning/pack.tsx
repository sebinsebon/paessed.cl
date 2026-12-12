"use client";

import { useEffect, useState } from "react";
import { Zap, X } from "lucide-react";
import { Modal } from "../modal";
import type { LearningState } from "@/lib/learning/types";

const values = [10, 20, 30];
export const rewardEvent = "paessed-reward";
export function rewardKey(state:LearningState, block:number) {
  return `paessed-pack:${state.learnerId}:${block}:${state.nodes[block*7-1]?.completedAt}`;
}
export function prize(key:string) {
  try {
    const n = Number(localStorage.getItem(key));
    return values.includes(n) ? n : 0;
  } catch { return 0; }
}
export function bonus(state:LearningState) {
  return state.nodes.reduce((sum,node)=>node.completedAt && (node.position+1)%7===0
    ? sum + prize(rewardKey(state,(node.position+1)/7)) : sum,0);
}

export function Pack({storage,block,demo,close}:{storage:string;block:number;demo:boolean;close:()=>void}) {
  const [index,choose] = useState(-1);
  const [xp,setXp] = useState(()=>prize(storage));
  const [opening,setOpening] = useState(false);
  const [error,setError] = useState(false);
  useEffect(()=>{
    if(!opening) return;
    const timer=setTimeout(()=>setOpening(false),matchMedia("(prefers-reduced-motion: reduce)").matches?0:950);
    return ()=>clearTimeout(timer);
  },[opening]);
  function open() {
    if(index<0 || opening) return;
    try {
      const amount=prize(storage) || values[Math.floor(Math.random()*values.length)];
      localStorage.setItem(storage,String(amount));
      window.dispatchEvent(new Event(rewardEvent));
      setXp(amount);
      setOpening(true);
    } catch { setError(true); }
  }
  const revealed=xp>0 && !opening;
  return <Modal labelledBy="pack-title" onDismiss={close}>
    <div className="pack-body">
      <button className="pack-close" onClick={close} aria-label="Cerrar"><X size={20}/></button>
      <small>TRAMO {block} COMPLETADO</small>
      <h2 id="pack-title" tabIndex={-1}>{revealed?"Recompensa obtenida":"Elige un sobre"}</h2>
      {revealed ? <div aria-live="polite" className="xp-result">
        <div><Zap size={56} fill="currentColor"/><strong>+{xp} XP</strong></div>
      </div> : <div className="pack-deck" data-opening={opening}>
        {["Cumbre","Órbita","Ola"].map((label,i)=><button key={i} aria-label={label} aria-pressed={i===index}
          disabled={opening} onClick={()=>choose(i)}>
          <i/><svg viewBox="0 0 110 120" fill="none" aria-hidden="true">
            {Array.from({length:10},(_,j)=>i===0?
              <path key={j} d={`M-5 ${90+j*5}L50 ${15+j*6}L115 ${100+j*4}`}/> : i===1?
              <ellipse key={j} cx="55" cy="60" rx="25" ry="52" transform={`rotate(${j*18} 55 60)`}/>:
              <path key={j} d={`M-5 ${40+j*6}Q25 ${100+j*5} 55 ${45+j*6}T115 ${50+j*6}`}/>)}
          </svg><b>{label}</b>
        </button>)}
      </div>}
      {error && <p role="alert">No se pudo guardar la recompensa.</p>}
      {revealed ? <><button className="tactile-primary study-cta" onClick={close}>Continuar</button>
        {demo && <button className="replay" onClick={()=>{setXp(0);choose(-1)}}>Repetir animación sin sumar XP</button>}</> :
        <button className="tactile-primary study-cta" disabled={index<0||opening} onClick={open}>{opening?"Abriendo…":"Abrir sobre"}</button>}
    </div>
  </Modal>;
}
