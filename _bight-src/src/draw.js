// Every product drawing is made here, from numbers. Same code draws the page, the thumbnails and the CAD file.
const r1=n=>Math.round(n*10)/10;
const P=(x,y)=>r1(x)+' '+r1(y);
export const INK='stroke="var(--ink)" stroke-linejoin="round" stroke-linecap="round"';
export const poly=(pts,close)=>'M'+pts.map(p=>P(p[0],p[1])).join('L')+(close?'Z':'');

// ---- centre lines -------------------------------------------------------
export function seg(a,b,n=24){const o=[];for(let i=0;i<=n;i++)o.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);return o}
export function bez(a,b,c,d,n=30){const o=[];for(let i=0;i<=n;i++){const t=i/n,s=1-t;o.push([0,1].map(k=>s*s*s*a[k]+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k]))}return o}
export function arc(cx,cy,r,a0,a1,n=40,ry=r){const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+r*Math.cos(a),cy+ry*Math.sin(a)])}return o}
export const join=(...l)=>l.reduce((o,p)=>o.concat(o.length?p.slice(1):p),[]);
const mirror=(pts,x)=>pts.map(p=>[2*x-p[0],p[1]]);

function frame(pts){
  const s=[0];for(let i=1;i<pts.length;i++)s.push(s[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const L=s[s.length-1];
  const at=u=>{u=Math.max(0,Math.min(L,u));let lo=0,hi=s.length-1;while(hi-lo>1){const m=(lo+hi)>>1;s[m]<=u?lo=m:hi=m}
    const t=(u-s[lo])/((s[hi]-s[lo])||1),a=pts[lo],b=pts[hi];
    const p0=pts[Math.max(0,lo-1)],p3=pts[Math.min(pts.length-1,hi+1)];
    const ta=[b[0]-p0[0],b[1]-p0[1]],tb=[p3[0]-a[0],p3[1]-a[1]];
    let tx=ta[0]*(1-t)+tb[0]*t,ty=ta[1]*(1-t)+tb[1]*t;const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
    return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,nx:-ty,ny:tx}};
  return{L,map:(u,v)=>{const f=at(u);return[f.x+f.nx*v,f.y+f.ny*v]}}
}
const wf=W=>typeof W==='function'?W:()=>W;

// ---- rope of any lay along any line ------------------------------------
export function rope(pts,W,kind,o={}){
  const F=frame(pts),w0=wf(W),L=F.L,sw=o.sw||1.8;let h='';
  const lay=kind==='laid'||kind==='wire',W1=w0(L/2),lp=W1*(kind==='laid'?.74:.56);
  const w=lay?u=>w0(u)*(1-.09*(1-Math.abs(Math.sin(Math.PI*u/lp)))):w0;
  const n=Math.max(8,Math.ceil(L/(lay?lp/7:9))),A=[],B=[];
  for(let i=0;i<=n;i++){const u=L*i/n;A.push(F.map(u,w(u)/2));B.push(F.map(u,-w(u)/2))}
  const fill=o.fill||(kind==='wire'?'var(--steel)':'var(--fib)');
  const out=o.closed?poly(A,1)+poly(B,1):poly(A.concat(B.reverse()),1);
  h+=`<path d="${out}" fill="${fill}" fill-rule="evenodd" ${INK} stroke-width="${sw}"/>`;
  const W0=w(L/2),fine=o.fine||.9;let d='',d2='',d3='';
  const pick=(u,v,len,wid,ang)=>{const c=Math.cos(ang),s=Math.sin(ang);
    const q=(a,b)=>{const uu=Math.max(0,Math.min(L,u+a*c-b*s)),k=w(uu)/W0;let vv=(v+a*s+b*c)*k;const lim=w(uu)/2;vv=Math.max(-lim,Math.min(lim,vv));return P(...F.map(uu,vv))};
    if(u+len*.35<0||u-len*.35>L)return'';
    const l=len/2,b=wid/2;
    return`M${q(-l,0)}C${q(-l*.75,-b)} ${q(l*.35,-b)} ${q(l,0)}C${q(l*.75,b)} ${q(-l*.35,b)} ${q(-l,0)}Z`};
  if(kind==='b12'||kind==='b8'||kind==='braid'){
    const cols=kind==='b12'?4:kind==='b8'?4:8,p=W0*(kind==='b12'?.62:kind==='b8'?.98:.27);
    const rows=Math.ceil(L/p)+1;
    for(let j=0;j<cols;j++){const th=(-78+156*(j+.5)/cols)*Math.PI/180,v=W0/2*Math.sin(th),wid=W0*Math.cos(th)*(156*Math.PI/180/cols)*.5*1.02;
      const sg=j%2?1:-1;
      for(let i=-1;i<rows;i++){const u=(i+(j%2?.5:0))*p+p*.55;
        const s=pick(u,v,p*1.16,wid*1.12,sg*(kind==='b8'?.3:.36)*Math.cos(th));
        if(kind==='braid'&&o.tracer!==0&&(i+j)%6===0)d2+=s;else d+=s;
        if(kind==='b8'&&s){const c=Math.cos(sg*.3),sn=Math.sin(sg*.3);const q=a=>P(...F.map(u+a*c,(v+a*sn*Math.cos(th))*w(u)/W0));d3+=`M${q(-p*.42)}L${q(p*.42)}`}
      }}
    h+=`<path d="${d}" fill="${o.pick||'var(--pick)'}" ${INK} stroke-width="${fine}"/>`;
    if(d2)h+=`<path d="${d2}" fill="${o.trace||'var(--trace)'}" ${INK} stroke-width="${fine}"/>`;
    if(d3)h+=`<path d="${d3}" fill="none" ${INK} stroke-width="${fine*.7}"/>`;
  }else if(lay){
    const p=lp,run=W1*(kind==='laid'?1.2:1.35),e=t=>.5-.5*Math.cos(Math.PI*t);
    const at=(u,t)=>F.map(u+run*(.35*t+.65*e(t)),(t-.5)*w0(Math.max(0,Math.min(L,u+run*t)))*.97);
    for(let u=-run-p/2-((run/2)%p);u<L+p;u+=p){let a=[];
      for(let k=0;k<=10;k++){const uu=u+run*(.35*k/10+.65*e(k/10));if(uu>=0&&uu<=L)a.push(at(u,k/10))}
      if(a.length>1)d+=poly(a);
      const m=kind==='wire'?4:5;
      for(let q=1;q<m;q++){const t=q/m,c=u+run*(.35*t+.65*e(t))+p/2,hl=p*(kind==='wire'?.36:.34);if(c-hl>0&&c+hl<L)d3+=poly([F.map(c-hl,(t-.5)*w0(c)*.95-hl*.1),F.map(c+hl,(t-.5)*w0(c)*.95+hl*.3)])}
    }
    h+=`<path d="${d3}" fill="none" ${INK} stroke-width="${fine*.7}" opacity=".6"/><path d="${d}" fill="none" ${INK} stroke-width="${fine*1.5}"/>`;
  }else if(kind==='sleeve'){
    for(let j=1;j<4;j++)d+=poly(Array.from({length:n+1},(_,i)=>F.map(L*i/n,(j/4-.5)*w(L*i/n))));
    h+=`<path d="${d}" fill="none" ${INK} stroke-width="${fine*.7}" stroke-dasharray="7 5"/>`;
  }
  return h;
}
// ---- round steel bar ------------------------------------------------------
export function bar(pts,W,o={}){
  const F=frame(pts),w=wf(W),n=Math.max(12,Math.ceil(F.L/7)),A=[],B=[],S=[],H=[];
  for(let i=0;i<=n;i++){const u=F.L*i/n,a=w(u);A.push(F.map(u,a/2));B.push(F.map(u,-a/2));S.push(F.map(u,a*.16));H.push(F.map(u,-a*.24))}
  const sg=o.flip?-1:1,edge=sg>0?A:B,inn=sg>0?S:Array.from({length:n+1},(_,i)=>F.map(F.L*i/n,-w(F.L*i/n)*.16));
  const out=o.closed?poly(A,1)+poly(B,1):poly(A.concat([...B].reverse()),1),sh=o.closed?poly(edge,1)+poly(inn,1):poly(edge.concat([...inn].reverse()),1);
  return`<path d="${out}" fill="${o.fill||'var(--steel)'}" fill-rule="evenodd"/><path d="${sh}" fill="var(--steel2)" fill-rule="evenodd"/><path d="${out}" fill="none" ${INK} stroke-width="${o.sw||2.2}"/>`;
}
const box=(x,y,w,h,r=0,fill='var(--steel)',sw=2.2)=>`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${fill}" ${INK} stroke-width="${sw}"/>`;
const circ=(x,y,r,fill='var(--steel)',sw=2.2)=>`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" ${INK} stroke-width="${sw}"/>`;
const line=(x1,y1,x2,y2,sw=1.6,x='')=>`<path d="M${P(x1,y1)}L${P(x2,y2)}" fill="none" ${INK} stroke-width="${sw}" ${x}/>`;
const hexR=(x,y,r,rot=0)=>`<path d="${poly(Array.from({length:6},(_,i)=>[x+r*Math.cos(rot+i*Math.PI/3),y+r*Math.sin(rot+i*Math.PI/3)]),1)}" fill="var(--steel2)" ${INK} stroke-width="2.2"/>`;

// ---- magenta dimension lines, as on a chart ------------------------------
// k = column key: the label text is filled in from the chosen size
export function dim(k,x1,y1,x2,y2,o={}){
  const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,nx=-uy,ny=ux,off=o.off||0;
  const a=[x1+nx*off,y1+ny*off],b=[x2+nx*off,y2+ny*off],t=7,s=Math.sign(off)||1;
  let d='';
  if(off){d+=`M${P(x1+nx*s*6,y1+ny*s*6)}L${P(a[0]+nx*s*7,a[1]+ny*s*7)}M${P(x2+nx*s*6,y2+ny*s*6)}L${P(b[0]+nx*s*7,b[1]+ny*s*7)}`}
  if(o.out){d+=`M${P(a[0]-ux*26,a[1]-uy*26)}L${P(a[0],a[1])}M${P(b[0],b[1])}L${P(b[0]+ux*26,b[1]+uy*26)}`;
    const ar=(p,q)=>`M${P(p[0]-q*ux*t+nx*3.4,p[1]-q*uy*t+ny*3.4)}L${P(p[0],p[1])}L${P(p[0]-q*ux*t-nx*3.4,p[1]-q*uy*t-ny*3.4)}`;d+=ar(a,1)+ar(b,-1)}
  else{d+=`M${P(a[0],a[1])}L${P(b[0],b[1])}`;
    const ar=(p,q)=>`M${P(p[0]+q*ux*t*1.3+nx*3.6,p[1]+q*uy*t*1.3+ny*3.6)}L${P(p[0],p[1])}L${P(p[0]+q*ux*t*1.3-nx*3.6,p[1]+q*uy*t*1.3-ny*3.6)}`;d+=ar(a,1)+ar(b,-1)}
  const tx=o.tx??(a[0]+b[0])/2,ty=o.ty??(a[1]+b[1])/2;
  return`<g class="dm" data-k="${k}"><path d="${d}" fill="none" stroke="var(--mag)" stroke-width="1.6"/><text x="${r1(tx)}" y="${r1(ty)}" text-anchor="${o.an||'middle'}" dominant-baseline="central">${o.t||''}</text></g>`;
}
const brk=(x,y,w)=>{const s=w*.72,z=a=>`M${P(a,y-s)}C${P(a+9,y-s*.4)} ${P(a-9,y+s*.4)} ${P(a,y+s)}`;
  return`<path d="M${P(x-7,y-s)}C${P(x+2,y-s*.4)} ${P(x-16,y+s*.4)} ${P(x-7,y+s)}L${P(x+7,y+s)}C${P(x-2,y+s*.4)} ${P(x+16,y-s*.4)} ${P(x+7,y-s)}Z" fill="var(--sheet)"/><path d="${z(x-7)}${z(x+7)}" fill="none" ${INK} stroke-width="1.6"/>`};

// cross sections
export function section(cx,cy,R,kind){
  let h='';const c=(x,y,r,f)=>circ(x,y,r,f||'var(--pick)',1.4);
  if(kind==='laid'){for(let i=0;i<3;i++){const a=-Math.PI/2+i*2*Math.PI/3;h+=c(cx+R*.5*Math.cos(a),cy+R*.5*Math.sin(a),R*.47)}}
  else if(kind==='b8'){for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])for(const k of[-1,1])h+=c(cx+i*R*.5+(i*j>0?k*R*.2:k*R*.2),cy+j*R*.5+(i*j>0?-k*R*.2:k*R*.2),R*.27)}
  else if(kind==='b12'){for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;h+=c(cx+R*.72*Math.cos(a),cy+R*.72*Math.sin(a),R*.272)}for(let i=0;i<4;i++){const a=i*Math.PI/2;h+=c(cx+R*.33*Math.cos(a),cy+R*.33*Math.sin(a),R*.232)}}
  else if(kind==='braid'){h+=circ(cx,cy,R,'var(--fib)',1.8);for(let i=0;i<24;i++){const a=i*Math.PI/12;h+=c(cx+R*.87*Math.cos(a),cy+R*.87*Math.sin(a),R*.105,i%6?'':'var(--trace)')}h+=circ(cx,cy,R*.7,'var(--pick)',1.4);for(let i=0;i<14;i++){const a=i*Math.PI/7;h+=c(cx+R*.54*Math.cos(a),cy+R*.54*Math.sin(a),R*.115)}}
  else if(kind==='jacket'){h+=circ(cx,cy,R,'var(--mute2)',1.8)+circ(cx,cy,R*.8,'var(--sheet)',1.4);h+=section(cx,cy,R*.82,'b12')}
  else if(kind==='wire'){h+=circ(cx,cy,R*.3,'var(--steel2)',1.2);for(let i=0;i<6;i++){const a=i*Math.PI/3+.3,x=cx+R*.66*Math.cos(a),y=cy+R*.66*Math.sin(a);h+=circ(x,y,R*.325,'var(--steel)',1.4);for(let j=0;j<9;j++){const b=j*Math.PI*2/9;h+=circ(x+R*.235*Math.cos(b),y+R*.235*Math.sin(b),R*.075,'var(--sheet)',.8)}h+=circ(x,y,R*.12,'var(--steel2)',.8)}}
  return h;
}
// ---- parts ----------------------------------------------------------------
// soft eye; throat at (x,y), opening to the right (dir 1) or left (dir -1)
function eyeLine(x,y,len,wid,W,dir=1){const q=W*.42,r=wid/2,cx=x+dir*(len-r);
  const up=bez([x,y-q],[x+dir*len*.3,y-q],[cx-dir*r*.9,y-r],[cx,y-r],34);
  const tip=arc(cx,y,r,-Math.PI/2,Math.PI/2,40).map(p=>dir>0?p:[2*cx-p[0],p[1]]);
  const dn=bez([cx,y+r],[cx-dir*r*.9,y+r],[x+dir*len*.3,y+q],[x,y+q],34);
  return join(up,tip,dn)}
