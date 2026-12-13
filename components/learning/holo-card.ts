import * as T from "three";

function artwork(xp:number,block:number,back:boolean,logo:HTMLImageElement) {
  const c=document.createElement("canvas");
  c.width=700;c.height=1000;
  const g=c.getContext("2d")!;
  const hue=xp===30?46:xp===20?185:25;
  const tint=`hsl(${hue},95%,72%)`;
  const grad=g.createRadialGradient(350,420,5,350,420,590);
  grad.addColorStop(0,`hsl(${hue},68%,31%)`);grad.addColorStop(.8,"#111321");
  g.fillStyle=grad;g.fillRect(0,0,700,1000);
  g.strokeStyle=tint;
  for(const i of [8,24,34]){
    g.lineWidth=i===8?15:2;g.beginPath();g.roundRect(i,i,700-i*2,1000-i*2,44-i*.55);g.stroke();
  }
  g.textAlign="center";
  if(logo.naturalWidth)g.drawImage(logo,184,81,332,61);
  g.save();g.translate(350,448);
  for(let i=0;i<42;i++){
    g.rotate(Math.PI/42);
    g.beginPath();g.ellipse(0,0,back?72:136,267,0,0,7);
    g.strokeStyle=i%3?tint:"#ffffff";g.globalAlpha=.53;g.stroke();
  }
  g.restore();
  if(!back){
    const bolt=new Path2D("M384 249 L217 478 L326 478 L286 642 L482 400 L374 400 Z");
    g.lineJoin="round";g.strokeStyle="#101019";g.lineWidth=30;g.stroke(bolt);
    g.fillStyle=tint;g.fill(bolt);
    g.strokeStyle="white";g.lineWidth=4;g.stroke(bolt);
  }
  g.fillStyle="#fff";g.font="900 116px Arial";
  g.fillText(back?"7/7":`+${xp} XP`,350,819);
  g.fillStyle=tint;g.font="700 31px Arial";g.letterSpacing="6px";
  g.fillText(back?"SESIONES":`TRAMO ${block}`,350,908);
  return new T.CanvasTexture(c);
}

