import {PRODUCTS,GROUPS,byId,full,val,frac,parse,scaleBar,barText,UNIT} from './data.js';
import {DRAW} from './draw.js';
import {product,drawing,table,thumb,gate,esc} from './pages.js';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],root=document.body.dataset.root;
// storage may be blocked: fall back to memory
const mem={};const box=(st,k)=>({get(){try{return JSON.parse(window[st].getItem(k))}catch{return mem[k]??null}},set(v){mem[k]=v;try{v==null?window[st].removeItem(k):window[st].setItem(k,JSON.stringify(v))}catch{}}});
const list=box('localStorage','bb-quote'),edits=box('localStorage','bb-edit'),pass=box('sessionStorage','bb-pass'),units=box('localStorage','bb-metric');
const live=id=>{const p=byId(id),e=(edits.get()||{})[id];return e?{...p,...e}:p};
const say=(el,t,bad)=>{el.textContent=t;el.classList.toggle('bad',!!bad)};

// ---- header ---------------------------------------------------------------
const bg=$('.burger'),mob=$('#mob');bg.onclick=()=>{const o=mob.hidden;mob.hidden=!o;bg.setAttribute('aria-expanded',o);bg.textContent=o?'Close':'Menu'};
function count(){const n=(list.get()||[]).length,b=$('[data-qn]');b.hidden=!n;b.textContent=n}count();
const q=$('#q'),hits=$('#hits');
function search(){const raw=q.value.trim().toLowerCase();if(!raw){hits.hidden=true;return}
  const m=raw.match(/(\d+[\s-]+\d+\/\d+|\d+\/\d+|\d*\.?\d+)\s*(in|inch|inches|"|mm)?\s*$/),sz=m?parse(m[1])/(m[2]==='mm'?25.4:1):NaN;
  const words=(m?raw.slice(0,m.index):raw).split(/[^a-z0-9]+/).filter(w=>w.length>1);
  const out=PRODUCTS.map(p=>live(p.id)).map(p=>{const g=GROUPS.find(g=>g.id===p.g).n,t=(p.n+' '+p.s+' '+g+' '+p.f.map(f=>f[1]).join(' ')+(p.rows[0].mbl?' rope line':'')).toLowerCase(),nm=p.n.toLowerCase();
    let s=0;for(const w of words){const v=w.replace(/s$/,'');if(nm.includes(v))s+=3;else if(t.includes(v))s+=1;else return null}
    let i=-1;if(!Number.isNaN(sz)){i=p.rows.findIndex(r=>Math.abs(r[p.cols[0].k]-sz)<.02);if(i<0)return null;s+=1}
    return s||!words.length&&i>=0?{p,i,s}:null}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,7);
  hits.innerHTML=out.length?out.map(({p,i})=>`<a href="${root}gear/${p.id}/${i>=0?'#'+p.rows[i][p.cols[0].k]:''}">${thumb(p,root)}<span><b>${esc(p.n)}</b><span>${i>=0?full(p.rows[i][p.cols[0].k],p.cols[0].u)+', '+(p.rows[i].mbl?full(p.rows[i].mbl,'lbf')+' breaking load':full(p.rows[i].wll,'t')+' working load'):val(p.rows[0][p.cols[0].k],p.cols[0].u)+' to '+full(p.rows.at(-1)[p.cols[0].k],p.cols[0].u)}</span></span></a>`).join(''):`<p>Nothing matches “${esc(q.value)}”. Try a product name, a size, or both.</p>`;hits.hidden=false}
q.oninput=search;q.onfocus=search;$('.find').onsubmit=e=>{e.preventDefault();const a=$('a',hits);if(a&&!hits.hidden)a.click()};
document.addEventListener('click',e=>{if(!e.target.closest('.find'))hits.hidden=true});
$('.find').addEventListener('keydown',e=>{if(e.key==='Escape'){hits.hidden=true;q.focus()}if(e.key==='ArrowDown'||e.key==='ArrowUp'){const a=[q,...$$('a',hits)],i=a.indexOf(document.activeElement);const n=a[i+(e.key==='ArrowDown'?1:-1)];if(n){e.preventDefault();n.focus()}}});
$('.find').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.relatedTarget.closest('.find'))hits.hidden=true});