export function thimbleLine(x,y,len,wid,dir=1,g=9){const r=wid/2,cx=x+dir*(len-r);
  const up=bez([x+dir*4,y-g],[x+dir*len*.3,y-r*.5],[cx-dir*r*.95,y-r],[cx,y-r],30),tip=arc(cx,y,r,-Math.PI/2,Math.PI/2,40).map(p=>dir>0?p:[2*cx-p[0],p[1]]);
  return join(up,tip,up.map(p=>[p[0],2*y-p[1]]).reverse())}
const seize=(x,y,W,n=6)=>`<rect x="${x}" y="${r1(y-W/2)}" width="${n*6}" height="${W}" rx="5" fill="var(--trace)" ${INK} stroke-width="1.8"/>`+Array.from({length:n-1},(_,i)=>line(x+6*(i+1),y-W/2+1,x+6*(i+1),y+W/2-1,.9)).join('');
const whip=(x,y,W,n=5)=>{let h='';for(let i=0;i<n;i++)h+=line(x+i*5,y-W/2-1.5,x+i*5,y+W/2+1.5,3,'style="stroke:var(--trace)"');return h};

function hook(x,y,s,flip){ // sling hook hanging from x,y
  const c=join(seg([0,-2],[0,18],6),bez([0,18],[2,42],[-30,44],[-30,74],22),arc(0,76,30,Math.PI,.12,34),bez([29.8,79.6],[31,70],[30,62],[24,54],10));
  const pts=c.map(p=>[x+(flip?-1:1)*p[0]*s,y+p[1]*s]);
  const F=frame(pts).L;
  return bar(pts,u=>s*(u<F*.75?17+9*Math.sin(Math.PI*Math.min(1,u/(F*.75))):17*(1-(u-F*.75)/(F*.25))+5),{flip})+
   `<path d="${poly([[x+(flip?-1:1)*-3*s,y+32*s],[x+(flip?-1:1)*24*s,y+58*s]])}" fill="none" ${INK} stroke-width="${3.4*s}"/>`+
   circ(x,y-4*s,13*s)+circ(x,y-4*s,6*s,'var(--sheet)',1.8)}

