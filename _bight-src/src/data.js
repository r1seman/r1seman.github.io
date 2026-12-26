// Everything a non-technical team would edit lives in this one file (in a real build: in the CMS).
export const BRAND='Bight & Becket';
const seq=(a,f)=>a.map(d=>({d,...f(d)}));
const k=(n,s=1000)=>Math.round(n/s)*s;
const r2=n=>Math.round(n*100)/100;
const fr=(n,s=8)=>Math.round(n*s)/s;
const C={d:{k:'d',n:'Diameter',u:'in'},e:{k:'e',n:'Eye length',u:'ft'},mbl:{k:'mbl',n:'Breaking load',u:'lbf'},w:{k:'w',n:'Weight',u:'lbft'},wll:{k:'wll',n:'Working load',u:'t'},kg:{k:'kg',n:'Weight each',u:'lb'}};
const rope=(sz,m,p,w,e)=>seq(sz,d=>({...(e?{e:e(d)}:{}),mbl:k(m*Math.pow(d,p)),w:r2(w*d*d)}));

export const GROUPS=[
 {id:'mooring',n:'Mooring',t:'Lines, tails and links that hold a ship to the dock.',long:'Lines, tails and links that hold a ship to the dock. Say what breaking load you need and the list shows the smallest size that does it.'},
 {id:'towing',n:'Towing',t:'Towlines, stretchers and thimbles for tugs and barges.',long:'Towlines, stretchers and thimbles for tugs and barges. Say what breaking load you need and the list shows the smallest size that does it.'},
 {id:'lifting',n:'Lifting',t:'Shackles, slings and bridles that go between the hook and the load.',long:'Shackles, slings and bridles that go between the hook and the load. Say what you are lifting and the list shows the smallest size that does it.'},
 {id:'synthetic-rope',n:'Synthetic rope',t:'Rope by the foot, cut and finished to your length.',long:'Rope by the foot, cut and finished to your length. Say what breaking load you need and the list shows the smallest size that does it.'},
];
export const INDUSTRIES=[
 {id:'ports-and-terminals',n:'Ports and terminals',t:'What a terminal goes through fastest: lines, tails, and the links between them.',p:['hmpe-mooring-line','polyester-mooring-line','nylon-mooring-tail','mooring-link','polypropylene-rope']},
 {id:'towage-and-salvage',n:'Towage and salvage',t:'Gear for the tug end and the barge end of a tow, plus spares for when a line parts.',p:['hmpe-towline','tow-stretcher','tube-thimble','bow-shackle','hmpe-mooring-line']},
 {id:'offshore',n:'Offshore',t:'For supply boats and platforms: lifting sets, winch rope and mooring gear that lives in salt water.',p:['jacketed-winch-rope','bow-shackle','wire-rope-sling','two-leg-bridle','nylon-mooring-tail']},
 {id:'shipyards-and-construction',n:'Shipyards and construction',t:'Slings and shackles for daily lifts, and rope for everything else in the yard.',p:['round-sling','wire-rope-sling','two-leg-bridle','bow-shackle','nylon-rope']},
];
const S1=[1,1.25,1.5,1.75,2,2.25,2.5,2.75,3],eye=d=>d<1.5?4:d<2.25?6:8;
export const PRODUCTS=[
 {id:'hmpe-mooring-line',g:'mooring',n:'HMPE mooring line',s:'Twelve-strand line that floats, weighs about an eighth of wire the same size, and comes with an eye spliced in our shop.',
  dr:['mooring','b12'],tb:[8,72,708,236],cols:[C.d,C.e,C.mbl,C.w],rows:rope(S1,100000,1.93,.22,eye),pick:3,
  f:[['Material','High-modulus polyethylene (HMPE)'],['Lay','12-strand, torque free'],['In water','Floats'],['Eyes','One or two, with or without a cover']],src:['Norwind Ropes','Tresco Cordage','Harbor Fibre'],with:['nylon-mooring-tail','mooring-link']},
 {id:'polyester-mooring-line',g:'mooring',n:'Polyester mooring line',s:'Double-braided line that sinks, so it stays clear of propellers. Takes wear on chocks and fairleads well.',
  dr:['mooring','braid'],tb:[8,72,708,236],cols:[C.d,C.e,C.mbl,C.w],rows:rope(S1,41000,1.95,.34,eye),pick:4,
  f:[['Material','Polyester, core and cover'],['Lay','Double braid'],['In water','Sinks'],['Marker','Blue yarns in the cover']],src:['Norwind Ropes'],with:['hmpe-mooring-line','polypropylene-rope']},
 {id:'nylon-mooring-tail',g:'mooring',n:'Nylon mooring tail',s:'A short stretchy length that goes on the end of a stiff line. It soaks up the surge so the line and the winch do not.',
  dr:['tail','b8'],tb:[0,104,720,192],cols:[C.d,{k:'l',n:'Overall length',u:'ft'},C.e,C.mbl,C.w],rows:seq([1.5,1.75,2,2.25,2.5,3],d=>({l:36,e:6,mbl:k(31000*d**1.95),w:r2(.26*d*d)})),pick:2,
  f:[['Material','Nylon'],['Lay','8-strand plaited'],['Eyes','Both ends, covered against chafe'],['Fits','Wire or HMPE lines, with a mooring link']],src:['Norwind Ropes','Tresco Cordage'],with:['mooring-link','hmpe-mooring-line']},
 {id:'mooring-link',g:'mooring',n:'Mooring link',s:'Joins a wire or HMPE line to its tail. The line goes round the straight pin, the tail sits in the curved roller.',
  dr:['link'],solid:1,tb:[60,60,600,390],cols:[{k:'d',n:'Upper pin',u:'in'},{k:'w',n:'Roller width',u:'in'},{k:'l',n:'Inside length',u:'in'},C.wll,C.kg],rows:seq([1.5,1.75,2,2.5,3],d=>({w:fr(4.1*d),l:fr(5.25*d),wll:Math.round(14*d*d),kg:Math.round(9*d**2.8)})),pick:2,
  f:[['Material','Forged alloy steel'],['Finish','Hot-dip galvanized'],['Pin','Locked with a keeper plate']],src:['Calder Forge'],with:['nylon-mooring-tail','hmpe-mooring-line']},
 {id:'hmpe-towline',g:'towing',n:'HMPE towline',s:'Main towline with a steel thimble spliced into the end, so the shackle bears on steel and not on the rope.',
  dr:['towline','b12'],tb:[8,72,708,236],cols:[C.d,{k:'e',n:'Thimble length',u:'in'},C.mbl,C.w],rows:rope([1.5,1.75,2,2.25,2.5,2.75,3],100000,1.93,.22,d=>fr(7*d,2)),pick:3,
  f:[['Material','High-modulus polyethylene (HMPE)'],['Lay','12-strand, torque free'],['Tug end','Tube thimble, galvanized'],['Length','Cut to order']],src:['Norwind Ropes','Harbor Fibre'],with:['tow-stretcher','tube-thimble','bow-shackle']},
 {id:'tow-stretcher',g:'towing',n:'Tow stretcher',s:'An endless nylon loop with a thimble at each end. Goes between the towline and the pennant to take the jerk out of a swell.',
  dr:['stretcher'],tb:[-30,112,780,176],cols:[C.d,{k:'l',n:'Overall length',u:'ft'},C.mbl],rows:seq([2,2.5,3,3.5,4],d=>({l:40,mbl:k(56000*d**1.93)})),pick:1,
  f:[['Material','Nylon, 8-strand plaited'],['Ends','Two thimbles, seized'],['Made','To order, in our shop']],src:['Norwind Ropes','Tresco Cordage'],with:['hmpe-towline','bow-shackle']},
 {id:'tube-thimble',g:'towing',n:'Tube thimble',s:'Keeps a spliced eye open and carries the shackle pin. Welded from tube, with a plate in the middle.',
  dr:['thimble'],solid:1,tb:[70,84,560,256],cols:[{k:'d',n:'Tube diameter',u:'in'},{k:'h',n:'Pin hole',u:'in'},{k:'l',n:'Overall length',u:'in'},{k:'w',n:'Overall width',u:'in'},C.kg],rows:seq([1.5,2,2.5,3,3.5],d=>({h:fr(1.87*d),l:fr(6.3*d),w:fr(1.48*d),kg:Math.round(3.4*d**2.9)})),pick:1,
  f:[['Material','Steel tube and plate'],['Finish','Hot-dip galvanized'],['Fits','Towlines and pennants']],src:['Calder Forge'],with:['hmpe-towline','bow-shackle']},
 {id:'bow-shackle',g:'lifting',n:'Bow shackle, bolt type',s:'The bolt is held by a nut and a cotter pin, so the shackle can stay in place for months without backing off.',
  dr:['shackle'],solid:1,tb:[90,130,560,400],three:1,cols:[{k:'d',n:'Size',u:'in'},{k:'w',n:'Inside width',u:'in'},{k:'l',n:'Inside length',u:'in'},{k:'p',n:'Bolt',u:'in'},C.wll,C.kg],
  rows:[[.5,2,.8],[.625,3.25,1.6],[.75,4.75,2.7],[.875,6.5,4.2],[1,8.5,6.1],[1.25,12,11.5],[1.5,17,20],[1.75,25,31],[2,35,46]].map(([d,t,kg])=>({d,w:fr(1.69*d,16),l:fr(3.75*d,16),p:fr(1.125*d,8)||d,wll:t,kg})),pick:4,
  f:[['Material','Forged carbon steel, alloy bolt'],['Finish','Hot-dip galvanized'],['Safety factor','6 to 1'],['Side loads','Reduce the working load']],src:['Calder Forge'],with:['wire-rope-sling','two-leg-bridle','round-sling']},
 {id:'wire-rope-sling',g:'lifting',n:'Wire rope sling',s:'Eye at each end, pressed steel sleeves, made to the length you give us and pull-tested before it leaves.',
  dr:['wiresling'],tb:[4,120,712,160],cols:[C.d,{k:'e',n:'Eye length',u:'in'},{k:'h',n:'Eye width',u:'in'},{...C.wll,n:'Working load, straight pull'},C.w],rows:seq([.375,.5,.625,.75,.875,1,1.25,1.5],d=>({e:fr(16*d,1),h:fr(8*d,1),wll:Math.round(8.9*d*d*10)/10,w:r2(1.85*d*d)})),pick:3,
  f:[['Rope','6 × 36 bright wire, steel core'],['Sleeves','Pressed carbon steel'],['Safety factor','5 to 1'],['Length','Any, from 3 ft']],src:['Ostrander Wire','Tresco Cordage','Calder Forge'],with:['bow-shackle','two-leg-bridle']},
 {id:'round-sling',g:'lifting',n:'Round sling',s:'Soft polyester loop for painted, machined or odd-shaped loads that a wire sling would mark.',
  dr:['roundsling'],tb:[180,60,360,370],cols:[{k:'d',n:'Width under load',u:'in'},{k:'l',n:'Length',u:'ft'},{...C.wll,n:'Working load, straight pull'},C.kg],rows:[[1.25,6,1.2,1.4],[1.5,6,2.4,2.1],[2,8,3.8,4.2],[2.5,10,6,8],[3,12,9.5,13.5],[4,16,14,26]].map(([d,l,wll,kg])=>({d,l,wll,kg})),pick:2,
  f:[['Material','Polyester core and sleeve'],['Label','Load, length and serial number sewn in'],['Safety factor','5 to 1']],src:['Tresco Cordage'],with:['bow-shackle','wire-rope-sling']},
 {id:'two-leg-bridle',g:'lifting',n:'Two-leg wire bridle',s:'Two slings on one master link, with latched hooks. The working load is given for legs at 60 degrees.',
  dr:['bridle'],tb:[120,50,480,490],cols:[{k:'d',n:'Rope diameter',u:'in'},{k:'l',n:'Leg length',u:'ft'},{...C.wll,n:'Working load at 60°'}],rows:seq([.375,.5,.625,.75,.875,1],d=>({l:d<.6?6:d<.8?8:10,wll:Math.round(8.9*1.73*d*d*10)/10})),pick:2,
  f:[['Rope','6 × 36 bright wire, steel core'],['Hooks','Latched sling hooks'],['Safety factor','5 to 1'],['Made','To order, in our shop']],src:['Ostrander Wire','Calder Forge'],with:['bow-shackle','wire-rope-sling']},
 {id:'jacketed-winch-rope',g:'synthetic-rope',n:'Jacketed winch rope',s:'HMPE core inside a tough polyester jacket. Made for winch drums, where bare rope would wear on the layers below.',
  dr:['sample','b12',{jacket:1}],tb:[14,100,696,140],cols:[{...C.d,n:'Diameter over jacket'},C.mbl,C.w],rows:rope([.5,.625,.75,.875,1,1.25,1.5],62000,1.93,.29),pick:4,
  f:[['Core','12-strand HMPE'],['Jacket','Braided polyester'],['Sold','By the foot, or on a reel']],src:['Harbor Fibre'],with:['hmpe-towline','bow-shackle']},
 {id:'nylon-rope',g:'synthetic-rope',n:'Three-strand nylon',s:'The everyday rope: stretches, splices easily, and tells you when it is worn out.',
  dr:['sample','laid'],tb:[14,100,696,140],cols:[C.d,C.mbl,C.w],rows:rope([.5,.625,.75,1,1.25,1.5,2],24500,1.95,.25),pick:3,
  f:[['Material','Nylon'],['Lay','3-strand twisted'],['In water','Sinks'],['Sold','By the foot, or on a 600 ft reel']],src:['Tresco Cordage','Norwind Ropes'],with:['polypropylene-rope','round-sling']},
 {id:'polypropylene-rope',g:'synthetic-rope',n:'Eight-strand polypropylene',s:'Light, cheap and it floats. Used for messenger lines, and wherever a rope will be cut off and thrown away.',
  dr:['sample','b8'],tb:[14,100,696,140],cols:[C.d,C.mbl,C.w],rows:rope([.5,.75,1,1.25,1.5,2],15500,1.93,.18),pick:2,
  f:[['Material','Polypropylene'],['Lay','8-strand plaited'],['In water','Floats'],['Sold','By the foot, or on a 600 ft reel']],src:['Harbor Fibre','Tresco Cordage'],with:['nylon-rope','polyester-mooring-line']},
];
export const byId=id=>PRODUCTS.find(p=>p.id===id);