// ---- home: the boats ride a slow swell and the lines go slack and taut ----
const sc=$('.scene');
if(sc){const sea=$('.sea');if(sea.scrollWidth>sea.clientWidth+40)sea.scrollLeft=sea.scrollWidth*.2;
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const B=$$('.bob',sc).map(g=>({g,a:+g.dataset.a,p:+g.dataset.p})),ml=$$('#ml path',sc),tl=$('#tl path',sc),ld=[$('#load',sc),$('#sling',sc)];let on=true,raf;
    const y=(b,t)=>b.a*Math.sin(t*.9+b.p),sg=(a,b,s)=>`M${a[0]} ${a[1]}Q${(a[0]+b[0])/2} ${(a[1]+b[1])/2+s*2} ${b[0]} ${b[1]}`;
    const draw=ms=>{const t=ms/1000,o=y(B[0],t),br=y(B[1],t),tg=y(B[3]?B[2]:B[2],t);
      B.forEach(b=>b.g.setAttribute('transform',`translate(0 ${y(b,t).toFixed(2)})`));
      ml[0].setAttribute('d',sg([328,398],[527,424+o],20-o*2.2));ml[1].setAttribute('d',sg([328,392],[527,434+o],30-o*2.4));
      tl.setAttribute('d',sg([1276,434+br],[1434,436+tg],14+5*Math.sin(t*.55)));
      const r=1.1*Math.sin(t*.8);ld.forEach(e=>e.setAttribute('transform',`rotate(${r.toFixed(3)} 572 58)`));
      if(on)raf=requestAnimationFrame(draw)};
    new IntersectionObserver(([e])=>{on=e.isIntersecting;cancelAnimationFrame(raf);if(on)raf=requestAnimationFrame(draw)}).observe(sc);
  }}

// ---- list pages: smallest size that holds the load ------------------------
const need=$('.need');
if(need){need.onsubmit=e=>{e.preventDefault();const inp=$('input',need),v=parse(inp.value),m=$('.msg',need);
  const all=$$('.rows>li');
  if(!(v>0)){say(m,'Type the load as a number, for example '+inp.placeholder+'.',1);inp.focus();all.forEach(l=>{l.classList.remove('no');$('.fit',l).hidden=true});return}
  let n=0;all.forEach(l=>{const p=live(l.dataset.id),k=need.dataset.k,nk=p.rows[0][k]==null,i=p.rows.findIndex(r=>r[k]>=v),f=$('.fit',l),c=p.cols[0];f.hidden=false;if(nk){f.classList.add('none');f.textContent='Picked to fit the rope, so match the diameter instead.';return}l.classList.toggle('no',i<0);f.classList.toggle('none',i<0);
    if(i>=0){n++;const r=p.rows[i];f.innerHTML=`Smallest size that does it: <a href="${root}gear/${p.id}/#${r[c.k]}">${full(r[c.k],c.u)}</a>, rated ${full(r[k],k==='mbl'?'lbf':'t')}`}else f.textContent=`Our largest is rated ${full(p.rows.at(-1)[k],k==='mbl'?'lbf':'t')}, which is not enough.`});
  say(m,n?`${n===1?'One product has':n+' products have'} a size for this load.`:'Nothing we stock is big enough. Call us and we will look for it.',!n)};
}

