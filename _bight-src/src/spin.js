// The shackle as a turntable model, in the same flat ink-and-steel look as the drawing.
import {Scene,PerspectiveCamera,WebGLRenderer,Color,Mesh,Group,Curve,Vector3,TubeGeometry,CylinderGeometry,TorusGeometry,SphereGeometry,BufferGeometry,MeshToonMaterial,MeshBasicMaterial,LineSegments,LineBasicMaterial,EdgesGeometry,DataTexture,RedFormat,NearestFilter,BackSide,DirectionalLight,AmbientLight,ShapeGeometry,Shape,Path,ExtrudeGeometry} from 'three';
export function start(host){
  const css=n=>new Color(getComputedStyle(host).getPropertyValue(n).trim()||'#888');
  const R=new WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio));host.append(R.domElement);R.domElement.setAttribute('role','img');R.domElement.setAttribute('aria-label','Shackle in 3D. Drag sideways to turn it.');
  const S=new Scene(),cam=new PerspectiveCamera(30,1,.1,60),G=new Group();S.add(G);
  const ramp=new DataTexture(new Uint8Array([150,205,255]),3,1,RedFormat);ramp.minFilter=ramp.magFilter=NearestFilter;ramp.needsUpdate=true;
  const steel=new MeshToonMaterial({gradientMap:ramp}),dark=new MeshToonMaterial({gradientMap:ramp}),ink=new MeshBasicMaterial({side:BackSide}),pen=new LineBasicMaterial();
  ink.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.026;')};
  const paint=()=>{steel.color=css('--steel');dark.color=css('--steel2');ink.color=css('--ink');pen.color=css('--ink')};paint();
  const add=(g,m,f,edges)=>{const a=new Mesh(g,m),b=new Mesh(g,ink);for(const x of[a,b]){f&&f(x);G.add(x)}if(edges){const e=new LineSegments(new EdgesGeometry(g,30),pen);f&&f(e);G.add(e)}};
  const d=1,w=1.69,wide=2.72,L=3.75,pin=1.125,x0=w/2+d/2,Rr=wide/2+d/2,yb=L-wide/2;
  class Bow extends Curve{getPoint(t,o=new Vector3()){const a=.2,bz=(q,s)=>{const m=1-q,p=[[-x0,.1],[-x0,L*.3],[-Rr,yb-L*.27],[-Rr,yb]],c=[m*m*m,3*m*m*q,3*m*q*q,q*q*q];return o.set(s*c.reduce((n,k,i)=>n+k*p[i][0],0),c.reduce((n,k,i)=>n+k*p[i][1],0),0)};
    if(t<.3)return bz(t/.3,1);if(t>.7)return bz((1-t)/.3,-1);const g=Math.PI*(1-(t-.3)/.4);return o.set(Rr*Math.cos(g),yb+Rr*Math.sin(g),0)}}
  add(new TubeGeometry(new Bow(),160,d/2,28),steel);
  const ear=()=>{const s=new Shape();s.absarc(0,0,d*1.02,0,Math.PI*2);const h=new Path();h.absarc(0,0,pin/2+.02,0,Math.PI*2);s.holes.push(h);return new ExtrudeGeometry(s,{depth:d*.84,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:5,curveSegments:48})};
  for(const s of[-1,1])add(ear(),steel,m=>{m.rotation.y=Math.PI/2;m.position.set(s*x0-d*.42,0,0)});
  const rz=(x)=>m=>{m.rotation.z=Math.PI/2;m.position.set(x,0,0)};
  add(new CylinderGeometry(pin/2,pin/2,x0*2+d+1.9,36),steel,rz(.32),1);
  add(new CylinderGeometry(pin*.92,pin*.92,.55,6),dark,rz(-x0-d*.56-.28),1);add(new CylinderGeometry(pin*.92,pin*.92,.62,6),dark,rz(x0+d*.56+.32),1);
  add(new CylinderGeometry(.075,.075,pin*1.7,12),dark,m=>m.position.set(x0+d*.56+.86,0,0));add(new TorusGeometry(.14,.07,10,24),dark,m=>m.position.set(x0+d*.56+.86,pin*.95,0));
  const sun=new DirectionalLight(0xffffff,2.1);sun.position.set(-3,5,6);S.add(sun,new AmbientLight(0xffffff,.95));
  G.position.y=-1.55;let ry=-.6,rx=.16,vy=0,on=true,raf,last=0,touched=false;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const size=()=>{const a=host.clientWidth,b=host.clientHeight;R.setSize(a,b,false);cam.aspect=a/b;cam.position.set(0,0,Math.max(14.4,12.6/Math.min(1,a/b*1.05)));cam.updateProjectionMatrix();dirty()};
  const dirty=()=>{if(!raf&&on)raf=requestAnimationFrame(tick)};
  const tick=t=>{raf=0;const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!drag){if(!touched&&!still)ry+=dt*.5;ry+=vy*dt;vy*=Math.exp(-dt*3)}
    G.rotation.set(rx,ry,0);R.render(S,cam);if(on&&(drag||(!touched&&!still)||Math.abs(vy)>.02))dirty()};
  let drag=null;const el=R.domElement;
  el.onpointerdown=e=>{drag=[e.clientX,e.clientY,ry,rx];touched=true;vy=0;el.setPointerCapture(e.pointerId);dirty()};
  el.onpointermove=e=>{if(!drag)return;const n=drag[2]+(e.clientX-drag[0])*.011;vy=(n-ry)*50*.6;ry=n;if(e.pointerType==='mouse')rx=Math.max(-.7,Math.min(.9,drag[3]+(e.clientY-drag[1])*.008));dirty()};
  el.onpointerup=el.onpointercancel=()=>{drag=null;dirty()};
  const ro=new ResizeObserver(size);ro.observe(host);const mq=matchMedia('(prefers-color-scheme:dark)'),mc=()=>{paint();dirty()};mq.addEventListener('change',mc);size();
  return{stop(){on=false;cancelAnimationFrame(raf);ro.disconnect();mq.removeEventListener('change',mc);G.traverse(o=>o.geometry&&o.geometry.dispose());R.dispose();el.remove()},turn(a,b){ry=a;rx=b;touched=true;vy=0;dirty()}}
}
