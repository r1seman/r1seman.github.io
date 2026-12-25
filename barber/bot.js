(function(){
"use strict";
/* ---------- shop ---------- */
const S={
 fadebeard:{n:"skin fade and beard trim",p:36,m:60,s:"fade + beard"},
 cutbeard:{n:"haircut and beard trim",p:32,m:45,s:"cut + beard"},
 fade:{n:"skin fade",p:26,m:45,s:"skin fade"},
 kids:{n:"kids’ cut",p:16,m:30,s:"kids’ cut"},
 beard:{n:"beard trim",p:14,m:15,s:"beard trim"},
 cut:{n:"haircut",p:22,m:30,s:"haircut"}};
const H={0:[660,960],1:null,2:[600,1140],3:[600,1140],4:[600,1140],5:[600,1140],6:[540,1080]};
const DN=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const MN=["January","February","March","April","May","June","July","August","September","October","November","December"];
const SHUT=["12-25","12-26","1-1"];
const NM=["Dean","Omar","Theo","Marcus","Kofi","Lewis","Jamal","Pete","Ivan","Rafa","Ali","Connor","Yusuf","Ben","Mr Patel","Leon"];
const fixed=new URLSearchParams(location.search).get("now");
function now(){return fixed?new Date(fixed):new Date(new Date().toLocaleString("en-US",{timeZone:"Europe/London"}));}
const day0=()=>{const d=now();d.setHours(0,0,0,0);return d};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const key=d=>d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
const same=(a,b)=>a&&b&&key(a)===key(b);
const MAX=28;
const hours=d=>SHUT.includes((d.getMonth()+1)+"-"+d.getDate())?null:H[d.getDay()];
const tm=m=>{const h=Math.floor(m/60),x=m%60,k=h%12||12;return k+(x?":"+String(x).padStart(2,"0"):"")+(h<12?"am":"pm")};
const ds=d=>{const n=Math.round((d-day0())/864e5);return n===0?"today":n===1?"tomorrow":DN[d.getDay()]+" "+d.getDate()+" "+MN[d.getMonth()]};
const book={};
function list(d){const k=key(d);if(book[k])return book[k];const h=hours(d),a=[];if(h){let r=d.getDate()*7919+d.getMonth()*104729+13;const rnd=()=>(r=(r*1103515245+12345)%2147483648)/2147483648;for(let i=0;i<5;i++)rnd();let t=h[0];while(t<h[1]){const ks=Object.keys(S),sv=ks[Math.floor(rnd()*ks.length)];if(rnd()<(d.getDay()===6?.62:.5)&&t+S[sv].m<=h[1]){a.push({t,m:S[sv].m,s:sv,n:NM[Math.floor(rnd()*NM.length)]});t+=S[sv].m}else t+=15+15*Math.floor(rnd()*3)}}return book[k]=a}
function free(d,t,m,skip){const h=hours(d);if(!h||t<h[0]||t+m>h[1])return false;if(same(d,day0())){const n=now();if(t<n.getHours()*60+n.getMinutes()+15)return false}return !list(d).some(a=>a!==skip&&!a.x&&t<a.t+a.m&&a.t<t+m)}
function slots(d,m,w,skip){const h=hours(d),o=[];if(!h)return o;for(let t=h[0];t+m<=h[1];t+=15)if(free(d,t,m,skip)&&(!w||(t>=w[0]&&t<=w[1])))o.push(t);return o}
function spread(o,n){if(o.length<=n)return o;const r=[];for(let i=0;i<n;i++)r.push(o[Math.round(i*(o.length-1)/(n-1))]);return r}
/* ---------- reading a message ---------- */
const NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12};
function norm(s){return " "+s.toLowerCase().replace(/[’‘]/g,"'").replace(/\b(a\.m\.?|p\.m\.?)/g,m=>m[0]+"m").replace(/half (?:past )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})\b/g,(m,a)=>(NUM[a]||a)+":30").replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?= ?(?:o'?clock|am|pm|ish)\b)/g,m=>NUM[m]).replace(/\b(at|after|before|around|by|from|till|until) (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g,(m,a,b)=>a+" "+NUM[b]).replace(/[!?,;]/g," ").replace(/\s+/g," ")+" "}
function svc(x){const b=/\bbeard|shape.?up|\bshave/.test(x),f=/\b(skin ?)?fade|\btaper/.test(x),k=/\bkid|\bson\b|\bboy\b|\bchild|\bdaughter/.test(x),c=/hair ?cut|\bcut\b|\btrim\b(?!.*beard)|\bhair\b|\bbuzz/.test(x.replace(/beard (trim|cut)/g,"beard"));if(k&&!b)return"kids";if(f&&b)return"fadebeard";if(f)return"fade";if(b&&(c||/\bboth\b/.test(x)))return"cutbeard";if(b)return"beard";if(c)return"cut";return null}
function date(x){const t=day0();let m;
 if(/\b(christmas|xmas) day|\bon (christmas|xmas)\b/.test(x))return mk(25,"dec");if(/\b(christmas|xmas) eve/.test(x))return mk(24,"dec");if(/boxing day/.test(x))return mk(26,"dec");if(/new year'?s? eve/.test(x))return mk(31,"dec");if(/new year'?s? day/.test(x))return mk(1,"jan");
 if(/day after tomorrow/.test(x))return add(t,2);
 if(/\b(tomorrow|tomoz|tmrw|tmr|2mr?w|2moro|2morrow|tomorow|tommorow|tommorrow)\b/.test(x))return add(t,1);
 if(/\b(today|tonight|this (morning|afternoon|evening)|right now)\b/.test(x))return t;
 if(m=x.match(/\b(\d{1,2})(?:st|nd|rd|th)?(?: of)? (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/)||null)return mk(+m[1],m[2]);
 if(m=x.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})(?:st|nd|rd|th)?\b/))return mk(+m[2],m[1]);
 if(m=x.match(/\b(\d{1,2})\/(\d{1,2})\b/))return mk(+m[1],MN[+m[2]-1]&&MN[+m[2]-1].slice(0,3).toLowerCase());
 if(m=x.match(/\b(next )?(sun|mon|tue|wed|thu|fri|sat)(?:day|s|sday|nesday|rs|rsday|urday)?\b/)){const w=["sun","mon","tue","wed","thu","fri","sat"].indexOf(m[2]);let n=(w-t.getDay()+7)%7;if(n===0)n=7;if(m[1]&&n<=(7-t.getDay())%7)n+=7;return add(t,n)}
 if(m=x.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/)){for(let i=0;i<=60;i++){const d=add(t,i);if(d.getDate()===+m[1])return d}}
 return null;
 function mk(d,mo){const i=MN.findIndex(q=>q.toLowerCase().startsWith(mo||"?"));if(i<0||d<1||d>31)return null;let y=t.getFullYear();let r=new Date(y,i,d);if(r<t)r=new Date(y+1,i,d);return r.getDate()===d?r:null}}
