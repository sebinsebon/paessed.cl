"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, ChevronLeft, Compass, X } from "lucide-react";
import { placeMobileGuide } from "./mobile-guide";
import { useSyncIdentity } from "./use-sync-identity";

type Point = [selector:string,title:string,detail:string];
const pages:Record<string,{name:string;ready:string;points:Point[]}> = {
  inicio:{name:"Inicio",ready:"#tour-mission[aria-busy=false]",points:[
    [".study-side nav,.study-mobile","Elige cómo estudiar","Aprender propone una ruta. En Práctica libre eliges los temas. En Ensayos puedes resolver una prueba completa. El punto naranja indica qué secciones te quedan por descubrir."],
    ["#tour-mission:has(.home-stage)","Tu próxima sesión","Aquí aparece el tema que sigue y cuánto te falta para abrir el cofre. Entra en Ver mi ruta para retomarla."],
    ["#tour-mission:not(:has(.home-stage))","Tu punto de partida","El diagnóstico tiene 16 preguntas sin límite de tiempo. Puedes pausarlo y volver aquí para continuar. También puedes explorar Práctica libre y Ensayos desde ahora."],
    ["#tour-domains","Lee tu avance","La línea discontinua cuenta respuestas hasta llegar a 15 por eje. Después aparece tu porcentaje. Abre un eje para revisar sus temas."],
    [".study-shortcuts","Accesos directos","Abre Práctica libre para elegir temas o Ensayos para resolver una prueba completa. Puedes volver a Inicio desde el menú."],
    ["#tour-progress","Tu semana","Las barras cuentan sesiones terminadas. Abre el calendario para explorar meses anteriores o pulsa Meta diaria para cambiarla."],
    [".study-counts","Racha y experiencia","Completa una sesión al día para mantener la racha. Ganas XP al practicar en tu ruta y al abrir cofres. Aquí también puedes ir a tu perfil."],
    [".study-top button:last-child","Claro u oscuro","Cambia el tema de la app aquí. La hoja de preguntas tiene su propia opción de apariencia."],
    [".demo-toggle","Explora con datos de ejemplo","Modo demo te deja probar sesiones y abrir un cofre. Sal de la demo para recuperar tu perfil."],
    [".study-user,.study-mobile a:last-child","Tu perfil","Aquí puedes cambiar tu meta, revisar tus resultados y guardar una copia de tus datos. Vuelve a Guía rápida en cualquier sección para repetir su recorrido."]
  ]},
  setup:{name:"Aprender",ready:".study-setup",points:[
    [".study-setup fieldset","Elige tu ritmo","Cada sesión tiene cinco preguntas. Marca una, dos o tres sesiones al día. Puedes cambiar esta meta más adelante."],
    [".route-preview","Un tramo de siete sesiones","Los números en naranja representan tu meta diaria. Al terminar las siete sesiones se desbloquea un cofre."],
    [".study-setup .study-cta","Prepara tu ruta","Responde el diagnóstico para elegir los primeros temas. Cuando vuelvas te mostraremos cómo recorrer el tramo."]
  ]},
  aprender:{name:"Aprender",ready:".leg-title",points:[
    [".leg-title","Tu tramo","Cada segmento representa una sesión. El verde indica lo completado y el naranja señala dónde continuar."],
    ["[data-testid=learning-route-node][data-state=current]","Abre la sesión naranja","Son cinco preguntas. Al terminar, revisa los errores para cerrar la sesión. Cada respuesta original válida sin ayuda suma 5 XP."],
    ["[aria-label=Calibración]","Cómo se eligen los temas","Aquí puedes ver los porcentajes de cada eje y consultar cómo alternamos repaso y refuerzo."],
    ["[data-guide=goal]","Tu objetivo de hoy","Elige cuántas sesiones quieres terminar al día. Si ya empezaste a estudiar, el nuevo objetivo puede aplicarse mañana."],
    [".session-history","Vuelve a tus resultados","Despliega Historial y elige una sesión para revisar la fecha, los aciertos y la experiencia que ganaste."],
    [".waiting-chest","Tienes un cofre pendiente","Puedes recogerlo aquí sin regresar al tramo anterior. Los XP del sobre se suman una sola vez."],
    [".end-chest","Abre tu recompensa","Completa siete sesiones. Gira la rueda, elige un sobre y desliza de lado a lado por el sello para descubrir tu carta de XP."],
    [".leg-nav","Explora otros tramos","Anterior y Siguiente mantienen tu posición. Las sesiones futuras pueden cambiar según tus respuestas."]
  ]},
  playground:{name:"Práctica libre",ready:".topic-board",points:[
    [".topic-board>header","Prepara una práctica","Empiezas con todos los temas seleccionados. Pulsa Limpiar si prefieres elegir solo algunos."],
    [".topic-board section","Combina temas","Pulsa el nombre del eje para seleccionar el grupo completo o marca temas individuales. Solo este eje quita los demás."],
    ["#playground-start-year","Filtra por año","Elige un año para limitar el banco. El número de preguntas disponibles se actualiza al cambiar los filtros."],
    ["#practice-source","Elige un ensayo","Puedes practicar con una sola prueba del catálogo o con una que hayas importado."],
    [".practice-form>button[aria-pressed]","Practica tus guardadas","Usa el marcador del visor para guardar una pregunta. Activa este filtro cuando quieras volver a resolverla."],
    ["[aria-controls=playground-advanced-setup]","Elige preguntas concretas","En Ajustes avanzados puedes buscar por texto o número y mezclar preguntas de varios ensayos."],
    [".practice-form>div:last-child","Comienza cuando quieras","Las preguntas aparecen en orden aleatorio. Comprueba tu respuesta antes de pasar a la siguiente. Si hay una sesión guardada también puedes retomarla."]
  ]},
  ensayos:{name:"Ensayos",ready:"#exam-search",points:[
    ["[aria-label='Origen de ensayos']","Dos bibliotecas","Catálogo contiene las pruebas disponibles. En Importados encontrarás los archivos que agregaste en este navegador."],
    ["main header button","Importa tu prueba","Abre el importador para seleccionar un archivo .paessed y revisar su contenido."],
    ["[aria-label='Buscar y ordenar ensayos']","Encuentra una prueba","Busca por nombre o año y ordena por fecha, nombre o cantidad de aciertos."],
    [".exam-line","Revisa antes de empezar","Detalles muestra el mapa de preguntas. Con Practicar empiezas la prueba y con Continuar recuperas tus respuestas."],
    [".exam-line a, #exam-source-default","Mientras respondes","El mapa del visor te permite saltar entre preguntas. Usa el marcador para volver a las que quieras revisar. Entrega desde el menú cuando hayas terminado."],
    ["[aria-label='Paginación de ensayos']","Más ensayos","Usa las flechas para ver la siguiente página de resultados."]
  ]},
  perfil:{name:"Perfil",ready:"[aria-label='Secciones del perfil']",points:[
    ["[aria-label='Tu actividad']","Tu actividad","Los XP incluyen las recompensas que abriste. Las sesiones completadas cuentan tu avance en Aprender."],
    ["#meta","Ajusta tu meta","Selecciona cuántas sesiones quieres completar por día. Cada una incluye cinco preguntas."],
    ["nav[aria-label='Secciones del perfil'] a:nth-child(2)","Ajustes","Aquí puedes elegir la apariencia de Paessed y consultar la información de tu perfil."],
    ["nav[aria-label='Secciones del perfil'] a:last-child","Datos locales","Revisa el espacio ocupado y descarga un respaldo antes de cambiar de navegador. También puedes restaurarlo desde aquí."]
  ]}
};

