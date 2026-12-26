import {rope,seg,bez,arc,join,INK,part} from './draw.js';
const {circ,box,line,P}=part;
const f=(d,fill,sw=2.4,x='')=>`<path d="${d}" fill="${fill}" ${INK} stroke-width="${sw}" ${x}/>`;
const mag=(d,w=5)=>`<path d="${d}" fill="none" stroke="var(--mag)" stroke-width="${w}" stroke-linecap="round"/>`;
const man=(x,y,s=1,arm=1)=>`<g transform="translate(${x} ${y}) scale(${s} 1)">${f('M-7 0L-5 -20L-8 -40Q0 -47 8 -40L5 -20L7 0L2 0L0 -17L-2 0Z','var(--sheet)',1.8)}<circle cx="0" cy="-50" r="6" fill="var(--sheet)" ${INK} stroke-width="1.8"/><path d="M-8 -51q0 -9 8 -9t8 9z" fill="var(--fib)" ${INK} stroke-width="1.8"/><path d="M6 -38L${arm?'20 -48':'14 -24'}" fill="none" ${INK} stroke-width="3.4"/></g>`;
export const sag=(a,b,s)=>`M${P(a[0],a[1])}Q${P((a[0]+b[0])/2,(a[1]+b[1])/2+s*2)} ${P(b[0],b[1])}`;