function clock(x){ // {at}|{win}
 const y=x.replace(/\b\d{1,2}(?:st|nd|rd|th)\b/g," ").replace(/\b\d{1,2}(?: of)? (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/g," ").replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{1,2}\b/g," ").replace(/\b\d{1,2}\/\d{1,2}\b/g," ").replace(/£ ?\d+/g," ").replace(/\b\d+ (year|yr|min|people|of us|guys)[a-z]*/g," ");
 const v=(h,mi,ap)=>{h=+h;mi=+(mi||0);if(h>23||mi>59)return null;if(ap==="pm"&&h<12)h+=12;else if(ap==="am"&&h===12)h=0;else if(!ap&&h<9&&h>0)h+=12;return h*60+mi};
 let m;
 if(m=y.match(/\bbetween (\d{1,2})(?::(\d\d))? ?(am|pm)? (?:and|to|-) (\d{1,2})(?::(\d\d))? ?(am|pm)?/))return{win:[v(m[1],m[2],m[3]),v(m[4],m[5],m[6])]};
 if(m=y.match(/\b(after|from|past|later than) (?:about )?(\d{1,2})(?:[:.](\d\d))? ?(am|pm)?/)){const t=v(m[2],m[3],m[4]);if(t!=null)return{win:[t,1440]}}
 if(m=y.match(/\b(before|by|until|till|earlier than) (?:about )?(\d{1,2})(?:[:.](\d\d))? ?(am|pm)?/)){const t=v(m[2],m[3],m[4]);if(t!=null)return{win:[0,t-15]}}
 if(/\bafter (work|school)\b/.test(y))return{win:[/work/.test(y)?1020:930,1440]};
 if(/\b(noon|midday)\b/.test(y))return/before/.test(y)?{win:[0,705]}:/after/.test(y)?{win:[720,1440]}:{at:720};
 if(m=y.match(/\b(\d{1,2})[:.](\d\d) ?(am|pm)?/)){const t=v(m[1],m[2],m[3]);if(t!=null)return{at:t}}
 if(m=y.match(/\b(\d{1,2}) ?(am|pm)\b/)){const t=v(m[1],0,m[2]);if(t!=null)return{at:t}}
 if(m=y.match(/\b(?:at|around|about|for) (\d{1,2})\b/)||y.match(/^ (\d{1,2})(?: ?(?:o'?clock|ish|please|pls))* $/)||y.match(/\b(\d{1,2}) ?(?:o'?clock|ish)\b/)){const t=v(m[1],0);if(t!=null)return{at:t}}
 if(/\bmorning\b/.test(y)&&!/^ (good )?morning\b/.test(y))return{win:[0,705]};
 if(/\bafternoon\b/.test(y)&&!/^ (good )?afternoon\b/.test(y))return{win:[720,1005]};
 if(/\b(evening|tonight|late)\b/.test(y)&&!/^ (good )?evening\b/.test(y))return{win:[1020,1440]};
 return null}
const cap=s=>s.replace(/(^|[\s-])([a-zà-ÿ])/g,(m,a,b)=>a+b.toUpperCase());
function name(raw,ask){let m=raw.match(/\b(?:my name is|my name's|name is|this is|under|i am|i'm|i’m|it's|it’s|call me)\s+([\p{L}'’-]{2,20}(?:\s+[\p{Lu}][\p{L}'’-]+)?)/iu);const bad=/^(a|an|the|not|just|ok|okay|good|fine|free|busy|looking|after|late|running|going|for|here|sorry|thinking|wondering|in|on|at|too|so|very|about|trying|gonna|cool|great|today|tomorrow|new|open|only|possible|that)$/i;
 if(m&&!bad.test(m[1].split(/\s/)[0]))return cap(m[1]);
 if(ask){const s=raw.trim().replace(/[.!]+$/,"");if(/^[\p{L}'’-]{2,20}(\s[\p{L}'’-]{1,20})?$/u.test(s)&&!/^(yes|yeah|yep|no|nope|ok|okay|sure|please|thanks|thank you|cancel|hello|hi|hey|what|why|stop|help|never mind|nevermind)$/i.test(s))return cap(s)}
 return null}
/* ---------- talking ---------- */
let st={};const reset=()=>{st={s:null,d:null,w:null,at:null,off:null,pick:null,who:st.who||null,wait:null,move:false}};reset();
let mine=null,topic=null;
const on=d=>/^to/.test(ds(d))?ds(d):"on "+ds(d);
const Q=(t,c)=>({t,c:c||[]});
const PR=()=>"Haircut £22, skin fade £26, beard trim £14, haircut and beard £32, fade and beard £36, kids’ cut £16.";
const HR="We’re open Tuesday to Friday 10am to 7pm, Saturday 9am to 6pm and Sunday 11am to 4pm. Mondays we’re closed.";
const SC=["Haircut","Skin fade","Haircut and beard","Kids’ cut"];
function dayChips(){const o=[];for(let i=0;i<9&&o.length<3;i++){const d=add(day0(),i);if(slots(d,S[st.s||"cut"].m).length)o.push(cap(ds(d)))}return o}
function firstFree(m,w,from){for(let i=0;i<MAX;i++){const d=add(from||day0(),i);if(d>add(day0(),MAX))break;const o=slots(d,m,w,st.move?mine:null);if(o.length)return[d,o]}return null}
function step(pre){ // next question in a booking
 const P=pre?pre+"\n\n":"";
 if(!st.s){st.wait="s";return Q(P+"What would you like done?",SC)}
 const sv=S[st.s],skip=st.move?mine.a:null;
 if(!st.d){if(st.pick==null&&(st.at!=null||st.w||st.soon)){const f=firstFree(sv.m,st.at!=null?[st.at,st.at]:st.w);if(f){st.d=f[0]}else{st.at=null;st.w=null}}
  if(!st.d){st.wait="d";return Q(P+(st.move?"Which day suits you better?":"Sure, a "+sv.n+" is £"+sv.p+" and takes "+(sv.m===60?"an hour":sv.m+" minutes")+". Which day?"),dayChips())}}
 if(st.d<day0())st.d=null;
 if(st.d>add(day0(),MAX)){st.d=null;st.wait="d";return Q(P+"I can only book four weeks ahead. Is there an earlier day that works?",dayChips())}
 if(!hours(st.d)){const was=ds(st.d),f=firstFree(sv.m,st.w,add(st.d,1));st.d=null;st.wait="d";if(f){st.d=f[0];return offer(P+"We’re closed "+(/^to/.test(was)?was:"on "+was)+". The next day with space is "+ds(f[0])+".",f[1])}return Q(P+"We’re closed then. Which other day works?",dayChips())}
 if(st.pick==null){
  const all=slots(st.d,sv.m,null,skip);
  if(st.at!=null){if(free(st.d,st.at,sv.m,skip)&&st.at%5===0){st.pick=st.at}else{const near=all.slice().sort((a,b)=>Math.abs(a-st.at)-Math.abs(b-st.at)).slice(0,3).sort((a,b)=>a-b);const h=hours(st.d),out=st.at<h[0]||st.at+sv.m>h[1],T=tm(st.at);st.at=null;if(near.length)return offer(P+(out?T+" "+on(st.d)+" is outside our hours.":T+" "+on(st.d)+" is taken.")+" The closest I have:",near)}}
  if(st.pick==null){const o=slots(st.d,sv.m,st.w,skip);
   if(o.length)return offer(P+(st.move?"":"For a "+sv.n+" (£"+sv.p+") ")+(st.move?cap(on(st.d).slice(0,1))+on(st.d).slice(1):on(st.d))+" I have:",spread(o,4));
   if(all.length){st.w=null;return offer(P+"Nothing left at that time "+on(st.d)+", but I do have:",spread(all,4))}
   const f=firstFree(sv.m,st.w,add(st.d,1)),was=ds(st.d);if(f){st.d=f[0];return offer(P+cap(was).replace(/ (\w+)$/," $1")+" is full. The next day with space is "+ds(f[0])+":",spread(f[1],4))}
   st.d=null;st.wait="d";return Q(P+"That day is full. Which other day works?",dayChips())}}
 if(st.move)return finish(P);
 if(!st.who){st.wait="n";return Q(P+cap(ds(st.d)).replace(/^(\w+) (\d+) (\w+)$/,"$1 $2 $3")+" at "+tm(st.pick)+" is free. What name should I put it under?")}
 return finish(P)}
function offer(t,o){st.off=o.slice(0,4);st.last=st.d;st.wait="t";const L=st.off.map(tm);return Q(t.replace(/:$/," "+(L.length>1?L.slice(0,-1).join(", ")+" or "+L[L.length-1]:L[0])+"."),L)}
function finish(P){const sv=S[st.s],l=list(st.d);if(st.move){mine.a.x=true;mine.a.neu=false}
 const a={t:st.pick,m:sv.m,s:st.s,n:st.who||mine.n,neu:true,fresh:true};l.push(a);const mv=st.move;mine={a,d:st.d,n:a.n,s:st.s};view=st.d;draw();a.fresh=false;
 const r={t:P?P.trim():"",card:{h:(mv?"Moved. ":"Booked. ")+cap(ds(mine.d))+", "+tm(a.t),p:cap(sv.n[0])+sv.n.slice(1)+" for "+a.n+", £"+sv.p+". 14 Corner Row, E8. If you can’t make it, just tell me here."},c:["I need to move it","Cancel it"]};
 const w=st.who||a.n;reset();st.who=w;return r}
function reply(raw){
 const x=norm(raw),ans=[];
 const yes=/^ (yes|yeah|yep|yup|sure|ok|okay|perfect|great|please|go on|sounds good|that works|do it)\b/.test(x),no=/^ (no|nope|nah|don't|keep it|never ?mind)\b/.test(x);
 const sv=svc(x),d=date(x),c=clock(x),nm=name(raw,st.wait==="n");
 if(st.wait==="cx"){st.wait=null;if(yes||/cancel/.test(x)){mine.a.x=true;mine.a.neu=false;view=mine.d;draw();const t="Done, "+ds(mine.d)+" at "+tm(mine.a.t)+" is cancelled. Want another time instead?";mine=null;reset();return Q(t,["Yes, another time","No thanks"])}if(no)return Q("No problem, it stays as it is. See you "+on(mine.d)+" at "+tm(mine.a.t)+".")}
 // cancel or move
 if(/\bcancel|can't make it|cannot make it|won't make it/.test(x)&&!/cancell?ation (policy|fee)/.test(x)){if(mine){st.wait="cx";return Q("Cancel your "+S[mine.s].n+" "+on(mine.d)+" at "+tm(mine.a.t)+"?",["Yes, cancel it","No, keep it"])}if(st.s||st.d){reset();return Q("No problem, I’ve dropped it. Write any time.")}return Q("I can’t see a booking from this chat. Which name and day is it under? I’ll leave Sam a note.")}
 if(/\b(move|reschedul|change|swap|push|another time|different (time|day))/.test(x)&&mine){const w=st.who;reset();st.who=w;st.move=true;st.s=sv||mine.s;st.d=d;if(c){st.at=c.at??null;st.w=c.win||null}if(!d&&c)st.d=mine.d;return step(d||c?"":"Sure, let’s move your "+S[mine.s].n+".")}
 // questions
 if(/\b(dye|dying|colou?r|bleach|perm|wax|eyebrow|brows|threading|massage|braid|cornrow|dreads|locs|extensions|wig|piercing|discount|refund|student|gift ?card|voucher|job|vacanc|complain|allerg)/.test(x)||/\bfree (hair|cut|fade|trim|shave|beard)/.test(x))return hand(raw,"That’s one for Sam, so I’ve left him a note in the diary. He’ll reply between cuts.");
 if(/\b(human|real person|speak to|talk to|call me|ring me|ask sam|tell sam|is sam)\b/.test(x)&&!nm)return hand(raw,"I’ve left Sam a note and he’ll get back to you between cuts.");
 if(/\bare you (a |an )?(bot|robot|ai|real|human)|is this (a |an )?(bot|robot|ai|real)/.test(x))ans.push("I’m the shop’s booking assistant, not a person. Sam cuts, I look after the diary.");
 if(/\b(how much|price|prices|cost|costs|charge|£|quid|how long)\b/.test(x)){if(sv){st.hs=sv;const v=S[sv];ans.push("A "+v.n+" is £"+v.p+" and takes "+(v.m===60?"an hour":v.m+" minutes")+".")}else ans.push(PR())}
 if(/\b(what time|when) (do|are|does) (you|u|the shop)\b.*\b(open|close|shut)|\bopening (hours|times)|\bhours\b|\b(are|r) (you|u|ya) (open|closed)|\bopen (on|today|tomorrow|this|sun|mon|tue|wed|thu|fri|sat)/.test(x)){topic="h";if(d){st.hint=d;const h=hours(d);ans.push(h?"Yes, "+ds(d)+" we’re open "+tm(h[0])+" to "+tm(h[1])+".":"No, we’re closed "+(/^to/.test(ds(d))?ds(d):"on "+ds(d))+".")}else ans.push(HR)}
 else if(topic==="h"&&/\b(what|how) about|^ and /.test(x)&&d&&!sv&&!c&&!st.s){st.hint=d;const h=hours(d);return Q(h?cap(ds(d)).replace(/^To/,"To")+" we’re open "+tm(h[0])+" to "+tm(h[1])+".":"We’re closed "+on(d)+".",["Book a haircut"])}
 if(/\b(where|address|location|directions|postcode|find you)\b/.test(x))ans.push("We’re at 14 Corner Row, E8, next to the launderette.");
 if(/\bpark(ing)?\b/.test(x))ans.push("There’s paid parking on the street, free after 6:30pm.");
 if(/\b(card|cash|contactless|apple pay|pay)\b/.test(x))ans.push("Card, cash and phone are all fine. You pay after the cut.");
 if(/\bwalk.?ins?\b|without (a )?(booking|appointment)/.test(x))ans.push("Walk-ins are welcome when the chair’s free, but a booking saves you the wait.");
 if(/\blate\b/.test(x)&&/running|be late|i'm late|minutes late/.test(x))return hand(raw,"Thanks for saying. I’ve told Sam you’re running late.");
 const want=/\b(book|appointment|slot|space|availab|free|fit me|squeeze|get in|come in|another time|need a|want a|can i (get|have|come))/.test(x);
 const soon=/\b(asap|soonest|earliest|next (free|available)|as soon as|any ?time|whenever|first (free|available))\b/.test(x);
 const inFlow=!!st.wait||!!st.s||!!st.d;
 const isQ=ans.length>0;
 // take in booking details
 if(!d&&!st.d&&st.hint&&(sv||c||want)&&hours(st.hint)){st.d=st.hint;st.hint=null}
 let got=false;
 const asksOpen=isQ&&/\bopen|clos/.test(x)&&!want;
 if(sv&&(!isQ||want||inFlow||d||c)){if(sv!==st.s){st.pick=null}st.s=sv;got=true}
 if(d&&!asksOpen){st.d=d;st.pick=null;if(!c){st.at=null}got=true}
 if(c&&!asksOpen){st.pick=null;if(c.at!=null){let t=c.at;if(st.off&&!st.off.includes(t)&&st.off.includes(t-720))t-=720;st.at=t;st.w=null}else{st.w=c.win;st.at=null}got=true}
 if(soon){st.soon=true;got=true}
 if(nm&&(st.wait==="n"||got||want||!isQ)){st.who=nm;if(st.wait==="n")got=true}
 let z;if(st.wait==="t"&&/\b(second|2nd|third|3rd|fourth|4th) (one|time|slot)/.test(x)){if(d&&!/ of |jan|feb|dec/.test(x)){got=false;st.d=st.last||st.d;st.pick=null}}
 if(st.wait==="t"&&!got){if((z=x.match(/\b(second|2nd|third|3rd|fourth|4th) ?(one|time|slot)?\b/))&&st.off[({second:1,"2nd":1,third:2,"3rd":2,fourth:3,"4th":3})[z[1]]]!=null){st.at=st.off[({second:1,"2nd":1,third:2,"3rd":2,fourth:3,"4th":3})[z[1]]];got=true}else if(/\b(first|earlier) ?(one|time|slot)?\b/.test(x)){st.at=st.off[0];got=true}else if(/\b(last|later|latest) ?(one|time|slot)?\b/.test(x)){st.at=st.off[st.off.length-1];got=true}else if(yes&&st.off.length===1){st.at=st.off[0];got=true}else if(yes)return Q("Which one suits you?",st.off.map(tm));else if(no){st.d=null;st.at=null;st.w=null;st.wait="d";return Q("No problem. Is another day better?",dayChips())}}
 if(got)topic=null;
 if(st.wait==="t"&&!got&&!isQ&&!nm){const g=name(raw,true);if(g){st.who=g;return Q("Thanks, "+g+". Which time suits you?",st.off.map(tm))}}
 if(!st.s&&st.hs&&(got||want)){st.s=st.hs;st.hs=null}
 if(st.wait==="s"&&!got&&!want&&!isQ&&!nm&&!no&&raw.length<25&&!/\?/.test(raw))return Q("Sorry, which one would you like?",SC);
 if(got||want)return step(ans.join(" "));
 if(isQ){if(inFlow){const n=step("");n.t=ans.join(" ")+"\n\n"+n.t;return n}return Q(ans.join(" "),sv?["Book a "+S[sv].n,"When are you open?"]:["Book a haircut","Any space tomorrow?"])}
 if(no){reset();return Q("No problem. Write any time.")}
 if(/\b(thanks|thank you|thx|cheers|ta|bye|see you|nice one)\b/.test(x))return Q(mine?"Any time. See you "+on(mine.d)+" at "+tm(mine.a.t)+".":"Any time.");
 if(yes&&st.wait==="n")return Q("Just a first name is fine. Who is it for?");
 if(yes)return step("");
 if(/^ (hi|hey|hello|hiya|yo|alright|good (morning|afternoon|evening)|morning|afternoon|evening|sup)\b/.test(x)&&x.length<40)return Q((nm?"Hi "+nm+". ":"Hi! ")+"Want to book in, or have a question first?",["Book a haircut","How much is a skin fade?","When are you open?"]);
 if(st.wait==="n")return Q("Just a first name is fine. Who is it for?");
 if(nm)return Q("Hi "+nm+". What can I do for you?",["Book a haircut","See prices"]);
 if(/\bprices\b/.test(x))return Q(PR());
 return hand(raw,"I don’t want to guess on that one, so I’ve left it for Sam in the diary. He’ll reply between cuts.")}
const notes=[];
function hand(raw,t){notes.push(raw.length>110?raw.slice(0,108)+"…":raw);drawNotes();const i=st.wait&&st.wait!=="cx";if(i){const n=step("");return Q(t+"\n\n"+n.t.replace(/^Sure, a /,"If you want to book: a "),n.c)}return Q(t,mine?[]:["Book a haircut"])}
/* ---------- drawing ---------- */
const $=i=>document.getElementById(i),log=$("log");let view=day0();
{let i=0;while(!hours(view)&&i++<7)view=add(view,1)}
function draw(){const h=hours(view),pg=$("pg");$("dt").textContent=DN[view.getDay()]+" "+view.getDate()+" "+MN[view.getMonth()];const sp=document.createElement("span");sp.textContent=h?"Sam’s chair, "+tm(h[0])+" to "+tm(h[1]):"Closed";$("dt").append(sp);$("pv").disabled=view<=day0();$("nx").disabled=view>=add(day0(),MAX);pg.textContent="";
 if(!h){const p=document.createElement("div");p.className="shut";p.textContent=view.getDay()===1?"Closed Mondays. Gone fishing.":"Closed for the holiday.";pg.append(p);return}
 for(let t=h[0];t<h[1];t+=30){const r=document.createElement("div");r.className="row";const k=document.createElement("time");k.textContent=t%60?"":tm(t);r.append(k);pg.append(r)}
 const px=38/30;list(view).forEach(a=>{const e=document.createElement("div");e.className="ap"+(a.neu?" new":"")+(a.x?" x":"")+(a.fresh?" w":"");const H=Math.max(a.m*px,19);e.style.top=(a.t-h[0])*px+"px";e.style.height=H+"px";if(a.m<30){e.style.paddingTop="0";e.style.paddingBottom="0";e.style.fontSize="21px"}const b=document.createElement("b"),s=document.createElement("small");b.style.fontWeight=400;b.textContent=a.n;s.textContent=S[a.s].s+(a.neu?" "+tm(a.t):"");if(a.m<30)s.style.fontSize="19px";e.append(b,s);pg.append(e)})}
function drawNotes(){$("notes").textContent="";notes.slice(-3).forEach(n=>{const l=document.createElement("li");l.textContent="Sam: “"+n+"”";$("notes").append(l)})}
$("pv").onclick=()=>{view=add(view,-1);draw()};$("nx").onclick=()=>{view=add(view,1);draw()};
function bubble(c,t){const p=document.createElement("div");p.className="m "+c;p.textContent=t;log.append(p);log.scrollTop=log.scrollHeight;return p}
function chips(a){$("chips").textContent="";a.forEach(t=>{const b=document.createElement("button");b.type="button";b.textContent=t;b.onclick=()=>send(t,true);$("chips").append(b)});log.scrollTop=log.scrollHeight}
let busy=Promise.resolve();
function send(t,chip){t=t.trim();if(!t)return;bubble("me",t);chips([]);if(chip)$("t").focus({preventScroll:true});
 busy=busy.then(()=>new Promise(ok=>{const w=bubble("bot typing","Typing…");const quick=matchMedia("(prefers-reduced-motion:reduce)").matches||fixed;setTimeout(()=>{w.remove();let r;try{r=reply(t)}catch(e){console.error(e);r=hand(t,"Something went wrong on my side, so I’ve left it for Sam.")}
  if(r.t)bubble("bot",r.t);if(r.card){const p=bubble("m done","");p.className="m done";const b=document.createElement("b");b.textContent=r.card.h;const a=document.createElement("a");a.href="#diary";a.textContent="See it in the diary";p.append(b,document.createTextNode(r.card.p),document.createElement("br"),a);log.scrollTop=log.scrollHeight}
  chips(r.c||[]);ok()},quick?0:550+Math.min(700,t.length*12))}))}
$("f").onsubmit=e=>{e.preventDefault();const t=$("t").value;$("t").value="";send(t)};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){const mic=$("mic");mic.hidden=false;let r=null;mic.onclick=()=>{if(r){r.stop();return}r=new SR();r.lang="en-GB";r.interimResults=true;mic.setAttribute("aria-pressed","true");mic.textContent="Listening…";let done="";r.onresult=e=>{done=[...e.results].map(q=>q[0].transcript).join("");$("t").value=done};r.onerror=e=>{if(e.error==="not-allowed")bubble("bot","I can’t hear you: the microphone is blocked in your browser. You can type instead.")};r.onend=()=>{r=null;mic.setAttribute("aria-pressed","false");mic.textContent="Speak";if(done){$("t").value="";send(done)}};r.start()}}
draw();bubble("bot","Hi, this is Tight Corner Barbers. Want to book in, or have a question first?");chips(["How much is a skin fade?","Any space Saturday after 2?","Are you open Monday?"]);
window.__bot={mine:()=>mine,st:()=>st};
})();