// ---- units ----------------------------------------------------------------
const gcd=(a,b)=>b?gcd(b,a%b):a;
export function frac(n,s=16){let w=Math.floor(n+1e-6),q=Math.round((n-w)*s);if(q===s){w++;q=0}if(!q)return''+w;const g=gcd(q,s);return(w?w+'-':'')+q/g+'/'+s/g}
export function parse(t){t=(''+t).trim().replace(/,/g,'');let m;if(m=t.match(/^(\d+)[\s-]+(\d+)\/(\d+)$/))return+m[1]+m[2]/m[3];if(m=t.match(/^(\d+)\/(\d+)$/))return m[1]/m[2];return/^\d*\.?\d+$/.test(t)?+t:NaN}
const th=n=>n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');
export const UNIT={in:['in','mm'],ft:['ft','m'],lbf:['lb','kN'],lbft:['lb/ft','kg/m'],lb:['lb','kg'],t:['t','t']};
export function val(v,u,met){if(v==null||Number.isNaN(v))return'';
  if(u==='in')return met?''+Math.round(v*25.4):frac(v);
  if(u==='ft')return met?(v*.3048).toFixed(1):''+v;
  if(u==='lbf')return met?th(Math.round(v*.00444822)):th(v);
  if(u==='lbft')return met?(v*1.48816).toFixed(2):v.toFixed(2);
  if(u==='lb')return met?(v*.453592<10?(v*.453592).toFixed(1):''+Math.round(v*.453592)):''+v;
  return''+v}
export const full=(v,u,met)=>val(v,u,met)+' '+UNIT[u][met?1:0];
// scale bar: a round length that comes out between 55 and 150 px
export const barText=(p,t)=>(p.solid?'Scale: bar is ':'Thickness scale: bar is ')+t;
export function scaleBar(pxPerIn,met){const L=met?[10,20,50,100,200,500,1000]:[.5,1,2,3,6,12,24,36];const one=met?pxPerIn/25.4:pxPerIn;let b=L[0];for(const l of L)if(l*one<=150)b=l;return{px:Math.round(b*one*10)/10,t:met?(b>=1000?b/1000+' m':b+' mm'):b>=12?b/12+' ft':frac(b)+' in'}}