// ---- product page ---------------------------------------------------------
function wire(sec,p,preview){
  let i=p.pick&&p.pick<p.rows.length?p.pick:0,met=!!units.get(),view3;
  const h=parse(decodeURIComponent(location.hash.slice(1)));if(!preview&&!Number.isNaN(h)){const j=p.rows.findIndex(r=>Math.abs(r[p.cols[0].k]-h)<.001);if(j>=0)i=j}
  const cv=$('[data-cv]',sec),tb=$('[data-tb]',sec),svg=()=>$('.dw',cv);
  const upd=(full_)=>{const r=p.rows[i];
    if(full_){tb.innerHTML=table(p,i,met)}else $$('tbody tr',tb).forEach((t,j)=>t.classList.toggle('on',j===i));
    $$('.dm[data-k]',cv).forEach(g=>{const c=p.cols.find(c=>c.k===g.dataset.k);if(c)$('text',g).textContent=full(r[c.k],c.u,met)});
    const sb=scaleBar(DRAW[p.dr[0]](...p.dr.slice(1)).px/r[p.cols[0].k],met);$('.sbar',cv).style.transform=`scaleX(${sb.px/100})`;$('.sb text',cv).textContent=barText(p,sb.t);
    const z=$('[data-sz]',sec);if(z)z.textContent=full(r[p.cols[0].k],p.cols[0].u,met);
    $$('[data-u]',sec).forEach(b=>b.setAttribute('aria-pressed',!!+b.dataset.u===met))};
  upd(true);
  tb.addEventListener('change',e=>{if(e.target.name==='size'){i=+e.target.value;upd()}});
  tb.addEventListener('click',e=>{const tr=e.target.closest('tbody tr');if(tr&&!e.target.closest('label')){const r=$('input',tr);r.checked=true;i=+tr.dataset.i;upd()}});
  tb.addEventListener('pointerover',e=>{const c=e.target.closest('[data-c],td,tbody th');const k=c&&(c.dataset.c||p.cols[c.cellIndex]?.k);$$('.dm',cv).forEach(g=>g.classList.toggle('hot',g.dataset.k===k))});
  tb.addEventListener('pointerleave',()=>$$('.dm',cv).forEach(g=>g.classList.remove('hot')));
  $$('[data-u]',sec).forEach(b=>b.onclick=()=>{met=!!+b.dataset.u;units.set(met);upd(true)});
  if(preview)return;
  $('.add',sec).onsubmit=e=>{e.preventDefault();const n=$('#qty',sec),m=$('.add .msg',sec),v=Math.floor(+n.value);if(!(v>=1&&v<=999)){say(m,'Quantity is a number from 1 to 999.',1);n.focus();return}
    const L=list.get()||[],d=p.rows[i][p.cols[0].k],x=L.find(o=>o.id===p.id&&o.d===d);x?x.n=Math.min(999,x.n+v):L.push({id:p.id,d,n:v});list.set(L);count();m.classList.remove('bad');m.innerHTML=`Added. <a href="${root}quote/">Open the quote list</a>`};
  $('[data-print]',sec).onclick=()=>print();if(location.hash==='#print')setTimeout(()=>print(),500);
  const G=$('[data-gate]',sec),rg=()=>{G.innerHTML=gate(!!pass.get(),p);const a=$('[data-ask]',G);if(a)a.onclick=()=>{$('.pw',G).hidden=false;a.hidden=true;$('.pw input',G).focus()};const f=$('.pw',G);if(f)lock(f,()=>{rg();$('[data-dxf]',G).focus()});const d=$('[data-dxf]',G);if(d)d.onclick=()=>dxf(p,i,svg())};rg();
  const b3=$('[data-3d]',sec),ht=$('[data-hint]',sec),h0=ht.textContent;if(b3)b3.onclick=async()=>{if(view3){view3.stop();view3=null;cv.classList.remove('on3d');b3.textContent='Turn it in 3D';ht.textContent=h0;return}
    b3.disabled=true;b3.textContent='Loading';try{const m=await import(new URL('spin.js',import.meta.url).href);view3=m.start(cv);cv.classList.add('on3d');b3.textContent='Back to the drawing';ht.textContent='Drag it sideways to turn it.'}catch(e){console.error(e);b3.textContent='3D did not load. Try again'}b3.disabled=false};
}
function lock(f,ok){f.onsubmit=e=>{e.preventDefault();const n=$('input',f);if(n.value.trim().toLowerCase()==='splice'){pass.set(1);ok()}else{say($('.msg',f),n.value?'That is not the password. For this demo it is “splice”.':'Type the password first.',1);n.focus()}}}

// CAD file: walk every outline in the drawing and write it as lines, in real inches for the chosen size
export function dxfText(p,i,svg){
  const u=DRAW[p.dr[0]](...p.dr.slice(1)).px/p.rows[i][p.cols[0].k],NS='http://www.w3.org/2000/svg';let o=['0','SECTION','2','HEADER','9','$INSUNITS','70','1','0','ENDSEC','0','SECTION','2','ENTITIES'];
  const top=svg.getCTM().inverse(),ln=(a,b)=>o.push('0','LINE','8','PART','10',(a[0]/u).toFixed(4),'20',(-a[1]/u).toFixed(4),'11',(b[0]/u).toFixed(4),'21',(-b[1]/u).toFixed(4));
  for(const el of $$('path,rect,circle',svg)){if(el.closest('.dm,.sb'))continue;const st=el.getAttribute('stroke');if(!st||st==='none')continue;
    const M=top.multiply(el.getCTM()),pt=q=>{const r=new DOMPoint(q.x,q.y).matrixTransform(M);return[r.x,r.y]};
    let parts=[el];if(el.tagName==='path'){const g=document.createElementNS(NS,'g');parts=el.getAttribute('d').match(/M[^M]*/g).map(d=>{const e=document.createElementNS(NS,'path');e.setAttribute('d',d);return e})}
    for(const e of parts){const L=e.getTotalLength();if(L<.5)continue;const n=Math.max(2,Math.min(160,Math.ceil(L/4)));let a=pt(e.getPointAtLength(0));for(let k=1;k<=n;k++){const b=pt(e.getPointAtLength(L*k/n));ln(a,b);a=b}}}
  o.push('0','ENDSEC','0','EOF');return o.join('\n')+'\n'}