// ---- the drawings. Each returns {svg, px, box}. px = pixels for one unit of column "d"
export const DRAW={
  mooring(kind,o={}){const W=o.W||50,y=190,x=430;let h='';
    h+=rope(eyeLine(x,y,250,170,W),W,kind);
    if(o.sleeve)h+=rope(eyeLine(x,y,250,170,W).slice(30,76),W+9,'sleeve',{fill:'var(--sheet)'});
    h+=rope(seg([26,y],[x+22,y],60).reverse(),u=>W*(1+.42*Math.max(0,1-u/190)),kind);
    h+=seize(x-6,y,W*1.62)+brk(150,y,W)+whip(28,y,W);
    h+=section(118,378,54,o.sec||kind);
    return{box:[0,40,720,430],px:W,svg:h,dims:
      dim('d',228,y-W/2,228,y+W/2,{out:1,tx:228,ty:y-W/2-42})+
      dim('e',x+6,y,x+250+W/2,y,{off:146,tx:570,ty:y+166})+
      `<text class="cap" x="190" y="378" dominant-baseline="central">Section through the rope</text>`}},
  tail(kind){const W=40,y=200;let h='';
    h+=rope(eyeLine(210,y,175,124,W,-1),W,kind)+rope(eyeLine(510,y,175,124,W,1),W,kind);
    h+=rope(eyeLine(210,y,175,124,W,-1).slice(28,78),W+8,'sleeve',{fill:'var(--sheet)'})+rope(eyeLine(510,y,175,124,W,1).slice(28,78),W+8,'sleeve',{fill:'var(--sheet)'});
    h+=rope(seg([194,y],[526,y],60),u=>W*(1+.38*Math.max(0,1-Math.min(u,332-u)/120)),kind)+seize(186,y,W*1.6)+seize(498,y,W*1.6)+brk(360,y,W);
    return{box:[0,40,720,360],px:W,svg:h,dims:
      dim('d',430,y-W/2,430,y+W/2,{out:1,ty:y-W/2-42})+dim('e',516,y,705,y,{off:-104,ty:y-124})+dim('l',15,y,705,y,{off:118,ty:y+138})}},
  towline(kind){const W=46,y=190,x=430;let h='';
    h+=bar(thimbleLine(x+34,y,190,118),22);
    h+=rope(eyeLine(x,y,250,170,W),W,kind);
    h+=bar(thimbleLine(x+34,y,190,118),16);
    h+=rope(seg([26,y],[x+22,y],60).reverse(),u=>W*(1+.42*Math.max(0,1-u/190)),kind)+seize(x-6,y,W*1.62)+brk(150,y,W)+whip(28,y,W);
    h+=section(118,378,54,kind);
    return{box:[0,40,720,430],px:W,svg:h,dims:
      dim('d',228,y-W/2,228,y+W/2,{out:1,ty:y-W/2-42})+dim('e',x+56,y,x+214,y,{off:146,tx:568,ty:y+166})+
      `<text class="cap" x="190" y="378" dominant-baseline="central">Section through the rope</text>`}},
  shackle(){const d=52,cx=232,py=430,w=1.69*d,wide=2.72*d,L=3.75*d,pin=1.125*d;let h='';
    const x0=w/2+d/2,R=wide/2+d/2,yb=py-(L-wide/2);
    const half=bez([cx-x0,py+4],[cx-x0,py-L*.28],[cx-R,yb+L*.26],[cx-R,yb],26);
    const c=join(half,arc(cx,yb,R,Math.PI,2*Math.PI,60),mirror(half,cx).reverse());
    const px=cx-x0-d*.55;
    h+=box(cx-x0-d/2-40,py-pin/2,x0*2+d+92,pin,2,'var(--steel)');
    h+=line(cx+x0+d/2+36,py-pin/2,cx+x0+d/2+36,py+pin/2)+Array.from({length:4},(_,i)=>line(cx+x0+d/2+41+i*3.4,py-pin/2+1,cx+x0+d/2+41+i*3.4,py+pin/2-1,.9)).join('');
    h+=bar(c,u=>d);
    for(const s of[-1,1])h+=box(cx+s*x0-d*.56,py-d*1.06,d*1.12,d*2.12,17);
    h+=box(cx-x0-d*.56-27,py-pin*.84,27,pin*1.68,4,'var(--steel2)')+line(cx-x0-d*.56-27,py-pin*.42,cx-x0-d*.56,py-pin*.42,1.4)+line(cx-x0-d*.56-27,py+pin*.42,cx-x0-d*.56,py+pin*.42,1.4);
    h+=box(cx+x0+d*.56,py-pin*.84,32,pin*1.68,4,'var(--steel2)')+line(cx+x0+d*.56,py-pin*.42,cx+x0+d*.56+32,py-pin*.42,1.4)+line(cx+x0+d*.56,py+pin*.42,cx+x0+d*.56+32,py+pin*.42,1.4);
    h+=`<path d="M${P(cx+x0+d*.56+41,py-pin*.86)}V${r1(py+pin*.78)}M${P(cx+x0+d*.56+41,py-pin*.86)}c-6 -10 8 -10 3 0M${P(cx+x0+d*.56+41,py+pin*.78)}l8 7M${P(cx+x0+d*.56+41,py+pin*.78)}l-6 8" fill="none" ${INK} stroke-width="2.6"/>`;
    const sx=560,top=yb-R-d/2;
    h+=hexR(sx,py,pin*.84,Math.PI/6);
    h+=`<path d="M${P(sx-d/2,py-d*.9)}V${r1(top+d/2)}a${d/2} ${d/2} 0 0 1 ${d} 0V${r1(py-d*.9)}" fill="var(--steel)" ${INK} stroke-width="2.2"/><path d="M${P(sx+d*.16,py-d*.9)}V${r1(top+d*.36)}a${d/2} ${d/2} 0 0 1 ${d*.34} ${d*.2}V${r1(py-d*.9)}Z" fill="var(--steel2)"/>`;
    h+=circ(sx,py,d*1.06)+circ(sx,py,pin/2,'var(--steel2)')+circ(sx,py,pin*.3,'none',1);
    return{box:[0,104,720,452],px:d,svg:h,dims:
      dim('d',sx-d/2,yb,sx+d/2,yb,{out:1,tx:sx+d/2+32,ty:yb,an:'start'})+
      dim('w',cx-w/2,py,cx+w/2,py,{off:88,ty:py+106})+
      dim('l',cx-38,py-pin/2,cx-38,py-L+12,{off:0,tx:cx-27,ty:py-L*.6,an:'start'})+
      dim('p',sx-pin/2,py,sx+pin/2,py,{off:88,ty:py+106})}},
  wiresling(){const W=30,y=200;let h='';
    h+=rope(eyeLine(196,y,170,112,W,-1),W,'wire')+rope(eyeLine(524,y,170,112,W,1),W,'wire');
    h+=rope(seg([180,y],[540,y],40),W,'wire')+brk(360,y,W);
    for(const[x,s]of[[186,1],[534,-1]]){h+=`<path d="M${P(x-s*16,y-33)}h${s*62}l${s*22} 12v42l${-s*22} 12h${-s*62}q${-s*7} -33 0 -66z" fill="var(--steel)" ${INK} stroke-width="2.2"/><path d="M${P(x-s*14,y+12)}h${s*76}l${s*6} 9l${-s*22} 10h${-s*60}z" fill="var(--steel2)"/>`}
    h+=section(360,350,48,'wire');
    return{box:[0,60,720,370],px:W,svg:h,dims:
      dim('d',440,y-W/2,440,y+W/2,{out:1,ty:y-W/2-40})+dim('e',26,y,186,y,{off:-92,ty:y-112})+dim('h',612,y-41,612,y+41,{tx:626,ty:y,an:'start'})+
      `<text class="cap" x="424" y="350" dominant-baseline="central">6 × 36, steel core</text>`}},
  roundsling(){const W=54,cx=360,t=100,b=390,r=78;let h='';
    const c=join(seg([cx-r,b-r],[cx-r,t+r],30),arc(cx,t+r,r,Math.PI,2*Math.PI,50),seg([cx+r,t+r],[cx+r,b-r],30),arc(cx,b-r,r,0,Math.PI,50));
    h+=rope(c,W,'sleeve',{fill:'var(--fib)',sw:2.2,fine:1.3,closed:1});
    h+=`<rect x="${cx-r-32}" y="212" width="64" height="66" rx="3" fill="var(--trace)" ${INK} stroke-width="2"/>`+[228,240,252,264].map((y,i)=>line(cx-r-22,y,cx-r+(i%2?8:20),y,1.6,'style="stroke:var(--sheet)"')).join('');
    for(const x of[cx-r,cx+r])h+=`<g transform="rotate(90 ${x} 325)">${brk(x,325,W)}</g>`;
    return{box:[0,40,720,420],px:W,svg:h,dims:
      dim('d',cx+r-W/2,210,cx+r+W/2,210,{out:1,tx:cx+r+W/2+34,ty:210,an:'start'})+dim('l',cx-r-W/2,t-W/2,cx-r-W/2,b+W/2,{off:62,tx:cx-r-W/2-76,ty:246,an:'end'})}},
  bridle(){const W=20,cx=360,t=96;let h='';const a=Math.PI/3,Ln=300;
    for(const s of[-1,1]){const p0=[cx+s*14,t+62],p1=[cx+s*(14+Ln*Math.cos(a)),t+62+Ln*Math.sin(a)];
      h+=hook(p1[0]+s*4,p1[1]+14,.86,s>0);
      h+=rope(seg(p0,p1,40),W,'wire');
      for(const q of[.13,.86]){const x=p0[0]+(p1[0]-p0[0])*q,y=p0[1]+(p1[1]-p0[1])*q,ux=s*Math.cos(a),uy=Math.sin(a);h+=`<path d="${poly([[-22,-15],[18,-15],[26,-9],[26,9],[18,15],[-22,15]].map(([m,n])=>{const k=q<.5?1:-1;return[x+ux*m*k-uy*n*s,y+uy*m*k+ux*n*s]}),1)}" fill="var(--steel)" ${INK} stroke-width="2"/>`}
      h+=circ(p0[0]+s*2,p0[1]-4,12)+circ(p0[0]+s*2,p0[1]-4,5,'var(--sheet)',1.6)}
    h+=bar(join(seg([cx-30,t+26],[cx-30,t+4],8),arc(cx,t+4,30,Math.PI,2*Math.PI,40),seg([cx+30,t+4],[cx+30,t+30],8),arc(cx,t+30,30,0,Math.PI,40)),15,{closed:1});
    const by=t+62+Ln*Math.sin(a);
    return{box:[0,44,720,500],px:W,svg:h,dims:
      dim('d',cx+14+150*.62-10,t+62+261*.62+5,cx+14+150*.62+8,t+62+261*.62-5,{out:1,tx:cx+14+150*.62+40,ty:t+62+261*.62-20,an:'start'})+
      dim('l',cx-14,t+62,cx-164,by,{off:54,tx:200,ty:250,an:'end'})+
      `<g class="dm"><path d="M${P(cx-120,by-14)}H${cx+120}M${P(cx+82,by-14)}A68 68 0 0 0 ${P(cx+164-14-34,by-59-14)}" fill="none" stroke="var(--mag)" stroke-width="1.6" stroke-dasharray="6 5"/><text x="${cx+52}" y="${by-36}" text-anchor="middle">60°</text></g>`}},
  thimble(){let h='';const c=thimbleLine(96,220,264,190,1,25);
    h+=`<path d="${poly(thimbleLine(118,220,226,150,1,10),1)}" fill="var(--steel2)" ${INK} stroke-width="1.6"/>`+circ(262,220,43,'var(--sheet)');
    h+=bar(c,46);
    h+=`<ellipse cx="86" cy="211" rx="8" ry="0" fill="none"/>`;
    const x=540;h+=`<rect x="${x-34}" y="102" width="68" height="236" rx="34" fill="var(--steel)" ${INK} stroke-width="2.2"/><path d="M${x+12} 104q22 8 22 32v168q0 24 -22 32z" fill="var(--steel2)"/><rect x="${x-34}" y="102" width="68" height="236" rx="34" fill="none" ${INK} stroke-width="2.2"/>`+line(x-34,136,x+34,136,1.2)+line(x-34,304,x+34,304,1.2)+box(x-5,182,10,76,2,'var(--steel2)',1.6);
    return{box:[0,36,720,390],px:46,svg:h,dims:
      dim('d',242,79+23,242,125+23,{out:1,tx:242,ty:64})+dim('h',219,220,305,220,{tx:262,ty:238})+dim('l',92,338,383,338,{off:28,ty:386})+dim('w',x-34,338,x+34,338,{off:28,ty:386})}},
  stretcher(){const W=44,y=200;let h='';
    const g=52,x0=168,x1=552;
    h+=bar(thimbleLine(x0+4,y,140,92,-1),18)+bar(thimbleLine(x1-4,y,140,92,1),18);
    const loopL=arc(x0-94,y,70,-Math.PI/2,-Math.PI*1.5,40);
    const top=join([[x1,y-g/2]],[[x1,y-g/2]]);
    const cl=(s)=>join(bez([360,y+s*g/2],[270,y+s*g/2],[x0+30,y+s*g/2],[x0-6,y+s*(g/2+10)],20),bez([x0-6,y+s*(g/2+10)],[x0-50,y+s*56],[x0-60,y+s*70],[x0-94,y+s*70],20));
    const L1=join(cl(-1),loopL,cl(1).reverse());
    h+=rope(L1,W,'b8')+rope(mirror(L1,360).reverse(),W,'b8');
    h+=bar(thimbleLine(x0-6,y,122,84,-1),13)+bar(thimbleLine(x1+6,y,122,84,1),13);
    for(const x of[196,300,420,524]){h+=`<rect x="${x-20}" y="${y-54}" width="40" height="108" rx="5" fill="var(--mute2)" ${INK} stroke-width="2"/>`+[-12,-4,4,12].map(k=>line(x+k,y-53,x+k,y+53,1)).join('')}h+=brk(360,y,W*2.3);
    return{box:[-34,60,788,320],px:W,svg:h,dims:
      dim('d',250,y-g/2-W/2,250,y-g/2+W/2,{out:1,ty:y-g/2-W/2-42})+dim('l',-18,y,738,y,{off:122,ty:y+142})}},
  link(){let h='';const cx=230,d=40;
    for(const s of[-1,1])h+=bar(join(bez([cx+s*62,120],[cx+s*62,200],[cx+s*104,220],[cx+s*104,300],30),seg([cx+s*104,300],[cx+s*104,384],8)),d,{flip:s>0});
    h+=box(cx-100,100,200,40,4)+`<rect x="${cx-86}" y="78" width="48" height="84" rx="14" fill="var(--steel)" ${INK} stroke-width="2.2"/><rect x="${cx+38}" y="78" width="48" height="84" rx="14" fill="var(--steel)" ${INK} stroke-width="2.2"/>`+box(cx-116,92,18,56,3,'var(--steel2)')+box(cx+98,92,20,56,3,'var(--steel2)');
    h+=`<path d="M${cx-82} 336q-0 0 0 0q82 30 164 0v72q-82 -30 -164 0z" fill="var(--steel)" ${INK} stroke-width="2.2"/><path d="M${cx-82} 384q82 -26 164 0v24q-82 -30 -164 0z" fill="var(--steel2)"/>`;
    for(const s of[-1,1])h+=`<rect x="${cx+s*104-24}" y="326" width="48" height="92" rx="16" fill="var(--steel)" ${INK} stroke-width="2.2"/>`+box(cx+s*136-9,346,18,52,3,'var(--steel2)');
    const sx=560;h+=`<path d="M${sx-22} 120V372M${sx+22} 120V372" ${INK} stroke-width="2.2"/><rect x="${sx-22}" y="120" width="44" height="252" fill="var(--steel)"/><path d="M${sx+7} 120h15v252h-15z" fill="var(--steel2)"/><path d="M${sx-22} 120V372M${sx+22} 120V372" ${INK} stroke-width="2.2"/>`+circ(sx,120,42)+circ(sx,120,20,'var(--steel2)')+circ(sx,372,46)+circ(sx,372,24,'var(--steel2)');
    return{box:[0,14,720,480],px:d,svg:h,dims:
      dim('d',sx-20,120,sx+20,120,{off:-66,ty:34})+dim('w',cx-82,372,cx+82,372,{off:70,ty:462})+dim('l',cx,140,cx,350,{tx:cx+10,ty:240,an:'start'})}},
  sample(kind,o={}){const W=o.W||92,y=170;let h='';
    if(o.jacket){h+=rope(seg([300,y],[690,y],70),W*.78,'b12')+whip(664,y,W*.78);h+=rope(seg([30,y],[340,y],60),W,'braid',{fill:'var(--mute2)',pick:'var(--mute2)',trace:'var(--fib)'});
      h+=`<path d="M340 ${y-W/2}q12 ${W*.25} -4 ${W*.5}t4 ${W*.5}" fill="none" ${INK} stroke-width="2.4"/>`}
    else h+=rope(seg([30,y],[690,y],90),W,kind)+whip(660,y,W);
    h+=`<path d="M22 ${y-W/2-6}h12v${W+12}h-12z" fill="var(--sheet)"/><path d="M34 ${y-W*.6}c9 ${W*.35} -9 ${W*.7} 0 ${W*1.2}" fill="none" ${INK} stroke-width="1.6"/>`;
    h+=section(150,360,70,o.jacket?'jacket':kind);
    return{box:[0,50,720,410],px:W,svg:h,dims:dim('d',230,y-W/2,230,y+W/2,{out:1,ty:y-W/2-42})+`<text class="cap" x="244" y="360" dominant-baseline="central">Section through the rope</text>`}},
};
// small parts used on the home page
export const part={circ,box,line,bar,hexR,INK,whip,hook,P};