export function scene(root){
  const tag=(href,x,y,t,lx1,ly1,lx2,ly2,hit,gear)=>`<a href="${root}${href}/" class="tag">${gear}<rect x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" fill="transparent"/><path d="M${lx1} ${ly1}L${lx2} ${ly2}" stroke="var(--mag)" stroke-width="1.8" fill="none"/><circle cx="${lx2}" cy="${ly2}" r="4.5" fill="var(--mag)"/><text x="${x}" y="${y}" text-anchor="middle">${t}</text></a>`;
  // crane
  let lat='';const b0=[176,196],b1=[570,52];const n=13;
  for(let i=0;i<=n;i++){const t=i/n,x=b0[0]+(b1[0]-b0[0])*t,y=b0[1]+(b1[1]-b0[1])*t,h=26*(1-t*.62),ux=.34,uy=.94;const p=i%2?[x-ux*h/2*-1,y-uy*h/2]:[x+ux*h/2*-1,y+uy*h/2];lat+=(i?'L':'M')+P(p[0],p[1])}
  const crane=
    f('M58 410L74 322H196L212 410H190L178 344H92L80 410Z','var(--steel)')+box(48,404,46,12,2,'var(--steel2)')+box(176,404,46,12,2,'var(--steel2)')+
    box(108,228,54,94,0,'var(--steel)')+line(108,322,162,276,1.5)+line(162,322,108,276,1.5)+line(108,276,162,228,1.5)+line(162,276,108,228,1.5)+line(108,276,162,276,1.5)+
    f('M112 96L66 170H150L128 96Z','none')+line(120,96,570,50,1.8)+line(120,96,373,124,1.8)+line(120,96,64,176,1.8)+
    f('M40 166H186V230H56L40 210Z','var(--fib)')+f('M150 180H198L206 212V230H150Z','var(--sheet)')+line(174,180,176,230,1.5)+
    line(60,182,60,204,1.5)+line(72,182,72,204,1.5)+line(84,182,84,204,1.5)+
    `<path d="M${P(b0[0]-4,b0[1]-12)}L${P(b1[0]-2,b1[1]-5)}M${P(b0[0]+4,b0[1]+13)}L${P(b1[0]+2,b1[1]+5)}" fill="none" ${INK} stroke-width="3"/><path d="${lat}" fill="none" ${INK} stroke-width="1.6"/>`+
    circ(570,52,11,'var(--steel)');
  const load=`<g id="load"><path d="M566 60V150M578 58V150" ${INK} stroke-width="1.8" fill="none"/>${f('M558 150H586V176L578 188H566L558 176Z','var(--steel)')}${circ(572,166,5,'var(--sheet)',1.6)}<path d="M572 188v5c-9 1 -9 14 1 14c8 0 9 -7 7 -11" fill="none" ${INK} stroke-width="4.5"/>
    ${box(508,284,128,70,10,'var(--fib)')}${box(508,304,128,28,0,'var(--sheet)',1.8)}<path d="M520 284v-10h16v10M608 284v-10h16v10" fill="var(--steel)" ${INK} stroke-width="2"/>${line(530,354,530,362)}${line(614,354,614,362)}</g>`;
  const sling=`<g id="sling">${mag('M572 205a9 10 0 1 0 .1 0',4.5)}${mag('M568 226L530 268M576 226L614 268',5)}${mag('M530 266a7 7 0 1 0 .1 0M614 266a7 7 0 1 0 .1 0',4)}</g>`;
  // supply boat
  const wins=(x,y,n,w,h,g)=>Array.from({length:n},(_,i)=>box(x+i*(w+g),y,w,h,1,'var(--steel2)',1.6)).join('');
  const osv=
    f('M520 420H826V364H1024Q1016 420 972 505H540Q520 470 520 420Z','var(--steel)')+f('M521 454H1000L985 482H527Q522 470 521 454Z','var(--ink)',0)+
    line(826,392,1019,392,1.6)+
    f('M846 306H1000V364H846Z','var(--sheet)')+wins(860,322,6,12,14,11)+f('M862 258H992V306H862Z','var(--sheet)')+wins(874,272,5,12,14,11)+
    f('M850 212H1000L992 258H858Z','var(--sheet)')+f('M860 222H990L985 244H864Z','var(--steel2)',1.6)+[886,912,938,962].map(x=>line(x,222,x,244,1.4)).join('')+
    line(842,212,1008,212,4)+line(928,212,928,132)+line(906,152,950,152)+line(912,176,944,176)+f('M914 138h28v7h-28z','var(--sheet)',1.8)+
    f('M832 364V296H854V364Z','var(--fib)')+line(832,308,854,308,1.6)+
    [540,580,620,660,700,800].map(x=>line(x,420,x,398,1.8)).join('')+line(540,398,712,398,1.8)+line(540,409,712,409,1.2)+
    circ(527,424,7,'var(--steel2)',2)+
    f('M716 420L740 380L764 380L788 420Z','var(--steel)')+man(660,420,-1)+
    `<path d="M1002 380h12" ${INK} stroke-width="4"/>`;
  const reel=circ(752,366,46,'var(--sheet)')+`<g fill="none" stroke="var(--mag)"><circle cx="752" cy="366" r="36" stroke-width="5"/><circle cx="752" cy="366" r="28" stroke-width="5"/><circle cx="752" cy="366" r="20" stroke-width="5"/></g>`+circ(752,366,9,'var(--steel)');
  const barge=
    f('M1086 440H1284L1270 500H1100Z','var(--steel)')+f('M1090 460H1279L1274 482H1095Z','var(--ink)',0)+
    [[1130,421],[1168,421],[1206,421],[1149,388],[1187,388],[1168,355]].map(([x,y])=>circ(x,y,18.5,'var(--fib)')+circ(x,y,12,'var(--sheet)',1.6)).join('')+line(1106,440,1106,404)+line(1232,440,1232,404)+
    f('M1262 440v-9h14v9','var(--steel2)');
  const tug=
    f('M1410 446Q1470 456 1520 434L1574 412Q1572 462 1548 500H1424Q1410 480 1410 446Z','var(--steel)')+f('M1411 462Q1480 466 1564 458L1554 482H1418Q1412 474 1411 462Z','var(--ink)',0)+
    f('M1462 452V396H1540V427L1520 434Q1490 446 1462 452Z','var(--sheet)')+wins(1472,408,3,12,13,10)+f('M1474 352H1534L1540 396H1468Z','var(--sheet)')+f('M1480 362H1529L1532 380H1477Z','var(--steel2)',1.6)+line(1496,362,1495,380,1.4)+line(1513,362,1514,380,1.4)+line(1466,352,1540,352,3.6)+
    line(1504,352,1504,292)+line(1490,312,1518,312)+f('M1448 452V404H1464V452Z','var(--fib)')+line(1448,414,1464,414,1.5)+
    circ(1434,442,11,'var(--steel2)')+`<path d="M1571 420q9 6 7 18q-2 9 -9 12" fill="var(--steel2)" ${INK} stroke-width="2"/>`;
  let wave='M-20 470';for(let x=-20;x<1640;x+=40)wave+='q10 -5 20 0t20 0';
  const chop=[[430,512],[700,540],[905,522],[1180,535],[1340,512],[1500,540],[600,572],[1050,574],[1420,580]].map(([x,y])=>`M${x} ${y}q9 -5 18 0t18 0`).join('');
  return`<svg class="scene" viewBox="0 0 1600 600" role="img" aria-label="Drawing of a dock: a crane loads a buoy onto a supply boat moored by the stern, and a tug tows a barge. Mooring lines, lifting slings, a rope reel and a towline are drawn in magenta.">
  ${crane}
  <g class="bob" data-a="3.2" data-p="0">${osv}</g>${load}
  <g class="bob" data-a="4" data-p="1.7">${barge}</g><g class="bob" data-a="5" data-p="3">${tug}</g>
  <path d="${wave}V610H-20Z" fill="var(--shallow)" ${INK} stroke-width="2.4"/><path d="${chop}" fill="none" stroke="var(--ink)" stroke-width="1.6" opacity=".35" stroke-linecap="round"/>
  <path d="M-10 410H346V610H-10Z" fill="var(--land)" ${INK} stroke-width="2.4"/><path d="M-10 428H346M346 410h-26v200" fill="none" ${INK} stroke-width="1.6"/>${box(338,440,18,44,8,'var(--ink)',0)}${box(338,520,18,44,8,'var(--ink)',0)}
  ${f('M300 410V396Q292 392 292 384H332Q332 392 324 396V410Z','var(--steel2)')}${man(262,410,1)}
  ${tag('mooring',430,348,'Mooring',430,360,430,436,[352,316,156,130],`<g id="ml">${mag(sag([328,398],[527,424],20))}${mag(sag([328,392],[527,434],30))}</g>`)}
  ${tag('lifting',690,196,'Lifting',650,204,604,250,[520,170,230,106],sling)}
  <g class="bob" data-a="3.2" data-p="0">${tag('synthetic-rope',742,262,'Synthetic rope',752,274,752,328,[640,232,204,180],reel)}</g>
  ${tag('towing',1350,392,'Towing',1350,404,1350,452,[1286,360,124,112],`<g id="tl">${mag(sag([1276,434],[1434,436],17))}</g>`)}
  </svg>`;
}
const W=20,y=120;
const rp=(a,b)=>rope(seg([a,y],[b,y],20),W,'b12',{fine:.7,sw:1.6});
export const STEPS=[
 ['Off the reel','We buy rope and wire on full reels and cut from them, so odd lengths are not a special order.',
  circ(118,180,78,'var(--steel)')+circ(118,180,70,'var(--fib)',1.6)+[60,50].map(r=>circ(118,180,r,'none',1.6)).join('')+circ(118,180,40,'var(--steel)')+circ(118,180,9,'var(--sheet)',1.8)+rp(118,330)+circ(118,180,78,'none')+f('M66 262L118 180L170 262','none')+line(0,262,320,262,3)],
 ['Measured under load','Rope gets longer when it is pulled. We mark the length with tension on, so it is right in use.',
  rp(-10,330)+box(20,146,280,24,2,'var(--fib)',1.8)+Array.from({length:21},(_,i)=>line(30+i*13,146,30+i*13,i%5?152:160,i%5?1.2:2)).join('')+f('M95 88h16v22l-8 10l-8 -10z','var(--mag)',1.8)+f('M225 88h16v22l-8 10l-8 -10z','var(--mag)',1.8)+line(103,76,233,76,1.6,'style="stroke:var(--mag)"')+line(0,262,320,262,3)+line(50,170,50,262)+line(270,170,270,262)],
 ['Spliced','Eyes are spliced by hand and pressed sleeves are done on our own machine. Nothing is sent out.',null],
 ['Pull-tested','Each sling goes on the test bed before it goes on the truck. You get the certificate with it.',
  null],
 ['Tagged','A steel tag carries the load, the length and a serial number, so any sling can be traced back to its test.',null],
];
const eye=(x,len,wd,dir=1)=>{const q=W*.42,r=wd/2,cx=x+dir*(len-r),a=bez([x,y-q],[x+dir*len*.3,y-q],[cx-dir*r*.9,y-r],[cx,y-r],26),t=arc(cx,y,r,-Math.PI/2,Math.PI/2,30).map(p=>dir>0?p:[2*cx-p[0],p[1]]);return join(a,t,a.map(p=>[p[0],2*y-p[1]]).reverse())};
STEPS[2][2]=rope(eye(124,170,112),W,'b12',{fine:.7,sw:1.6})+rope(seg([-10,y],[130,y],20),u=>W*(1+.35*Math.min(1,u/120)),'b12',{fine:.7,sw:1.6})+box(114,y-18,26,36,4,'var(--trace)',1.8)+[121,127,133].map(x=>line(x,y-17,x,y+17,1)).join('')+f('M250 206l46 -20q8 -2 9 5q0 5 -6 7l-46 14z','var(--fib)',1.8)+f('M252 206L196 226L190 224L248 199Z','var(--steel)',1.8)+line(0,262,320,262,3);
STEPS[3][2]=line(0,262,320,262,3)+f('M20 154L10 262M34 154L44 262M256 148L248 262M300 148L308 262','none')+box(6,86,44,68,3,'var(--steel)')+box(232,90,90,60,4,'var(--steel)')+line(256,90,256,150,1.6)+line(298,90,298,150,1.6)+box(204,110,30,20,2,'var(--sheet)')+circ(66,120,13,'var(--steel2)')+circ(196,120,13,'var(--steel2)')+rope(eye(112,64,46,-1),11,'b12',{fine:.6,sw:1.5})+rope(eye(150,64,46,1),11,'b12',{fine:.6,sw:1.5})+rope(seg([106,y],[156,y],8),15,'b12',{fine:.6,sw:1.5})+box(106,109,10,22,2,'var(--trace)',1.5)+box(146,109,10,22,2,'var(--trace)',1.5)+circ(131,40,27,'var(--sheet)')+line(131,40,146,24,2.6,'style="stroke:var(--mag)"')+[200,230,260,290,320,350].map(a=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return line(131+c*20,40+s*20,131+c*24,40+s*24,1.4)}).join('')+line(131,67,131,108,1.6);
STEPS[4][2]=rope(eye(120,150,104),W,'b12',{fine:.7,sw:1.6})+rope(seg([-10,y],[126,y],20),u=>W*(1+.35*Math.min(1,u/120)),'b12',{fine:.7,sw:1.6})+box(110,y-18,26,36,4,'var(--trace)',1.8)+[117,123,129].map(x=>line(x,y-17,x,y+17,1)).join('')+`<path d="M124 138C116 158 120 170 128 178" fill="none" ${INK} stroke-width="2"/><g transform="rotate(8 130 176)">${box(84,176,104,62,12,'var(--steel)')}${circ(130,188,4.5,'var(--sheet)',1.6)}<path d="M98 204h76M98 215h58M98 226h68" ${INK} stroke-width="2" fill="none"/></g>`+line(0,262,320,262,3);