function dxf(p,i,svg){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([dxfText(p,i,svg)],{type:'application/dxf'}));a.download=p.id+'-'+full(p.rows[i][p.cols[0].k],p.cols[0].u).replace(/[\s/]+/g,'-')+'.dxf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
window.__dxf=dxfText;
const pd=$('.pd');
if(pd){const id=pd.dataset.id;let sec=pd;if((edits.get()||{})[id]){const t=document.createElement('div');t.innerHTML=product(root,live(id));sec=t.firstElementChild;pd.replaceWith(sec)}wire(sec,live(id))}

// ---- downloads ------------------------------------------------------------
const gb=$('[data-gatebar]');
if(gb){const show=()=>{const open=!!pass.get();gb.innerHTML=open?'<b>CAD files are unlocked until you close this tab.</b>':`<form class="pw"><label for="pw">Customer password <em>(for this demo it is “splice”)</em></label><div><input id="pw" type="password" autocomplete="off"><button class="btn" type="submit">Unlock</button></div><p class="msg" aria-live="polite"></p></form>`;
  $$('.dl tbody tr').forEach(t=>$('[data-cad]',t).innerHTML=open?`<a href="${root}gear/${t.dataset.id}/">Pick a size and download</a>`:'Locked');const f=$('.pw',gb);if(f)lock(f,show)};show()}

// ---- quote list -----------------------------------------------------------
const qv=$('[data-quote]');
if(qv){const show=()=>{const L=(list.get()||[]).filter(o=>byId(o.id));count();
  if(!L.length){qv.innerHTML=`<p class="lead">Nothing here yet. Open a product, pick a size and add it.</p><p style="margin-top:26px"><a class="btn" href="${root}gear/bow-shackle/">Start with a shackle</a></p>`;return}
  qv.innerHTML=`<div class="two2"><ul class="qt">${L.map((o,i)=>{const p=live(o.id);return`<li>${thumb(p,root)}<div><a href="${root}gear/${p.id}/#${o.d}"><b>${esc(p.n)}</b></a><span>${full(o.d,p.cols[0].u)}</span></div><input type="number" min="1" max="999" value="${o.n}" data-n="${i}" aria-label="Quantity of ${esc(p.n)}"><button type="button" class="lnk" data-rm="${i}">Remove</button></li>`}).join('')}</ul>
  <div><h2>Your message</h2><label for="nt">Anything we should know?</label><textarea id="nt" placeholder="Needed on the dock by Friday"></textarea><pre data-out></pre><button class="btn" type="button" data-cp>Copy the message</button><p class="msg" aria-live="polite"></p><p class="warn">In this concept the message is copied, not sent.</p></div></div>`;
  const txt=()=>'Please quote:\n'+(list.get()||[]).map(o=>{const p=live(o.id);return`${o.n} × ${p.n}, ${full(o.d,p.cols[0].u)}`}).join('\n')+($('#nt').value.trim()?'\n\n'+$('#nt').value.trim():''),out=()=>$('[data-out]').textContent=txt();out();$('#nt').oninput=out;
  $$('[data-n]',qv).forEach(n=>n.onchange=()=>{const v=Math.max(1,Math.min(999,Math.floor(+n.value)||1));n.value=v;L[n.dataset.n].n=v;list.set(L);out()});
  $$('[data-rm]',qv).forEach(b=>b.onclick=()=>{L.splice(b.dataset.rm,1);list.set(L);show()});
  $('[data-cp]').onclick=async()=>{const m=$('.two2 .msg');try{await navigator.clipboard.writeText(txt());say(m,'Copied. Paste it into an email.')}catch{getSelection().selectAllChildren($('[data-out]'));say(m,'Your browser blocked copying. The text is selected, so copy it by hand.',1)}}};show()}