function visible(selector:string){
  return Array.from(document.querySelectorAll<HTMLElement>(selector)).find(el=>el.getClientRects().length&&!el.closest("[inert]"));
}

const prefix="paessed:guide:3:";
function seen(id:string){try{return !!localStorage.getItem(prefix+id)}catch{return false}}

export function StudyGuide({request}:{request:number}){
  const path=usePathname();
  const identity=useSyncIdentity();
  const key=path.split("/").at(-1)!;
  const last=useRef(request);
  const [tour,setTour]=useState<{key:string;points:Point[]}|null>(null);
  const [step,setStep]=useState(0);
  useEffect(()=>{
    if(!pages[key] || identity.status!=="verified")return;
    const manual=request!==last.current;
    // A first-visit hint must not steal a tap from a student already navigating.
    let interacted=false;
    const onInteraction=()=>{interacted=true};
    document.addEventListener("pointerdown",onInteraction,true);
    document.addEventListener("keydown",onInteraction,true);
    let timer=0;
    const tryOpen=()=>{
      const id=key==="aprender" && visible(".study-setup")?"setup":key;
      const page=pages[id];
      if(!visible(page.ready)||document.querySelector("dialog[open]"))return;
      clearTimeout(timer);
      timer=window.setTimeout(()=>{
        if(!visible(page.ready)||document.querySelector("dialog[open]"))return;
        observer.disconnect();
        last.current=request;
        const mark=(k:string)=>{try{localStorage.setItem(prefix+k,"1")}catch{}};
        const first=!seen(id);
        mark(id);
        document.querySelectorAll(".study-side nav a,.study-mobile a,.study-user").forEach(link=>{
          const mode=link.getAttribute("href")?.split("/").at(-1)??"";
          link.toggleAttribute("data-new",mode!==key&&!seen(mode)&&!(mode==="aprender"&&seen("setup")));
        });
        const resuming=id==="inicio" && visible("#tour-mission[data-resuming=true]");
        if(!manual&&(window.matchMedia("(max-width:1023px)").matches||interacted||resuming||!first||seen("skip")))return;
        const points=page.points.filter(([selector])=>visible(selector));
        if(points.length){setStep(0);setTour({key:id,points})}
      },manual?0:350);
    };
    const observer=new MutationObserver(tryOpen);
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-busy","open"]});
    tryOpen();
    return ()=>{
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("pointerdown",onInteraction,true);
      document.removeEventListener("keydown",onInteraction,true);
    };
  },[path,key,request,identity.status]);
  // Never retain a blocking top-layer dialog while the workspace is hidden.
  useLayoutEffect(()=>{if(identity.status!=="verified")setTour(null)},[identity.status]);
  if(!tour||identity.status!=="verified")return null;
  return <Walk points={tour.points} name={pages[tour.key].name} step={step} go={setStep} close={()=>setTour(null)}/>;
}

