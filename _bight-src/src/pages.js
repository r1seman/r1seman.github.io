import {BRAND,GROUPS,INDUSTRIES,PRODUCTS,byId,val,full,frac,UNIT,scaleBar,barText} from './data.js';
import {DRAW} from './draw.js';
import {scene,STEPS} from './scene.js';
export const esc=s=>(''+s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const own=p=>p.src.length>1,num=n=>['','one','two','three','four'][n]||n;
export const thumb=(p,root,cls='')=>`<svg class="th ${cls}" viewBox="0 0 ${p.tb[2]} ${p.tb[3]}" preserveAspectRatio="xMinYMid" aria-hidden="true"><use href="${root}g.svg#${p.id}"/></svg>`;
const loadKey=p=>p.rows[0].mbl!=null?'mbl':p.rows[0].wll!=null?'wll':p.cols[p.cols.length-1].k;
const col=(p,k)=>p.cols.find(c=>c.k===k);

export function shell({root,title,desc,main,cur='',cls=''}){
  const nav=GROUPS.map(g=>`<a href="${root}${g.id}/"${cur===g.id?' aria-current="page"':''}>${g.n}</a>`).join('');
  return`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark"><meta name="theme-color" content="#ffffff" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#0d1b24" media="(prefers-color-scheme:dark)">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23fff'/%3E%3Cpath d='M9 29V14a7 7 0 0 1 14 0v15' fill='none' stroke='%23b3126e' stroke-width='5'/%3E%3C/svg%3E">
<link rel="preload" href="${root}archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${root}s.css"><script type="module" src="${root}app.js"></script></head>
<body data-root="${root}" class="${cls}"><a class="skip" href="#main">Skip to content</a>
<p class="demo">Concept site by <a href="https://r1seman.github.io/">Maksym D.</a> The company, its makers and all figures are made up. <a href="${root}about/">What is real here</a></p>
<header class="top"><div class="w"><a class="logo" href="${root||'./'}"><svg viewBox="0 0 22 26" aria-hidden="true"><path d="M4 26V11a7 7 0 0 1 14 0v15" fill="none" stroke="var(--mag)" stroke-width="5"/></svg>${esc(BRAND)}</a>
<nav class="nav" aria-label="Products">${nav}</nav>
<form class="find" role="search"><label class="vh" for="q">Search products and sizes</label><input id="q" type="search" placeholder="Shackle 1-1/4" autocomplete="off" aria-controls="hits"><div id="hits" class="hits" hidden></div></form>
<a class="ql" href="${root}quote/">Quote list <b data-qn hidden></b></a>
<button class="burger" type="button" aria-expanded="false" aria-controls="mob">Menu</button></div>
<div id="mob" class="mob" hidden><div class="w">${nav}<a href="${root}downloads/">Downloads</a><a href="${root}quote/">Quote list</a></div></div></header>
<main id="main" tabindex="-1">${main}</main>
<footer class="ft"><div class="w"><div><p class="big">Need a price?</p><p>Add sizes to a quote list and send it in one message.</p><a class="btn inv" href="${root}quote/">Open the quote list</a></div>
<div><b>Products</b>${GROUPS.map(g=>`<a href="${root}${g.id}/">${g.n}</a>`).join('')}</div>
<div><b>Where it is used</b>${INDUSTRIES.map(g=>`<a href="${root}for/${g.id}/">${g.n}</a>`).join('')}</div>
<div><b>For the office</b><a href="${root}downloads/">Spec sheets and CAD files</a><a href="${root}edit/">Edit a product</a><a href="${root}about/">About this concept</a></div></div></footer></body></html>`}

export function home(root){
  return`<section class="hero"><div class="w"><h1>Everything drawn in magenta, we make or stock.</h1><div><p>Mooring, towing and lifting gear for ships, docks and offshore work. Pick a part of the drawing, or search by product and size.</p></div></div>
<div class="sea" tabindex="0" role="group" aria-label="Dock drawing, scrolls sideways on small screens">${scene(root)}</div></section>
<section class="idx"><div class="w">${GROUPS.map(g=>`<article><div class="gh"><h2><a href="${root}${g.id}/">${g.n}</a></h2><p>${g.t}</p></div><ul>${PRODUCTS.filter(p=>p.g===g.id).map(p=>`<li><a href="${root}gear/${p.id}/">${thumb(p,root)}<span>${esc(p.n)}</span></a></li>`).join('')}</ul></article>`).join('')}</div></section>
<section class="shop"><div class="w"><h2>What happens between the reel and your dock</h2><p class="lead">Cutting, splicing, pressing and testing are all done in our own building.</p></div>
<ol class="steps">${STEPS.map((s,i)=>`<li><svg viewBox="0 0 320 270" aria-hidden="true">${s[2]}</svg><div><h3>${i+1}. ${s[0]}</h3><p>${s[1]}</p></div></li>`).join('')}</ol></section>
<section class="who"><div class="w"><h2 class="vh">Where it is used</h2><p>We put together gear for ${INDUSTRIES.map((g,i)=>`${i===3?'and ':''}<a href="${root}for/${g.id}/">${g.n.toLowerCase()}</a>`).join(', ')}.</p></div></section>`}

export function listing(root,items,{h,t,filter=1}){
  return`<section class="pg"><div class="w"><nav class="bc" aria-label="Breadcrumb"><a href="${root||'./'}">Home</a> / <span>${h}</span></nav><h1>${h}</h1><p class="lead">${t}</p>
${filter?`<form class="need" novalidate data-k="${items.every(p=>loadKey(p)==='wll')?'wll':'mbl'}"><label for="load">${items.every(p=>loadKey(p)==='wll')?'Load to lift, in metric tons':'Breaking load you need, in lb'}</label><div><input id="load" inputmode="decimal" autocomplete="off" placeholder="${items.every(p=>loadKey(p)==='wll')?'5':'250,000'}" aria-describedby="nh"><button class="btn" type="submit">Find sizes</button></div><p id="nh" class="msg" aria-live="polite"></p></form>`:''}
<ul class="rows">${items.map(p=>row(root,p)).join('')}</ul></div></section>`}
function row(root,p){const c=p.cols[0],k=loadKey(p),lc=col(p,k),a=p.rows[0],b=p.rows[p.rows.length-1];
  return`<li data-id="${p.id}"><a href="${root}gear/${p.id}/">${thumb(p,root)}<div><h2>${esc(p.n)}</h2><p>${esc(p.s)}</p></div><dl><div><dt>${c.n}</dt><dd>${val(a[c.k],c.u)} to ${full(b[c.k],c.u)}</dd></div><div><dt>${lc.n}</dt><dd>${lc.u!=='lbf'?`${a[k]} to ${full(b[k],lc.u)}`:`up to ${full(b[k],lc.u)}`}</dd></div></dl></a><p class="fit" hidden></p></li>`}

export function table(p,i,met){
  return`<table class="sz"><caption class="vh">Sizes of ${esc(p.n)}</caption><thead><tr>${p.cols.map(c=>`<th scope="col" data-c="${c.k}">${esc(c.n)}<small>${UNIT[c.u][met?1:0]}</small></th>`).join('')}</tr></thead><tbody>${p.rows.map((r,j)=>`<tr data-i="${j}"${j===i?' class="on"':''}>${p.cols.map((c,n)=>n?`<td>${val(r[c.k],c.u,met)}</td>`:`<th scope="row"><label><input type="radio" name="size" value="${j}"${j===i?' checked':''}>${val(r[c.k],c.u,met)}</label></th>`).join('')}</tr>`).join('')}</tbody></table>`}
export function drawing(p,i,met){
  const[k,...a]=p.dr,d=DRAW[k](...a),r=p.rows[i],sb=scaleBar(d.px/r.d,met),[x,y,w,h]=d.box;
  const dims=d.dims.replace(/<g class="dm" data-k="(\w+)">([\s\S]*?)<\/text>/g,(m,key,in_)=>{const c=col(p,key);return`<g class="dm" data-k="${key}">${in_}${c?esc(full(r[key],c.u,met)):''}</text>`});
  return`<svg class="dw" viewBox="${x} ${y} ${w} ${h+62}" role="img" aria-label="Drawing of ${esc(p.n)} with dimensions">${d.svg}${dims}<g class="sb" transform="translate(${x+w-30} ${y+h+32})"><g class="sbar" style="transform:scaleX(${sb.px/100})"><rect x="-100" y="0" width="50" height="9" fill="var(--ink)" stroke="var(--ink)" stroke-width="1.6" vector-effect="non-scaling-stroke"/><rect x="-50" y="0" width="50" height="9" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></g><text x="0" y="-12" text-anchor="end" class="cap">${barText(p,sb.t)}</text></g></svg>`}
export function product(root,p,i=p.pick||0,met=false){
  const g=GROUPS.find(x=>x.id===p.g);
  return`<section class="pd" data-id="${p.id}"><div class="w"><nav class="bc" aria-label="Breadcrumb"><a href="${root}">Home</a> / <a href="${root}${g.id}/">${g.n}</a> / <span>${esc(p.n)}</span></nav>
<div class="two"><div class="lft"><div class="sheet"><div class="cv" data-cv>${drawing(p,i,met)}</div></div>
<div class="tools">${p.three?'<button type="button" class="lnk" data-3d>Turn it in 3D</button>':''}<p data-hint>Pick a size in the table and the drawing follows it.</p></div></div>
<div class="rgt"><h1>${esc(p.n)}</h1><p class="lead">${esc(p.s)}</p>
<dl class="fx">${p.f.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
<div class="szh"><h2>Sizes</h2><div class="un" role="group" aria-label="Units"><button type="button" data-u="0" aria-pressed="${!met}">Inches, lb</button><button type="button" data-u="1" aria-pressed="${met}">Metric</button></div></div>
<div class="tw" data-tb>${table(p,i,met)}</div><p class="warn">Sample figures for a concept site. Do not use them for a real lift or mooring.</p>
<form class="add"><label for="qty">Quantity</label><input id="qty" type="number" min="1" max="999" value="1" inputmode="numeric"><button class="btn" type="submit">Add <span data-sz>${full(p.rows[i][p.cols[0].k],p.cols[0].u,met)}</span> to quote list</button><p class="msg" aria-live="polite"></p></form>
<h2>Paperwork</h2><ul class="docs">
<li><div><b>Spec sheet</b><span>${own(p)?`We buy this from ${num(p.src.length)} makers, so the sheet is our own and shows the lowest figures of the ${num(p.src.length)}.`:`The short version, with the sizes we stock.`}</span></div><button type="button" class="lnk" data-print>Print or save as PDF</button></li>
${own(p)?'':`<li><div><b>Full specs</b><span>Made by ${esc(p.src[0])}. Their page has the complete data.</span></div><a class="lnk" href="https://example.com/" target="_blank" rel="noopener">Go to ${esc(p.src[0])}</a></li>`}
<li data-gate="${p.id}">${gate(false)}</li></ul>
${p.with&&p.with.length?`<h2 class="hw">Usually ordered with it</h2><ul class="wth">${p.with.map(byId).map(q=>`<li><a href="${root}gear/${q.id}/">${thumb(q,root)}<span>${esc(q.n)}</span></a></li>`).join('')}</ul>`:''}
</div></div></div></section>`}
export function gate(open,p){return open?`<div><b>CAD drawing</b><span>${p.solid?'DXF in real inches, in the size you picked.':'DXF, true in thickness. The length is cut short, as in the drawing.'}</span></div><button type="button" class="lnk" data-dxf>Download DXF</button>`:
  `<div><b>CAD drawing</b><span>For customers with an account.</span><form class="pw" hidden><label for="pw">Password <em>(for this demo it is “splice”)</em></label><div><input id="pw" type="password" autocomplete="off"><button class="btn" type="submit">Unlock</button></div><p class="msg" aria-live="polite"></p></form></div><button type="button" class="lnk" data-ask>Unlock with password</button>`}

export const downloads=root=>`<section class="pg"><div class="w"><nav class="bc" aria-label="Breadcrumb"><a href="${root}">Home</a> / <span>Downloads</span></nav><h1>Spec sheets and CAD files</h1><p class="lead">Spec sheets are open to everyone. CAD files need the customer password, once per visit.</p>
<div class="gatebar" data-gatebar></div>
<div class="tw"><table class="dl"><thead><tr><th scope="col">Product</th><th scope="col">Spec sheet</th><th scope="col">Whose data</th><th scope="col">CAD drawing</th></tr></thead><tbody>${PRODUCTS.map(p=>`<tr data-id="${p.id}"><th scope="row"><a href="${root}gear/${p.id}/">${esc(p.n)}</a></th><td><a href="${root}gear/${p.id}/#print">Print or save</a></td><td>${own(p)?`Ours, from ${num(p.src.length)} makers`:esc(p.src[0])}</td><td data-cad>Locked</td></tr>`).join('')}</tbody></table></div></div></section>`;
export const quote=root=>`<section class="pg"><div class="w"><nav class="bc" aria-label="Breadcrumb"><a href="${root}">Home</a> / <span>Quote list</span></nav><h1>Quote list</h1><div data-quote><p class="lead">Loading your list.</p></div></div></section>`;
export const edit=root=>`<section class="pg"><div class="w"><nav class="bc" aria-label="Breadcrumb"><a href="${root}">Home</a> / <span>Edit a product</span></nav><h1>Edit a product</h1><p class="lead">This is what your team would see: a form, not code. Change something and watch the product page follow. Your changes stay in this browser only.</p><div class="ed" data-edit></div></div></section>`;
export const about=root=>`<section class="pg"><div class="w ab"><nav class="bc" aria-label="Breadcrumb"><a href="${root}">Home</a> / <span>About this concept</span></nav><h1>What is real here, and what is not</h1>
<p class="lead">Bight &amp; Becket is a made-up supplier. I built this site to show how I would set up a catalog for a mooring, towing and lifting company. It is not client work.</p>
<h2>Works for real</h2><ul><li>Every product has its own page and address, so search engines can index it.</li><li>One list page and one product page serve the whole catalog. New products use the same two.</li><li>Drawings are made from numbers. Pick a size, and the dimensions, the scale bar, the printed sheet and the CAD file all follow.</li><li>Search, units, load finder, quote list, print sheet, DXF download and the editor all work.</li></ul>
<h2>Only for show</h2><ul><li>The company, the makers and every figure in the tables. Do not use them for a real lift.</li><li>The password is checked in your browser. On a live site the server would check it and the file would not be reachable without it.</li><li>The editor saves to your browser. On a live site it would be a CMS with logins for your team.</li><li>Maker links go to example.com, and the quote list is copied, not sent.</li></ul>
<p><a class="btn" href="https://r1seman.github.io/">See the rest of my work</a></p></div></section>`;