// ---- editor ---------------------------------------------------------------
const ed=$('[data-edit]');
if(ed){let id='bow-shackle',cur;const load=()=>{cur=JSON.parse(JSON.stringify(live(id)));form();prev()};
  const prev=()=>{const pv=$('.pv',ed);pv.innerHTML=product(root,cur);$$('[id]',pv).forEach(e=>e.removeAttribute('id'));$$('input[name=size]',pv).forEach(e=>e.name='size-p');wire($('.pd',pv),cur,1)};
  const show=(c,v)=>v==null||Number.isNaN(v)?'':c.u==='in'?frac(v):c.u==='lbf'?val(v,'lbf'):''+v;
  const form=()=>{ed.innerHTML=`<form novalidate><div><label for="ep">Product</label><select id="ep">${PRODUCTS.map(p=>`<option value="${p.id}"${p.id===id?' selected':''}>${esc(live(p.id).n)}</option>`).join('')}</select></div>
  <div><label for="en">Name</label><input id="en" value="${esc(cur.n)}" maxlength="60"></div><div><label for="es">Short description</label><textarea id="es" maxlength="240">${esc(cur.s)}</textarea></div>
  <fieldset><legend>Sizes</legend><div class="et"><table><thead><tr>${cur.cols.map(c=>`<th scope="col">${esc(c.n)}, ${UNIT[c.u][0]}</th>`).join('')}<th><span class="vh">Remove</span></th></tr></thead><tbody>${cur.rows.map((r,i)=>`<tr>${cur.cols.map(c=>`<td><input value="${show(c,r[c.k])}" data-r="${i}" data-k="${c.k}" aria-label="${esc(c.n)}, row ${i+1}"></td>`).join('')}<td><button type="button" data-del="${i}" aria-label="Remove row ${i+1}">Remove</button></td></tr>`).join('')}</tbody></table></div><button type="button" class="lnk" data-more>Add a size</button></fieldset>
  <fieldset><legend>Whose spec sheet</legend><label class="ck"><input type="radio" name="src" value="1"${cur.src.length===1?' checked':''}>One maker: link to their page</label><label class="ck"><input type="radio" name="src" value="3"${cur.src.length>1?' checked':''}>Several makers: use our own sheet</label></fieldset>
  <p class="msg" aria-live="polite"></p><div class="bt"><button class="btn" type="submit">Publish</button><button type="button" class="lnk" data-undo>Undo all changes</button></div></form><div class="pv" tabindex="0" role="region" aria-label="Preview of the product page"></div>`;
    const m=$('form .msg',ed);
    $('#ep').onchange=e=>{id=e.target.value;load()};$('#en').oninput=e=>{cur.n=e.target.value;$('.pv h1').textContent=cur.n};$('#es').oninput=e=>{cur.s=e.target.value;$('.pv .rgt .lead').textContent=cur.s};
    $$('[data-r]',ed).forEach(n=>n.oninput=()=>{const v=parse(n.value),bad=!(v>0);n.setAttribute('aria-invalid',bad);cur.rows[n.dataset.r][n.dataset.k]=bad?NaN:v;if(bad)say(m,'Use a number or a fraction, for example 1-1/4.',1);else{say(m,'');prev()}});
    $$('[data-del]',ed).forEach(b=>b.onclick=()=>{if(cur.rows.length<2){say(m,'A product needs at least one size.',1);return}cur.rows.splice(b.dataset.del,1);form();prev()});
    $('[data-more]').onclick=()=>{const l=cur.rows.at(-1),n={...l};cur.cols.forEach((c,j)=>{if(!j)n[c.k]=l[c.k]+.25});cur.rows.push(n);form();prev();$(`[data-r="${cur.rows.length-1}"]`).focus()};
    $$('[name=src]',ed).forEach(r=>r.onchange=()=>{const o=byId(id).src,x=['Calder Forge','Norwind Ropes','Tresco Cordage'];cur.src=r.value==='1'?[o[0]]:[...new Set([...o,...x])].slice(0,3);prev()});
    $('form',ed).onsubmit=e=>{e.preventDefault();const bad=$('[aria-invalid=true]',ed);if(!cur.n.trim()){say(m,'The product needs a name.',1);$('#en').focus();return}if(bad){say(m,'One of the sizes is not a number.',1);bad.focus();return}
      cur.rows.sort((a,b)=>a[cur.cols[0].k]-b[cur.cols[0].k]);const E=edits.get()||{};E[id]={n:cur.n.trim(),s:cur.s.trim(),rows:cur.rows,src:cur.src};edits.set(E);form();prev();const mm=$('form .msg',ed);mm.innerHTML=`Published. <a href="${root}gear/${id}/">Open the live page</a>`};
    $('[data-undo]').onclick=()=>{const E=edits.get()||{};delete E[id];edits.set(Object.keys(E).length?E:null);load();say($('form .msg',ed),'Back to the original.')}};
  load()}