export function mountHolo(el:HTMLButtonElement,xp:number,block:number){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.1,20);
  camera.position.z=5;
  const outline = new T.Shape();
  outline.moveTo(-.6, 1);
  outline.lineTo(.6, 1);
  outline.quadraticCurveTo(.7, 1, .7, .9);
  outline.lineTo(.7, -.9);
  outline.quadraticCurveTo(.7, -1, .6, -1);
  outline.lineTo(-.6, -1);
  outline.quadraticCurveTo(-.7, -1, -.7, -.9);
  outline.lineTo(-.7, .9);
  outline.quadraticCurveTo(-.7, 1, -.6, 1);
  const meshGeo = new T.ExtrudeGeometry(outline, {
    depth: .017, bevelSize: .006, bevelThickness: .005, bevelSegments: 3
  });
  meshGeo.translate(0, 0, -.0085);
  const logo=new Image();
  const uniforms={
    face:{value:artwork(xp,block,false,logo)},reverse:{value:artwork(xp,block,true,logo)},
    pointer:{value:new T.Vector2()},power:{value:xp/30},time:{value:0}
  };
  const shader=new T.ShaderMaterial({side:T.FrontSide,uniforms,
    vertexShader:`
      varying vec2 coord;
      varying vec3 pos;
      varying float faceSide;
      void main(){
        coord=position.xy/vec2(1.4,2.)+.5;
        faceSide=normal.z;
        vec3 p=position;
        pos=(modelViewMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying float faceSide;
      uniform sampler2D face,reverse;
      uniform float power,time;
      uniform vec2 pointer;
      varying vec3 pos;
      varying vec2 coord;
      void main(){
        vec2 uv=faceSide>0.?coord:vec2(1.-coord.x,coord.y);
        vec3 ink=faceSide>0.?texture2D(face,uv).rgb:texture2D(reverse,uv).rgb;
        vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
        if(abs(faceSide)<.99){
          gl_FragColor=vec4(vec3(.4,.38,.32)+.54*abs(n.y+.64*n.x),1.);
          return;
        }
        vec3 v=normalize(-pos);
        vec3 r=reflect(-v,n);
        vec2 d=uv-.5;
        float phase=dot(uv,vec2(1.68,1.18))+r.x*.83+r.y*.42+.36*length(d)+.05*sin(time);
        vec3 foil=.5+.5*cos(6.28318*(phase+vec3(0.,.33,.67)));
        float shine=pow(.5+.5*cos(phase*5.1),4.);
        float spot=pow(max(0.,dot(r,normalize(vec3(pointer*.45,1.)))),13.);
        float glint=pow(.5+.5*cos(phase*5.1+.38),90.);
        float grain=fract(sin(dot(floor(uv*510.),vec2(31.7,74.1)))*41267.);
        float glitter=smoothstep(.955,1.,grain)*pow(.5+.5*sin(phase*23.+grain*200.+time*2.),8.);
        float logoMask=smoothstep(.79,.87,uv.y)*(1.-smoothstep(.92,.98,uv.y));
        float textMask=smoothstep(.07,.16,uv.y)*(1.-smoothstep(.21,.31,uv.y));
        float mask=1.-.7*logoMask-.76*textMask;
        vec3 c=ink+mask*((.15+.34*power)*foil*(.28+shine+.55*spot)+.14*glint+.5*glitter*shine);
        c+=.09*spot+pow(1.-abs(dot(n,v)),2.)*.48;
        gl_FragColor=vec4(c,1.);
      }`});
  const mesh=new T.Mesh(meshGeo,shader);
  scene.add(mesh);
  el.append(renderer.domElement);
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const resize=new ResizeObserver(()=>{renderer.setSize(el.clientWidth*1.6,el.clientHeight*1.6,false);
    camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix()});
  resize.observe(el);
  logo.onload=()=>{for(const u of [uniforms.face,uniforms.reverse]){
    u.value.dispose();u.value=artwork(xp,block,u===uniforms.reverse,logo);
  }};
  logo.src="/paessed-logo-dark.svg";
  const pt=uniforms.pointer.value;
  const released = new T.Vector2();
  let releasedAt = 0;
  const move=(e:PointerEvent)=>{
    if(reduce)return;
    releasedAt=0;
    const b=el.getBoundingClientRect();
    pt.set(T.MathUtils.clamp((e.clientX-b.left)/b.width*2-1,-1,1),T.MathUtils.clamp(1-(e.clientY-b.top)/b.height*2,-1,1));
  };
  const reset=()=>{
    released.copy(pt);
    releasedAt=performance.now();
  };
  el.addEventListener("pointermove",move);
  el.addEventListener("pointerleave",reset);
  let frame=0,at=performance.now(),angle=0;
  function draw(now:number){
    const dt=Math.min(.06,(now-at)/1000);at=now;
    const target=el.getAttribute("aria-pressed")==="true"?Math.PI:0;
    angle=reduce?target:angle+(target-angle)*(1-Math.exp(-11*dt));
    if(releasedAt){
      const t=(now-releasedAt)/1000;
      // Underdamped return, starting with zero velocity.
      const spring=Math.exp(-9*t)*(Math.cos(14*t)+9/14*Math.sin(14*t));
      pt.copy(released).multiplyScalar(t>.8?0:spring);
      if(t>.8) releasedAt=0;
    }
    uniforms.time.value=reduce?0:now/1000;
    mesh.rotation.set(.39*pt.y,angle-.57*pt.x,.035*pt.x*pt.y,"XYZ");
    renderer.render(scene,camera);
    frame=requestAnimationFrame(draw);
  }
  draw(at);
  el.dataset.live="true";
  return ()=>{
    cancelAnimationFrame(frame);resize.disconnect();logo.onload=null;
    el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",reset);
    uniforms.face.value.dispose();uniforms.reverse.value.dispose();shader.dispose();meshGeo.dispose();
    renderer.dispose();renderer.domElement.remove();delete el.dataset.live;
  };
}
