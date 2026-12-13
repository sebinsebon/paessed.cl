import * as T from "three";

export const count=12;
const step=Math.PI*2/count;
const clamp=T.MathUtils.clamp;

// Printed layer, foil creases and heat-sealed ends have different reflectivity.
function print(logo:HTMLImageElement,back=false){
  const canvas=document.createElement("canvas");
  canvas.width=768;canvas.height=1200;
  const g=canvas.getContext("2d")!;
  const base=g.createLinearGradient(0,0,760,1200);
  ["#11141b","#444951","#14151c","#272a32","#101219"].forEach((c,i)=>base.addColorStop(i/4,c));
  g.fillStyle=base;g.fillRect(0,0,768,1200);
  function band(y:number,width:number,color:string){
    g.fillStyle=color;g.beginPath();g.moveTo(0,y);g.lineTo(768,y-390);g.lineTo(768,y+width-390);g.lineTo(0,y+width);g.fill();
  }
  if(!back){
    for(let i=0;i<56;i++)band(270+i*19,2,"#ffffff23");
    band(805,250,"#ff7210");band(1066,16,"#ffb42a");band(772,9,"#f8e7bf");
    g.save();g.translate(384,631);
    for(let i=0;i<25;i++){
      g.rotate(.12566);g.strokeStyle="#fff8df86";g.lineWidth=2;
      g.beginPath();g.ellipse(0,0,180,328,0,0,7);g.stroke();
    }
    g.shadowBlur=30;g.shadowColor="#170c04";
    const bolt=new Path2D("M44 -263 L-175 36 L-26 36 L-74 255 L179 -66 L28 -66 Z");
    g.lineWidth=24;g.lineJoin="round";g.strokeStyle="#20232b";g.stroke(bolt);
    const gold=g.createLinearGradient(-100,-220,100,250);
    ["#fff8d2","#ffbf37","#fff5c8","#ff8e09"].forEach((c,i)=>gold.addColorStop(i/3,c));
    g.fillStyle=gold;g.fill(bolt);g.restore();
    if(logo.naturalWidth)g.drawImage(logo,82,191,604,111);
    g.fillStyle="#fff";g.textAlign="center";g.font="800 47px Arial";g.fillText("MATEMÁTICA   M1",384,1000);
    g.font="bold 24px Arial";g.fillText("1   C A R T A   D E   E X P E R I E N C I A",384,1060);
  }else{
    if(logo.naturalWidth)g.drawImage(logo,48,204,255,47);
    g.fillStyle="#ccc";g.font="bold 24px Arial";g.fillText("PAES   /   M1",475,240);
    for(let i=0;i<14;i++)g.fillRect(54,365+i*23,i%4===3?185:268,4);
    g.fillStyle="#eee";g.fillRect(445,800,253,138);
    for(let i=0;i<70;i++){g.fillStyle="#101010";g.fillRect(459+i*3.2,816,1+Math.sin(i*13)*1.3,99)}
    g.fillStyle="#999";g.fillRect(359,0,51,1200);g.fillStyle="#333";g.fillRect(367,0,39,1200);
  }
  const foil=g.createLinearGradient(0,0,768,0);
  [0,.025,.06,.12,.18,.38,.62,.85,.92,.97,1].forEach((v,i)=>foil.addColorStop(v,["#000a","#fff6","#0004","#fff2","#0000","#fff1","#0001","#fff2","#0006","#fff8","#0009"][i]));
  g.fillStyle=foil;g.fillRect(0,0,768,1200);
  for(const y of [0,1120]){
    g.fillStyle="#494b51";g.fillRect(0,y,768,80);
    for(let i=0;i<768;i+=8){g.fillStyle="#aaa";g.fillRect(i,y,2,80);g.fillStyle="#141414";g.fillRect(i+4,y,3,80)}
    g.fillStyle=foil;g.fillRect(0,y,768,80);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function wheel(host:HTMLElement,select:(i:number)=>void,land:()=>void) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
  host.append(renderer.domElement);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.05,30);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const logo=new Image();
  const front=print(logo), rear=print(logo,true);
  logo.onload=()=>{
    for(const map of [front,rear]){
      const printed=print(logo,map===rear);map.image=printed.image;map.needsUpdate=true;printed.dispose();
    }
    dirty=true;
  };
  logo.src="/paessed-logo-dark.svg";
  const light=new T.DirectionalLight(0xfff6e4,2.1);light.position.set(-3,4,6);
  const glint=new T.PointLight(0xfff8ef,13,10);glint.position.set(1,2,5);
  scene.add(light,glint,new T.HemisphereLight(0xffffff,0xc6cffc,1.55));
  const radius=2.38, width=1.12,height=1.76;
  let dirty=true,goal=0,turn=0,velocity=0,drag=false,focus=-1,zoom=0,flip=0,tilt=0,opening=0;
  let targetFlip=0;
  let inspecting=false, initialAngle=0, pitch=0, startY=0;
  let hoverYaw=0, hoverPitch=0;
  const packs=Array.from({length:count},(_,i)=>{
    const group=new T.Group();scene.add(group);
    const material=new T.MeshStandardMaterial({map:front,metalness:.23,roughness:.37,side:T.DoubleSide});
    const back=material.clone();back.map=rear;
    const parts=[true,false].map(top=>{
      const part=new T.Group();group.add(part);
      const faces=[material,back].map(mat=>{
        const geo=new T.PlaneGeometry(width,height,96,top?8:30);
        const mesh=new T.Mesh(geo,mat);part.add(mesh);return mesh;
      });
      return {part,faces,top};
    });
    return {group,parts,material,back,i};
  });
  let trace:number[]=[];
  let reseal=0;
  function shape(pack:typeof packs[number],complete=false){
    for(const {faces,top} of pack.parts)for(const [side,mesh] of faces.entries()){
      const geo=mesh.geometry, pos=geo.attributes.position, uv=geo.attributes.uv;
      const rows=geo.parameters.heightSegments;
      for(let j=0;j<=96;j++){
        const u=j/96;
        const seam=trace[j]??.13;
        const gap=trace[j]===undefined||complete?0:.072*Math.abs(j-(traceEnd??j))/96*(reseal?Math.max(0,1-(performance.now()-reseal)/210):1);
        for(let k=0;k<=rows;k++){
          const n=k*97+j, v=k/rows;
          const y=top?v*seam:seam+(1-seam)*v;
          const edge=Math.min(u,1-u), end=Math.min(y,1-y);
          const crimp=clamp((end-.055)*11,0,1);
          const thickness=.006+crimp*(.074*Math.min(1,edge*10)+.007*Math.sin(39*u+5*y)*Math.exp(-edge*16)+.009*Math.cos(70*u+8*y)*Math.exp(-end*13));
          const serration=(j%2)*.004*(y===0?1:y===1?-1:0);
          pos.setXYZ(n,(u-.5)*width,(.5-y+serration+(top?gap:-gap*.3))*height,(side?-1:1)*thickness+gap*(top?2.8*v:-.55*(1-v)));
          uv.setXY(n,side?1-u:u,1-y);
        }
      }
      uv.needsUpdate=true;pos.needsUpdate=true;geo.computeVertexNormals();
    }
  }
  let traceEnd:number|undefined;
  packs.forEach(p=>shape(p));
  const resize=new ResizeObserver(()=>{renderer.setSize(host.clientWidth,host.clientHeight);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();dirty=true});
  resize.observe(host);
  let frame=0,last=performance.now(),active=-1;
  function tick(now:number){
    frame=requestAnimationFrame(tick);
    const dt=Math.min(.05,(now-last)/1000);last=now;
    const ease=reduced?1:1-Math.exp(-dt*9);
    if(!drag && velocity){
      turn+=velocity*dt;velocity*=Math.exp(-dt*5);
      if(Math.abs(velocity)<.65){goal=Math.round(turn+velocity*.15);velocity=0}
      dirty=true;
    }
    const target=focus<0?0:1;
    if(!drag&&!velocity&&Math.abs(turn-goal)>.0001){turn+=(goal-turn)*ease;dirty=true}
    if(Math.abs(zoom-target)>.0001){zoom+=(target-zoom)*ease;dirty=true}
    if(!inspecting && (Math.abs(pitch-hoverPitch)>.0001 || Math.abs(tilt-hoverYaw)>.0001)){
      pitch+=(hoverPitch-pitch)*ease;
      tilt+=(hoverYaw-tilt)*ease;
      dirty=true;
    }
    if(!inspecting && Math.abs(flip-targetFlip)>.0001){flip+=(targetFlip-flip)*ease;dirty=true}
    if(reseal&&focus>=0){
      if(now-reseal>=210){trace=[];traceEnd=undefined;reseal=0}
      shape(packs[focus]);dirty=true;
    }
    if(!dirty&&!opening)return;
    dirty=false;
    const current=((Math.round(turn)%count)+count)%count;
    if(active!==current){active=current;select(current)}
    const distance=Math.max(4.5,2.65/camera.aspect);
    camera.position.set(0,.38*(1-zoom),radius+distance);
    camera.lookAt(0,0,radius-.4);
    glint.position.x=1+Math.sin(turn*step*2)*1.8+tilt*6;
    for(const pack of packs){
      const a=(pack.i-turn)*step, c=Math.cos(a);
      const frontness=Math.max(0,c);
      const chosen=focus===pack.i;
      const z=chosen?zoom:0;
      pack.group.position.set(Math.sin(a)*radius*(1-z),-.15*(1-c),radius*c+z*(distance-Math.max(3.7,width/(1.58*camera.aspect*Math.tan(16*Math.PI/180))))-(chosen?0:zoom*3));
      pack.group.rotation.set(
        -.085*(1-z)+pitch*z,
        Math.sin(a)*.63*(1-z)+(current===pack.i?flip+tilt:0),
        0
      );
      pack.group.visible=chosen||zoom<.96;
      const brightness=(.17+.83*frontness**3)*(chosen?1:1-zoom);
      pack.material.color.setScalar(brightness);pack.back.color.setScalar(brightness);
      if(chosen&&opening){
        const t=reduced?1:Math.min(1,(now-opening)/920);
        for(const {top,part} of pack.parts){
          const f=top?Math.min(1,t*1.7):Math.max(0,(t-.22)/.78);
          part.position.set(top?f*.55:0,(top?1:-1)*f*f*2.9,f*.36);
          part.rotation.z=(top?-.76:.12)*f;
          part.rotation.x=(top?1.3:-.4)*f;
        }
      }
    }
    renderer.render(scene,camera);
  }
  frame=requestAnimationFrame(tick);
  function move(n:number){velocity=0;goal=Math.round(turn)+n;targetFlip=0;dirty=true}
  function choose(){
    move(0);
    focus=((goal%count)+count)%count;
    tilt=hoverYaw=hoverPitch=0;
    if(!reduced)flip=-1.05;
    land();
  }
  let x=0,prev=0,when=0,origin=0,from=0,cutting=false;
  function down(e:PointerEvent){
    if(!e.isPrimary||e.button!==0||opening)return;
    if(focus>=0){
      const rect=host.getBoundingClientRect();
      const w=Math.min(rect.width*.79,rect.height*width/(2*3.7*Math.tan(16*Math.PI/180)));
      origin=(e.clientX-rect.left-rect.width/2)/w+.5;
      const y=(e.clientY-rect.top-rect.height/2)/(w*height/width)+.5;
      if(y>.27 && y<1.05 && origin>-.1 && origin<1.1){
        inspecting=true;
        initialAngle=flip+tilt;
        startY=e.clientY;
        tilt=hoverYaw=hoverPitch=0;
        host.setPointerCapture(e.pointerId);
        x=e.clientX;
        drag=true;
        return;
      }
      if(y<-.04||y>.27||(origin>.25&&origin<.75))return;
      flip=targetFlip=tilt=pitch=hoverYaw=hoverPitch=0;
      reseal=0;trace=[];from=origin<.5?0:96;cutting=true;traceEnd=from;trace[from]=.13;
    }
    host.setPointerCapture(e.pointerId);x=prev=e.clientX;when=e.timeStamp;velocity=0;drag=true;
  }
  function pointer(e:PointerEvent){
    if(!e.isPrimary||opening)return;
    const rect=host.getBoundingClientRect();
    if(!drag){
      if(reduced)return;
      const y=(e.clientY-rect.top)/rect.height;
      const strength=focus < 0 ? .22 : clamp((y-.24)*6,0,1)*.84;
      hoverYaw=(e.clientX-rect.left-rect.width/2)/rect.width*strength;
      hoverPitch=focus<0?0:(.5-y)*strength*.42;
      dirty=true;
      return;
    }
    if(inspecting){
      flip=initialAngle+(e.clientX-x)*Math.PI/Math.max(135,rect.height*.38);
      pitch=clamp((e.clientY-startY)*.004,-.52,.52);
      dirty=true;
      return;
    }
    if(cutting){
      const w=Math.min(rect.width*.79,rect.height*width/(2*3.7*Math.tan(16*Math.PI/180)));
      const u=clamp((e.clientX-rect.left-rect.width/2)/w+.5,0,1);
      const y=clamp((e.clientY-rect.top-rect.height/2)/(w*height/width)+.5,.074,.21);
      const j=Math.round(u*96),dir=from===0?1:-1;
      if((j-traceEnd!)*dir<=0)return;
      const previous=traceEnd!;
      for(let k=previous+dir;k*dir<=j*dir;k+=dir)trace[k]=trace[previous]+(y-trace[previous])*(k-previous)/(j-previous)+.006*Math.sin(k*78.23);
      traceEnd=j;dirty=true;shape(packs[focus]);
      if(!reduced && Math.abs(j-previous)>=1){
        const speck=document.createElement("i");
        speck.className="foil-fleck";
        speck.style.left=`${e.clientX-rect.left}px`;
        speck.style.top=`${e.clientY-rect.top}px`;
        host.append(speck);
        speck.animate([{opacity:1},{opacity:0,transform:`translate(${Math.random()*70-35}px,${-12-Math.random()*58}px) rotate(300deg)`}],350).onfinish=()=>speck.remove();
      }
      if(Math.abs(j-from)>=95){cutting=false;drag=false;finish()}
      return;
    }
    const delta=(prev-e.clientX)/Math.min(215,rect.width*.3);
    velocity=clamp(delta*1000/Math.max(8,e.timeStamp-when),-15,15);
    turn+=delta;prev=e.clientX;when=e.timeStamp;dirty=true;
    if(Math.abs(x-prev)>6)targetFlip=0;
  }
  function finish(){
    if(focus<0||opening)return;
    flip=targetFlip=hoverYaw=hoverPitch=pitch=tilt=0;
    reseal=0;shape(packs[focus],true);opening=performance.now();onOpen();
  }
  let onOpen=()=>{};
  function up(e:PointerEvent){
    if(!drag||!e.isPrimary)return;
    drag=false;
    if(inspecting){
      inspecting=false;
      targetFlip=Math.round(flip/Math.PI)*Math.PI;
      dirty=true;
      return;
    }
    if(cutting){cutting=false;reseal=performance.now();dirty=true;return}
    if(e.type==="pointercancel"){move(0);return}
    if(Math.abs(x-e.clientX)<7){
      const r=host.getBoundingClientRect();
      const ray=new T.Raycaster();
      ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
      const hit=ray.intersectObjects(scene.children,true)[0];
      const i=packs.findIndex(p=>p.group===hit?.object.parent?.parent);
      move(0);
      if(i===active)choose();
      else if(i>=0)move((i-active+18)%12-6);
    }else if(reduced||e.timeStamp-when>90||!velocity)move(0);
  }
  const leave=()=>{hoverYaw=hoverPitch=0};
  host.addEventListener("pointerleave",leave);
  host.addEventListener("pointerdown",down);host.addEventListener("pointermove",pointer);
  host.addEventListener("pointerup",up);host.addEventListener("pointercancel",up);
  return {move,choose,finish,flip:()=>{targetFlip=Math.round(flip/Math.PI)*Math.PI+Math.PI;dirty=true},
    back:()=>{targetFlip=flip=hoverYaw=hoverPitch=0;focus=-1;reseal=0;trace=[];traceEnd=undefined;packs.forEach(p=>shape(p));dirty=true},
    reward:(callback:()=>void)=>{onOpen=callback},
    dispose(){
      cancelAnimationFrame(frame);resize.disconnect();logo.onload=null;
      host.removeEventListener("pointerleave",leave);
      host.removeEventListener("pointerdown",down);host.removeEventListener("pointermove",pointer);
      host.removeEventListener("pointerup",up);host.removeEventListener("pointercancel",up);
      packs.forEach(p=>{p.parts.forEach(part=>part.faces.forEach(mesh=>mesh.geometry.dispose()));p.material.dispose();p.back.dispose()});
      front.dispose();rear.dispose();renderer.dispose();renderer.domElement.remove();
    }};
}