function Walk({points,name,step,go,close}:{points:Point[];name:string;step:number;go:(n:number)=>void;close:()=>void}){
  const [selector,title,body]=points[step];
  const dialog=useRef<HTMLDialogElement>(null);
  const card=useRef<HTMLElement>(null);
  const ring=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const el=dialog.current!,before=window.scrollY;
    const previous=document.documentElement.style.overflow;
    document.documentElement.style.overflow="hidden";
    el.showModal();
    return ()=>{document.documentElement.style.overflow=previous;el.close();window.scrollTo({top:before,behavior:"instant"})};
  },[]);
  useLayoutEffect(()=>{
    const target=visible(selector);
    const box=card.current!, frame=ring.current!;
    if(!target){if(step+1<points.length)go(step+1);else close();return}
    box.scrollTop=0;
    const layout=()=>{
      if (window.matchMedia("(max-width:1023px)").matches) {
        const scroll = target.closest(".study-mobile") ? null : document.scrollingElement;
        const focus = placeMobileGuide(target, box, scroll);
        Object.assign(box.style,{left:(innerWidth-box.offsetWidth)/2+"px",top:focus.cardTop+"px"});
        Object.assign(frame.style,{left:focus.left+"px",top:focus.top+"px",width:focus.right-focus.left+"px",height:focus.bottom-focus.top+"px"});
        return;
      }
      const r=target.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;
      const gap=21;
      let x=Math.max(14,Math.min(innerWidth-w-14,r.left+(r.width-w)/2)),y=r.bottom+gap;
      if(r.right+w+gap<innerWidth-12){x=r.right+gap;y=r.top+(r.height-h)/2}
      else if(r.left>w+gap+12){x=r.left-w-gap;y=r.top+(r.height-h)/2}
      else if(y+h>innerHeight-12 && r.top>innerHeight-r.bottom)y=r.top-h-gap;
      Object.assign(box.style,{left:x+"px",top:Math.max(12,Math.min(innerHeight-h-12,y))+"px"});
      Object.assign(frame.style,{left:r.left-6+"px",top:r.top-6+"px",width:r.width+12+"px",height:r.height+12+"px"});
    };
    const rect=target.getBoundingClientRect();
    if(innerWidth>=1024 && (rect.top<10||rect.bottom>innerHeight-15))target.scrollIntoView({block:"center",behavior:"instant"});
    box.focus({preventScroll:true});
    layout();
    const resize=new ResizeObserver(layout);resize.observe(box);resize.observe(target);
    window.addEventListener("resize",layout);window.addEventListener("scroll",layout,true);
    return ()=>{resize.disconnect();window.removeEventListener("resize",layout);window.removeEventListener("scroll",layout,true)};
  },[selector,step,points]);
  const last=step===points.length-1;
  function next(){if(last)close();else go(step+1)}
  return <dialog className="walk" ref={dialog} onCancel={close} aria-labelledby="walk-title"
    onKeyDown={e=>{if(e.key==="ArrowRight")next();if(e.key==="ArrowLeft"&&step>0)go(step-1)}}>
    <div className="guide-ring" ref={ring}/>
    <article ref={card} tabIndex={-1}>
      <header><Compass size={16}/>{name}<span>{step+1} / {points.length}</span><button onClick={close} aria-label="Cerrar guía"><X size={17}/></button></header>
      <div className="guide-steps">{points.map(([,label],i)=><button key={label} title={label} aria-label={label} aria-current={i===step?"step":undefined} data-done={i<=step} onClick={()=>go(i)}/>)}</div>
      <section key={selector} aria-live="polite"><h2 id="walk-title">{title}</h2><p>{body}</p></section>
      <footer><button onClick={close}>Omitir</button>
        {step>0&&<button aria-label="Anterior" onClick={()=>go(step-1)}><ChevronLeft size={18}/></button>}
        <button className="tactile-primary" onClick={next}>{last?"Entendido":"Siguiente"}{last&&<Check size={15}/>}</button>
      </footer>
      <label><input type="checkbox" defaultChecked={seen("skip")} onChange={e=>{try{if(e.target.checked)localStorage.setItem(prefix+"skip","1");else localStorage.removeItem(prefix+"skip")}catch{}}}/>Mostrar las guías solo cuando las pida</label>
    </article>
  </dialog>;
}
