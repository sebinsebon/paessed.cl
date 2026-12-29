"use client";

import { useRef, useEffect, useState, type CSSProperties, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Rotate3D, Zap, X } from "lucide-react";
import { Chest } from "./reward";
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

function tilt(event:PointerEvent<HTMLElement>) {
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el=event.currentTarget, rect=el.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width, y=(event.clientY-rect.top)/rect.height;
  el.style.setProperty("--x",x*100+"%");
  el.style.setProperty("--y",y*100+"%");
  el.style.setProperty("--rx",(0.5-y)*26+"deg");
  el.style.setProperty("--ry",(x-0.5)*30+"deg");
}

function ExperienceCard({xp,block}:{xp:number;block:number}) {
  const [back,flip]=useState(false);
  const card=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    let active=true,dispose:(()=>void)|undefined;
    import("./holo-card").then(({mountHolo})=>{
      if(active && card.current)dispose=mountHolo(card.current,xp,block);
    }).catch(()=>{/* Keep the CSS card when WebGL is unavailable. */});
    return ()=>{active=false;dispose?.()};
  },[xp,block]);
  return <div className="xp-result" data-xp={xp} aria-live="polite">
    <aside aria-hidden="true">{Array.from({length:xp*2},(_,i)=><i key={i} style={{
      "--angle":i*137.5+"deg","--reach":(105+(i*47)%118)+"px",animationDelay:(i%8)*.045+"s"
    } as CSSProperties}/>)}</aside>
    <button ref={card} className="collectible" aria-label={`+${xp} XP, girar carta`} aria-pressed={back}
      onClick={()=>flip(!back)} onPointerMove={e=>{if(!e.currentTarget.dataset.live)tilt(e)}} onPointerLeave={e=>e.currentTarget.removeAttribute("style")}>
      <span className="card-spin">
        <span className="card-face">
          <img src="/paessed-logo-dark.svg" alt=""/>
          <svg className="orbit" viewBox="-70 -70 140 140" aria-hidden="true">
            {Array.from({length:12},(_,i)=><ellipse key={i} rx="29" ry="64" transform={`rotate(${15*i})`}/>)}
          </svg>
          <Zap size={50} fill="currentColor"/><strong>+{xp} XP</strong>
          <small>Tramo {block}</small>
        </span>
        <span className="card-face reverse"><img src="/paessed-logo-dark.svg" alt="Paessed"/>Tramo {block}<b>7 / 7</b>sesiones completas</span>
      </span>
    </button>
  </div>
}

function Carousel({open,opening}:{open:()=>void;opening:boolean}){
  const mount=useRef<HTMLDivElement>(null);
  const wheelRef=useRef<ReturnType<typeof import("./foil").wheel>|null>(null);
  const [focused,setFocused]=useState(false);
  const [number,select]=useState(0);
  const [fallback,setFallback]=useState(false);
  const [ready,setReady]=useState(false);
  const reward=useRef(open);reward.current=open;
  useEffect(()=>{
    let live=true;
    import("./foil").then(({wheel})=>{
      if(!live||!mount.current)return;
      const control=wheel(mount.current,select,()=>setFocused(true));
      control.reward(()=>reward.current());
      wheelRef.current=control;
      setReady(true);
    }).catch(()=>{if(live)setFallback(true)});
    return ()=>{live=false;wheelRef.current?.dispose();wheelRef.current=null};
  },[]);
  return <>
    <div className="chest-intro"><Chest state="opening" /></div>
    <h2 id="pack-title" tabIndex={-1}>{opening?"Recompensa":focused?"Corta el sello de lado a lado":"Elige tu sobre"}</h2>
    <div className="foil-wheel" data-focus={focused} data-opening={opening} ref={mount}>
      {focused&&!opening&&<span className="rip-guide"/>}
      {fallback&&<button className="plain-foil" onClick={open}><img src="/paessed-logo-dark.svg" alt="Paessed"/><Zap/>Abrir sobre</button>}
    </div>
    {!fallback&&<div className="wheel-controls" inert={opening || !ready}>
      {focused?<><button onClick={()=>{wheelRef.current?.back();setFocused(false)}}>Volver</button>
      <button onClick={()=>wheelRef.current?.flip()}><Rotate3D size={18}/>Girar sobre</button>
      <button onClick={()=>wheelRef.current?.finish()}>Abrir sin deslizar</button></>:
      <><button aria-label="Sobre anterior" onClick={()=>wheelRef.current?.move(-1)}><ChevronLeft/></button>
      <button className="tactile-primary" onClick={()=>wheelRef.current?.choose()}>Elegir sobre {number+1}</button>
      <button aria-label="Sobre siguiente" onClick={()=>wheelRef.current?.move(1)}><ChevronRight/></button>
      <button aria-label="Girar sobre" title="Girar sobre" onClick={()=>wheelRef.current?.flip()}><Rotate3D/></button></>}
    </div>}
  </>
}

export function Pack({storage,block,demo,close}:{storage:string;block:number;demo:boolean;close:()=>void}) {

  const [xp,setXp] = useState(()=>prize(storage));
  const [opening,setOpening] = useState(false);
  const [error,setError] = useState(false);
  useEffect(()=>{
    if(!opening) return;
    const timer=setTimeout(()=>setOpening(false),matchMedia("(prefers-reduced-motion: reduce)").matches?0:910);
    return ()=>clearTimeout(timer);
  },[opening]);
  function open() {
    if(opening) return;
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
      {revealed ? <><h2 id="pack-title" tabIndex={-1}>Recompensa obtenida</h2><ExperienceCard xp={xp} block={block}/></> : <Carousel open={open} opening={opening}/>}
      {error && <p role="alert">No se pudo guardar la recompensa.</p>}
      {revealed ? <><button className="tactile-primary study-cta" onClick={close}>Continuar</button>
        {demo && <button className="replay" onClick={()=>{setXp(0)}}>Repetir animación sin sumar XP</button>}</> : null}
    </div>
  </Modal>;
}
