{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const rs=n=>(n<0?"−":"")+"₹"+Math.abs(Math.round(n)).toLocaleString("en-IN"), wt=g=>(+g.toFixed(3)).toLocaleString("en-IN",{maximumFractionDigits:3})+" g";
const MON="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const NOW=new Date(), buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
const I={home:"M4 11 12 4l8 7v9h-5.5v-5.5h-5V20H4Z",list:"M4 5h5v5H4ZM4 14h5v5H4ZM12.5 7.5H20M12.5 16.500H20",gear:"M4 7h9M18 7h2M4 17h2M11 17h9M13 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M6 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0",plus:"M12 5v14M5 12h14",x:"m7 7 10 10M17 7 7 17",rise:"M12 19V5M6 11l6-6 6 6",fall:"M12 5v14M6 13l6 6 6-6",find:"M10.500 4.500a6 6 0 1 0 0 12 6 6 0 1 0 0-12M15 15l5 5",down:"m7 10 5 5 5-5",info:"M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 1 0 0-17M12 11v5.500M12 7.600v.1",back:"m14.500 6-6 6 6 6",next:"m9.500 6 6 6-6 6"};
const icon=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const strip=(what,who,big="")=>`<span class="pic" aria-hidden="true" style="background-image:url(art/pieces-${who}${big}.webp);background-position:${WHAT.findIndex(w=>w[0]===what)*10}% 0"></span>`, pic=h=>strip(h.what,h.who), tile=w=>strip(w,S.draft?.who||"asha");
const JEWELS=WHAT.slice(0,6), kind=w=>JEWELS.some(j=>j[0]===w)?"jewellery":w;

// State, kept in this browser so a reload doesn't lose what was typed.
const KEY="tola-proto-3", fresh=()=>({list:structuredClone(SAMPLE),tab:"home",split:"who",who:"all",fl:null,net:"ok",state:"sample",visit:0,ask:false,q:"",span:"all",draft:null,seen:0});
let S=fresh(); const wanted=new URLSearchParams(location.search).get("state");if(!wanted)try{S={...S,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{}
S.visit++;
function market(){const o=situation(S.state);RATE=o.rate;LAST30=o.last;PEOPLE=FAMILY.slice(0,o.people)}
function become(k){const o=situation(k),v=S.visit,a=S.ask;S={...fresh(),list:o.list,net:o.net,state:k,visit:v,ask:a};looks.sets={};market()}
if(STATES.some(x=>x[0]===wanted))become(wanted);else market();
const off=()=>S.net==="none";
const keep=()=>{if(!wanted)try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

// Values
const rateAt=t=>{ // t is a year with a fraction
  const pts=[...Object.entries(YEARS).map(([y,r])=>[+y+(+y===2026?.35:.5),r]),[2027,RATE]];
  if(t<=pts[0][0])return pts[0][1]; if(t>=2027)return RATE;
  const i=pts.findIndex(p=>p[0]>=t),[a,x]=pts[i-1],[b,y]=pts[i]; return x+(y-x)*(t-a)/(b-a)};
const at=w=>!w||w.p==="none"||!w.y||(w.p!=="year"&&!w.m)||(w.p==="day"&&!w.d)?null:w.p==="year"?+w.y+.5:w.p==="month"?+w.y+(w.m-.5)/12:+w.y+(w.m-1)/12+w.d/365;
const then=h=>{const t=at(h.when);return h.what==="manual"||t===null||!h.g?null:h.g*h.f/999*rateAt(Math.min(t,2027))};
const worth=(h,r=RATE)=>h.what==="manual"?h.value||0:h.g*h.f/999*r;
const cost=h=>h.paid||then(h), about=h=>!h.paid&&then(h)!==null;
const sum=(l,f)=>l.reduce((s,h)=>s+(f(h)||0),0), person=id=>PEOPLE.find(p=>p.id===id);
const whenText=w=>!w||w.p==="none"?"":w.p==="year"?w.y:w.p==="month"?`${MON[w.m-1]} ${w.y}`:`${w.d} ${MON[w.m-1]} ${w.y}`;

// Moving numbers
const shown={};
function count(){for(const e of $$("[data-n]")){const to=+e.dataset.n,k=e.dataset.k,from=shown[k]??to*.82;delete e.dataset.n;shown[k]=to;
  if(calm||from===to){e.textContent=rs(to);continue} const t0=performance.now(),d=900;
  const step=t=>{const p=Math.min(1,(t-t0)/d);e.textContent=rs(from+(to-from)*(1-(1-p)**4));if(p<1&&e.isConnected)requestAnimationFrame(step)};requestAnimationFrame(step)}}
const num=(v,k)=>`<span data-n="${Math.round(v)}" data-k="${k}">${rs(v)}</span>`;

// The jewel: only the engraving turns. Flick it to spin.
let ang=0,vel=calm?0:70,last=0,held=null;
function turn(t){const dt=Math.min(.05,(t-last)/1000);last=t;const o=$("#outer");
  if(!held){vel+=((calm?0:3)-vel)*Math.min(1,dt*1.3);ang+=vel*dt}
  if(o){o.style.transform=`rotate(${ang}deg)`;$("#inner").style.transform=`rotate(${-ang*.7}deg)`}requestAnimationFrame(turn)}
requestAnimationFrame(turn);
document.addEventListener("pointerdown",e=>{const j=e.target.closest(".jewel");if(!j)return;const b=j.getBoundingClientRect(),c=[b.x+b.width/2,b.y+b.height/2],a=v=>Math.atan2(v.clientY-c[1],v.clientX-c[0])*180/Math.PI;held={a,l:a(e),t:e.timeStamp};vel=0});
document.addEventListener("pointermove",e=>{if(!held)return;const n=held.a(e);let d=n-held.l;d-=360*Math.round(d/360);ang+=d;vel=Math.max(-900,Math.min(900,d/Math.max(1,e.timeStamp-held.t)*1000));held.l=n;held.t=e.timeStamp});
for(const x of["pointerup","pointercancel"])document.addEventListener(x,()=>{if(held){held=null;if(Math.abs(vel)>60)buzz(8)}});

const seg=(k,opts,v)=>`<div class="seg" role="radiogroup" aria-label="${k}"><i></i>${opts.map(([a,b,c])=>`<button role="radio" aria-checked="${String(a)===String(v)}" data-set="${k}" data-v="${a}">${b}${c?`<small>${c}</small>`:""}</button>`).join("")}</div>`;
function glide(root,from={}){for(const s of $$(".seg",root)){const b=$("[aria-checked=true]",s),i=$("i",s);if(!b){i.hidden=true;continue}const go=()=>{i.style.left=b.offsetLeft+"px";i.style.width=b.offsetWidth+"px"};const o=from[s.ariaLabel];if(o){i.style.left=o[0];i.style.width=o[1];i.offsetWidth}go()}}
const segs=()=>Object.fromEntries($$(".seg").map(s=>[s.ariaLabel,[$("i",s).style.left,$("i",s).style.width]]));

// Returns count only what was bought. Gifts and inheritance are in the total, never in returns.
const short=n=>{const a=Math.abs(n),s=n<0?"−":"";return a>=1e7?`${s}₹${(a/1e7).toFixed(2)}Cr`:a>=1e5?`${s}₹${(a/1e5).toFixed(2)}L`:rs(n)};
const pc=x=>x>0&&x<.01?"Under 1%":Math.round(x*100)+"%";
const pct=x=>(x<0?"−":"")+(Math.abs(x)>=1?Math.round(Math.abs(x)*100).toLocaleString("en-IN"):Math.abs(x*100).toFixed(1))+"%";
function xirr(l){const F=l.filter(h=>at(h.when)!==null).map(h=>[2027-at(h.when),cost(h)]),now=sum(l.filter(h=>at(h.when)!==null),worth);
  if(!F.length||Math.max(...F.map(f=>f[0]))<1)return null;let a=-.95,b=5;for(let i=0;i<70;i++){const r=(a+b)/2;F.reduce((s,[y,c])=>s+c*(1+r)**y,0)<now?a=r:b=r}return a}
function stats(l){const bought=l.filter(h=>h.how==="bought"),b=bought.filter(cost),paid=sum(b,cost),up=sum(b,worth)-paid;
  return{b,paid,up,x:xirr(b),est:b.filter(about).length,gifts:sum(l.filter(h=>h.how!=="bought"),worth),lost:sum(bought.filter(h=>!cost(h)),worth)}}
const cell=(l,v,c="",why="")=>why?`<button data-why="${why}"><small>${l}${icon("info")}</small><b class="${c}">${v}</b></button>`:`<div><small>${l}</small><b class="${c}">${v}</b></div>`;
const cells=(s,k)=>{const m=k==="home"?short:rs,a=s.est?"<i>about</i> ":"";return[cell(k==="home"?"Paid":s.est?"Estimated":"Originally paid",a+m(s.paid),"",k!=="home"&&s.est?"est":""),cell("Returns",`${a}${s.up<0?"":"+"}${m(s.up)}<em>${pct(s.up/s.paid)}</em>`,s.up<0?"down":"up"),cell("XIRR",s.x===null?"–":pct(s.x),"","xirr")].join("")};
// What went to gold and what went to the jeweller and the tax office
function bill(h){if(h.how!=="bought"||!h.paid||h.what==="manual")return null;const W=h.when,t=then(h),tax=W.y&&(W.y<2017||(W.y===2017&&W.m&&W.m<7))?"Tax":"GST";
  if(h.making||h.tax)return{tax,making:h.making||0,gst:h.tax||0,extra:(h.making||0)+(h.tax||0),gold:h.paid-(h.making||0)-(h.tax||0)};
  return(W.p==="day"||W.p==="month")&&t&&h.paid>t*1.005?{tax,guess:1,extra:h.paid-t,gold:t}:null}

// The dashboard filter: one person, purity or type
const DIM={who:h=>h.who,f:h=>KARAT[h.f]||"none",what:h=>kind(h.what)};
const fname=([d,k])=>d==="who"?person(k).name+"'s gold":d==="f"?(k==="none"?"No purity":k+" gold"):KINDS.find(w=>w[0]===k)[1];
const chosen=()=>S.fl?S.list.filter(h=>DIM[S.fl[0]](h)===S.fl[1]):S.list;
const title=()=>S.fl?fname(S.fl):"Your gold", tone=()=>S.fl?.[0]==="who"?S.fl[1]:(o=>o.length>3?"six":o.length===1?o[0]:"all")([...new Set(S.list.map(h=>h.who))]), tint=w=>person(w)?.t||"#f3e4c3";
// The heading is the filter. Same words, place and style whether or not one is on.
const scope=()=>`<span class="scope"><button class="cap" data-pick aria-haspopup="dialog" aria-label="Showing ${esc(title())}. Change"><span>${esc(title())}</span>${S.fl?"":icon("down")}</button>${S.fl?`<button class="off" data-clear aria-label="Show all your gold">${icon("x")}</button>`:""}</span>`;
function bar(){const b=$("#bar"),t=$("#tab"),on=S.tab==="home"&&S.list.length>0&&t.scrollTop>t.clientWidth*.72&&!$("#stack").children.length;b.classList.toggle("on",on);b.inert=!on;
  const html=scope()+`<b class="fig">${off()?wt(sum(chosen(),h=>h.g)):rs(sum(chosen(),worth))}</b>`;if(bar.h!==html){b.innerHTML=html;bar.h=html}}

// Dashboard
function chart(list){const known=list.filter(h=>h.what!=="manual"),ts=known.map(h=>at(h.when)).filter(Boolean),first=S.span==="all"?Math.min(2026,...ts):S.span==="5"?2022:2026,n=80,P=[];
  for(let i=0;i<=n;i++){const t=first+(2027-first)*i/n;P.push([t,sum(known.filter(h=>(at(h.when)??0)<=t+1e-6),h=>worth(h,rateAt(t)))])}
  const top=Math.max(...P.map(p=>p[1]))||1,X=t=>(t-first)/(2027-first)*360,Y=v=>178-v/top*165,d=P.map((p,i)=>(i?"L":"M")+X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join("");chart.P=P;
  const near=t=>P[Math.min(n,Math.ceil((t-first)/(2027-first)*n))][1],dots=known.filter(h=>at(h.when)>=first).map(h=>`<i class="pt" style="left:${X(at(h.when))/3.6}%;top:${Y(near(at(h.when)))/1.9}%"></i>`).join("");
  const say=t=>S.span==="1"?MON[Math.floor(t%1*12)]+" "+Math.floor(t):Math.floor(t);
  return`<div class="chart" id="chart"><p id="ctext">Slide along the line. Each dot is a piece you got.</p><div class="plot"><svg viewBox="0 0 360 190" preserveAspectRatio="none" role="img" aria-label="Value over time"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--hue)" stop-opacity=".34"/><stop offset="1" stop-color="var(--hue)" stop-opacity="0"/></linearGradient></defs><path d="${d}L360 190L0 190Z" fill="url(#fill)"/><path class="ln" pathLength="1" vector-effect="non-scaling-stroke" d="${d}"/><path id="cur" stroke="var(--ink)" vector-effect="non-scaling-stroke"/></svg>${dots}<i class="pt now" style="left:100%;top:${Y(P[n][1])/1.9}%"></i></div><div class="axis"><span>${say(first)}</span><span>${say((first+2027)/2)}</span><span>Today</span></div>
  ${known.some(h=>at(h.when)===null)?`<p class="s">Pieces without a date are counted from the start.</p>`:""}</div>`}
document.addEventListener("pointermove",scrub);document.addEventListener("pointerdown",scrub);
function scrub(e){const c=e.target.closest?.(".plot");if(!c)return;const b=c.getBoundingClientRect(),i=Math.max(0,Math.min(80,Math.round((e.clientX-b.x)/b.width*80))),[t,v]=chart.P[i];
  if(chart.i!==i&&e.pointerType==="touch")buzz(3);chart.i=i;$("#ctext").innerHTML=`<b class="fig">${rs(v)}</b> ${i===80?"today":"in "+MON[Math.min(11,Math.floor(t%1*12))]+" "+Math.floor(t)}`;$("#cur").setAttribute("d",`M${i*4.5} 0V190`)}
// Facts about your own gold. A new set each time the app opens, timely ones first.
function looks(list){const A=[],now=[],real=list.filter(h=>h.what!=="manual"),dated=real.filter(h=>at(h.when)!==null),add=(h,big,text,small,act)=>({h,big,text,small,act,key:text.replace(/\d+/g,"")+(h?.id??"")}),v=sum(list,worth),m30=RATE-LAST30[0];
  for(const h of dated){const w=h.when;if(w.p==="year")continue;const n=new Date(NOW.getFullYear(),w.m-1,w.d||1),near=w.p==="month"?w.m-1===NOW.getMonth():null;if(w.p==="day"&&n<new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()))n.setFullYear(n.getFullYear()+1);
    const days=Math.round((n-new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()))/864e5),yrs=n.getFullYear()-w.y;if(yrs>0&&(near||(w.p==="day"&&days<=14)))now.push(add(h,w.p==="month"?"This month":days===0?"Today":`${n.getDate()} ${MON[n.getMonth()]}`,`${yrs} year${yrs>1?"s":""} since you got it`,h.name)),now.at(-1).today=w.p==="day"&&days===0}
  const by=[...list].sort((a,b)=>worth(b)-worth(a)),old=[...dated].sort((a,b)=>at(a.when)-at(b.when)),up=dated.filter(h=>cost(h)&&worth(h)/cost(h)>1.3).sort((a,b)=>worth(b)/cost(b)-worth(a)/cost(a));
  if(by[1])A.push(add(by[0],short(worth(by[0])),"your most valuable piece",by[0].name));
  if(real.length&&S.net==="ok")A.push(add(null,(m30<0?"−":"+")+short(Math.abs(sum(real,h=>worth(h,RATE)-worth(h,LAST30[0])))),"what the last 30 days did to your gold",`${rs(Math.abs(m30))} a gram ${m30<0?"down":"up"}`,"rate"));
  if(old[1]&&2027-at(old[0].when)>=2)A.push(add(old[0],`${Math.floor(2027-at(old[0].when))} years`,"in the family, longer than any other piece",old[0].name));
  const Y=[2005,2010,2015,2018,2020,2012][S.visit%6],then=rateAt(Y+.5);A.push(add(null,rs(Math.round(1000*RATE/then/10)*10),`what ₹1,000 of gold from ${Y} is worth now`,"By price alone, without charges","rate"));
  const heavy=[...real].sort((a,b)=>b.g-a.g)[0];if(real[1]&&heavy!==by[0])A.push(add(heavy,wt(heavy.g),"your heaviest piece",heavy.name));
  up.slice(0,6).forEach((h,i)=>A.splice(1+i*2,0,add(h,(worth(h)/cost(h)).toFixed(1)+" times",`what it ${h.paid?"cost":"was worth"} in ${h.when.y}`,h.name)));
  const ks=[...new Set(list.map(h=>KARAT[h.f]).filter(Boolean))].map(k=>[k,sum(list.filter(h=>KARAT[h.f]===k),h=>h.g)]).sort((a,b)=>b[1]-a[1]);if(ks[1])A.push(add(null,Math.round(ks[0][1]/sum(list,h=>h.g)*100)+"%",`of your gold by weight is ${ks[0][0]}`,wt(ks[0][1]),"f:"+ks[0][0]));
  const last=[...dated].sort((a,b)=>at(b.when)-at(a.when))[0];if(old[2])A.push(add(last,String(last.when.y),"when you last added to the family's gold",last.name));
  const told=S.told||={},shown=S.shown||={},y0=NOW.getFullYear();now.forEach(c=>c.once=c.h.id+":"+c.big+y0);
  const memo=[S.visit,S.fl,S.net,list.map(h=>h.id+h.g+h.paid)].join();looks.sets||={};if(looks.sets[memo])return looks.sets[memo];
  const first=now.filter(c=>c.today||!told[c.once]).slice(0,1);if(first[0])told[first[0].once]=1;
  const set=[...first],types=new Set();for(const c of A.map((c,i)=>[c,shown[c.key]||0,i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0])){const ty=c.text.replace(/\d+/g,"").replace("cost","was worth");if(set.length<3&&!types.has(ty)&&!set.some(x=>x.h&&x.h===c.h)){set.push(c);types.add(ty);shown[c.key]=S.visit}}
  return looks.sets[memo]=set}
function moments(list){return looks(list).map(c=>{const a=c.act?.startsWith("f:")?`data-go="f" data-v="${c.act.slice(2)}"`:c.act?"data-rate":`data-open="${esc(c.h.id)}"`;return`<button ${a} style="background:${c.h?tint(c.h.who):"#f3e4c3"}"><span class="g"><b class="fig">${esc(c.big)}</b><span>${esc(c.text)}</span><small>${esc(c.small)}</small></span>${c.h?pic(c.h):""}</button>`}).join("")}
const C=["#2b6a72","#b4694f","#cfa950","#6f8f86","#3a4279","#8c5f45","#b9b2a6"];
function split(){const D=S.split,same=S.fl?.[0]===D,m=new Map();for(const h of same?S.list:chosen()){const k=DIM[D](h);m.set(k,[...(m.get(k)||[]),h])}
  const M=off()?h=>h.g:worth,all=sum([...m.values()].flat(),M)||1,L=[...m].sort((a,b)=>sum(b[1],M)-sum(a[1],M)).map(([k,l],i)=>({k,l,v:sum(l,M),n:D==="who"?person(k).name:D==="what"?KINDS.find(w=>w[0]===k)[1]:k==="none"?"No purity":k,c:D==="who"?person(k).c:D==="f"?KC[k]||"#b9bfbd":C[i%7]}));
  return`<div class="bar">${L.map(p=>`<span style="flex:${p.v} 0 0;background:${p.c};opacity:${same&&p.k!==S.fl[1]?.25:1}"></span>`).join("")}</div>${L.map(p=>`<button class="row" data-f="${p.k}" data-d="${D}" aria-pressed="${same&&p.k===S.fl[1]}"><i class="dot" style="background:${p.c}"></i><span class="g"><p>${p.n}</p>${off()?"":`<p>${wt(sum(p.l,h=>h.g))}</p>`}</span><span class="r"><p class="fig">${off()?wt(p.v):rs(p.v)}</p><p>${pc(p.v/all)}</p></span>${same&&p.k===S.fl[1]?icon("x"):icon("next")}</button>`).join("")}`}
const rateRow=()=>{const lo=Math.min(...LAST30),hi=Math.max(...LAST30);return S.net==="ok"?`<button class="rate" data-rate><span class="g"><small>24K today</small><b class="fig">${rs(RATE)}<small> a gram</small></b></span><svg viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${LAST30.map((r,i)=>(i?"L":"M")+(i/29*100).toFixed(1)+" "+(33-(r-lo)/(hi-lo)*30).toFixed(1)).join("")}"/></svg>${icon("next")}</button>`
  :`<div class="rate still">${off()?`<span class="g"><b>No gold price yet</b><small>Tola needs the internet once to get it. Your gold is saved.</small></span>`:`<button class="g seeold" data-rate><b>Using the price from ${oldDay()}</b><small>${rs(RATE)} a gram of 24K. No internet since then. <u>See 22K and 18K</u></small></button>`}<button class="btn" data-retry>${S.busy?"Checking…":"Try again"}</button></div>`};
const oldDay=()=>{const d=new Date(NOW);d.setDate(d.getDate()-5);return d.getDate()+" "+MON[d.getMonth()]};
const jewel=(w,inside)=>`<div class="top" style="--tint:${tint(w)}"><div class="jewel"><img src="art/home-${w}.webp" alt="">${w==="empty"?"":`<img id="inner" src="art/inner-${w}.webp" alt=""><img id="outer" src="art/outer-${w}.webp" alt="">`}<div class="core">${inside}</div></div></div>`;
function home(){const L=chosen(),v=sum(L,worth),d=v-sum(L,h=>worth(h,LAST30[28])),w=tone(),s=stats(L),g=sum(L,h=>h.g);
  if(!S.list.length)return jewel("empty",`<h1 class="hello">Your family's gold, in one place</h1><p class="s">Every piece, what it weighs and what it's worth today</p>`)+`<div class="body"><button class="btn main wide" data-add>Add your first piece</button><p class="s start">Weight and purity are enough to begin. Price, date and bill can wait, and everything stays on this phone.</p>${rateRow()}</div>`;
  const gifts=L.filter(h=>h.how!=="bought"),known=gifts.filter(then),g0=sum(known,then),gu=sum(known,worth)-g0,dims=[["who","Person"],["f","Purity"],["what","Type"]].filter(([k])=>S.fl?.[0]===k||new Set(L.map(DIM[k])).size>1);
  if(dims.length&&!dims.some(x=>x[0]===S.split))S.split=dims[0][0];
  return jewel(w,`<h1>${scope()}</h1>${off()?`<span class="fig">${g?wt(g):L.length+" piece"+(L.length>1?"s":"")}</span><span class="s">${g?"Total weight":""}</span>`:`<span class="fig ${rs(v).length>13?"tiny":rs(v).length>11?"tight":""}">${num(v,"total")}</span>${g?`<b class="wt">${wt(g)}</b>`:""}${S.net==="old"?`<span class="day"><small>at the price from ${oldDay()}</small></span>`:Math.round(d)?`<span class="day ${d<0?"down":"up"}">${icon(d<0?"fall":"rise")}${rs(Math.abs(d))} (${(Math.abs(d)/(v-d)*100||0).toFixed(2)}%)<small>since yesterday</small></span>`:`<span class="day"><small>Same as yesterday</small></span>`}`}`)+
  `<div class="body" style="--hue:${person(w)?.c||"#b8862f"}">
  ${off()?"":s.b.length?`<div class="stats">${cells(s,"home")}</div>`:known.length?`<div class="stats two">${cell("Value when received","<i>about</i> "+short(g0),"","gift")}${cell(gu<0?"Down by":"Grown by","<i>about</i> "+(gu<0?"−":"+")+short(Math.abs(gu)),gu<0?"down":"up")}</div>`:""}
  ${!off()&&s.b.length&&(s.gifts||s.est)?`<button class="note" data-why="counted"><span>${s.gifts?`<b>${short(s.gifts)}</b> of the total is gifts and inheritance${s.est?". ":""}`:""}${s.est?`${s.est} of ${s.b.length} price${s.b.length>1?"s are":" is"} estimated`:""}</span>${icon("info")}</button>`:""}
  ${!off()&&s.lost?`<p class="note">${short(s.lost)} has no price or date, so it's not in returns</p>`:""}
  ${!off()&&!s.b.length&&!known.length?`<p class="note plain">Add when you got ${L.length>1?"these pieces":"it"} to see how much ${L.length>1?"they've":"it has"} grown. The year is enough.</p>`:""}
  ${S.net==="ok"?"":rateRow()}
  ${!off()&&L.some(h=>at(h.when)!==null&&h.what!=="manual")?`<section class="sec"><h2>${esc(title())} over time</h2>${chart(L)}${seg("span",[["1","1 year"],["5","5 years"],["all","All"]],S.span)}</section>`:""}
  ${S.net==="ok"?`<div class="ratewrap">${rateRow()}</div>`:""}
  ${off()?"":`<section class="sec"><h2>Worth a look</h2><div class="moments">${moments(L)}</div></section>`}
  ${dims.length&&(L.length>1||S.fl)?`<section class="sec"><h2>How it's split</h2><p class="s">Tap one to see only that</p>${dims.length>1?seg("split",dims,S.split):""}${split()}</section>`:""}</div>`}

const line=h=>[h.g?wt(h.g):"",KARAT[h.f]||"",person(h.who).name].filter(Boolean).join(" · ");
function holdings(){const l=S.list.filter(h=>S.who==="all"||h.who===S.who),g=sum(l,h=>h.g),n=S.who==="all"?"":person(S.who).name,count=`${l.length} piece${l.length===1?"":"s"}`;
  return`<div class="top low" style="--tint:${tint(S.who)}"><h1 class="cap">Holdings</h1><p class="fig">${off()?wt(g):num(sum(l,worth),"list")}</p><b class="wt">${off()||!g?count:wt(g)+", "+count}</b></div>
  <div class="body">${S.list.length?`<div class="chips" role="radiogroup" aria-label="Whose">${[{id:"all",name:"Everyone"},...PEOPLE].map(p=>`<button class="chip" role="radio" aria-checked="${S.who===p.id}" data-set="who" data-v="${p.id}">${p.c?`<i class="dot" style="background:${p.c}"></i>`:""}${p.name}</button>`).join("")}</div>
  ${l.length>8||S.q?`<label class="in find">${icon("find")}<input id="q" type="search" autocomplete="off" placeholder="Search by name" aria-label="Search by name" value="${esc(S.q)}"></label>`:""}`:""}
  <div>${l.map(h=>{const c=h.how==="bought"&&cost(h),u=c?worth(h)-c:0;return`<button class="row piece${S.seen===h.id?" new":""}" data-open="${esc(h.id)}">${pic(h)}<span class="g"><p dir="auto">${esc(h.name)}</p><p>${esc(line(h))}</p></span><span class="r"><p class="fig">${off()?h.g?wt(h.g):"–":rs(worth(h))}</p>${off()?"":c?`<p class="${u<0?"down":"up"}">${about(h)?"about ":""}${u<0?"−":"+"}${pct(Math.abs(u/c))}</p>`:`<p>${{gift:"Gift",inherited:"Inherited"}[h.how]||"No price yet"}</p>`}</span></button>`}).join("")||`<div class="none"><h2>${n?esc(n)+" has nothing here yet":"Nothing added yet"}</h2><p class="s">${n?"":"Pieces you add show up here, newest first."}</p><button class="btn main" data-add="${n?S.who:""}">${n?"Add gold for "+esc(n):"Add your first piece"}</button></div>`}<p id="nomatch" class="none s" hidden>No piece has that name</p></div></div>`}
function find(){const q=S.q.trim().toLowerCase();let n=0;const R=$$("#tab .piece");for(const e of R){const hit=!q||S.list.find(h=>String(h.id)===e.dataset.open).name.toLowerCase().includes(q);e.hidden=!hit;n+=hit}const m=$("#nomatch");if(m)m.hidden=n>0||!R.length}
const settings=()=>`<h1>Mockup</h1><p class="s" style="margin:8px 0 18px">This tab isn't part of the app. Settings goes here. The people, holdings and old gold prices are samples.</p>
  <h2>See it on a different day</h2><div class="opts" role="radiogroup" aria-label="Situation">${STATES.map(([k,n])=>`<button class="chip" role="radio" aria-checked="${S.state===k}" data-state="${k}">${n}</button>`).join("")}</div><p class="s" style="margin:8px 0 26px">Choosing one replaces what you've added here.</p>
  <h2>Later: ask Tola</h2><button class="chip" role="switch" aria-checked="${S.ask}" data-later style="margin:12px 0 8px">Show the ask bar in the bottom bar</button><p class="s">Planned for 0.2 or 0.3. It takes the place of the Add gold button, and adding stays one tap.</p>`;
function draw(anim=true){if(S.fl&&!chosen().length)S.fl=null;if(!S.list.some(h=>S.who===h.who)&&!PEOPLE.some(p=>p.id===S.who))S.who="all";const old=segs(),t=$("#tab"),y=t.scrollTop,f=document.activeElement,k=f?.closest?.("#tab,#bar")?["set","f","pick","clear"].find(a=>a in f.dataset):0,fv=k&&(f.dataset.v??f.dataset.f);
  t.className=S.tab==="set"?"":"full";t.innerHTML=`<div class="${anim?"view":""}">${{home,list:holdings,set:settings}[S.tab]()}</div>`;t.scrollTop=anim?0:y;
  $("#nav").innerHTML=[["home","Dashboard","home"],["list","Holdings","list"],["set","Mockup","gear"]].map(([k,n,i])=>`<button class="tab" data-tab="${k}" ${S.tab===k?'aria-current="page"':""}>${icon(i)}${n}</button>`).join("")+(S.ask?`<div class="slot later"><button data-ask>Ask Tola</button><button data-add aria-label="Add gold">${icon("plus")}</button></div>`:S.list.length||S.tab==="set"?`<button class="slot" data-add>${icon("plus")}Add gold</button>`:"");
  if(k)$$(`#tab [data-${k==="clear"?"pick":k}]`).find(e=>k==="pick"||k==="clear"||(e.dataset.v??e.dataset.f)===fv)?.focus({preventScroll:true});
  count();glide(t,anim?{}:old);bar();if(S.q)find();S.seen=0;keep()}
$("#tab").addEventListener("scroll",bar,{passive:true});

// Pages over the tabs
function push(html,cls="",still){const p=$("#stack");p.innerHTML=`<div class="page ${cls} ${still?"still":""}">${html}</div>`;if(!push.from&&document.activeElement!==document.body)push.from=document.activeElement.dataset;$("#nav").inert=$("#tab").inert=$("#bar").inert=true;count();if(!still){const f=$(".page button",p);f?.focus({preventScroll:true})}}
function pop(){const p=$("#stack");$("#nav").inert=$("#tab").inert=false;bar();const j=$(".hero .jw"),row=j&&$(`#tab .piece[data-open="${j.dataset.id}"],#tab .moments [data-open="${j.dataset.id}"]`),r=row&&$(".pic",row);if(r)fly(j,r,true);(row||$("#nav [data-add]"))?.focus({preventScroll:true});push.from=null;
  for(const e of p.children){e.classList.remove("still");e.classList.add("out")}const c=[...p.children];setTimeout(()=>c.forEach(e=>e.remove()),calm?0:240)}
// The jewel travels between its row and its page
function fly(j,from,back){if(calm)return;const a=from.getBoundingClientRect(),b=j.getBoundingClientRect(),there={transform:`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${a.width/b.width})`},here={transform:"none"};j.animate(back?[here,there]:[there,here],{duration:back?240:620,easing:"cubic-bezier(.22,.9,.24,1)",fill:back?"forwards":"none"})}
function open(id,from){const h=S.list.find(x=>x.id==id);if(!h)return;const c=cost(h),u=c?worth(h)-c:0,cut={coin:.97,bar:.98,digital:.97,sgb:1,manual:1}[h.what]??.9,p=person(h.who),bought=h.how==="bought",s=stats([h]),B=bill(h);S.at=h.id;
  push(`<div class="top low" style="--tint:${p.t}"><div class="head"><button class="btn bare" style="padding:0 12px 0 0" data-back>${icon("back")}Back</button><button class="btn bare" style="padding:0 0 0 12px" data-edit="${h.id}">Edit</button></div>
  <div class="hero"><div class="jw" data-id="${h.id}">${strip(h.what,h.who,"-big")}</div><h1 class="cap" dir="auto">${esc(h.name)}</h1><p class="fig">${off()?h.g?wt(h.g):"–":num(worth(h),"h"+h.id)}</p><b class="wt">${[h.g&&!off()?wt(h.g):"",KARAT[h.f]||""].filter(Boolean).join(" · ")||p.name}</b></div></div>
  <div class="body">${off()?rateRow():!c?`<p class="s" style="text-align:center">${h.what==="manual"?"Add what you paid to see how it has grown":"Add when you got it to see how it has grown. The year is enough."}</p>`:bought?`<div class="stats">${cells(s,"piece")}</div>`:`<div class="stats two">${cell("Value when received","<i>about</i> "+rs(c),"","est")}${cell(u<0?"Down by":"Grown by",`<i>about</i> ${u<0?"−":"+"}${rs(Math.abs(u))}<em>${pct(u/c)}</em>`,u<0?"down":"up")}</div>`}
  ${B&&!off()?`<section class="sec"><h2>Where your money went</h2><div class="bar" style="height:14px"><span style="flex:${B.gold} 0 0;background:#cfa950"></span><span style="flex:${B.extra} 0 0;background:#b4694f"></span></div>
   ${[["Gold",B.gold,"#cfa950"],...(B.guess?[[`Making charges, ${B.tax==="GST"?"GST":"tax"} and any stones`,B.extra,"#b4694f"]]:[["Making charges",B.making,"#b4694f"],[B.tax,B.gst,"#b4694f"]].filter(r=>r[1]))].map(r=>`<div class="line"><i class="dot" style="background:${r[2]}"></i><span class="g">${r[0]}</span><span>${B.guess?"<i>about</i> ":""}${rs(r[1])}</span></div>`).join("")}
   <div class="line sum"><span class="g">Originally paid</span><span>${rs(h.paid)}</span></div>
   <p class="said">The gold itself ${worth(h)<B.gold?"fell":"grew"} <b>${B.guess?"about ":""}${rs(Math.abs(worth(h)-B.gold))}</b>. ${B.guess?"Charges":B.making&&B.gst?`Making charges and ${B.tax}`:B.making?"Making charges":B.tax} took <b>${B.guess?"about ":""}${rs(B.extra)}</b>, ${u<0?"so you're":"which leaves you"} <b class="${u<0?"down":"up"}">${rs(Math.abs(u))} ${u<0?"down":"up"}</b>.</p>
   ${B.guess?`<button class="note" data-why="bill"><span>How we worked this out</span>${icon("info")}</button>`:""}</section>`:""}
  <section class="sec"><h2>Details</h2>${[[{bought:"Bought",gift:"Gift",inherited:"Inherited"}[h.how],whenText(h.when)||"Date not known"],["Purity",h.f?`${KARAT[h.f]} (${h.f})`:""],["Belongs to",p.name]].filter(r=>r[1]).map(r=>`<div class="line"><span class="g s">${r[0]}</span><span>${esc(r[1])}</span></div>`).join("")}</section>
  ${cut<1&&!off()?`<p class="s" style="margin-top:18px">A jeweller might pay about ${rs(worth(h)*cut)} for it today.</p>`:""}
  <button class="btn bare" style="color:var(--down);margin-top:14px;padding-left:0" data-del="${h.id}">Delete</button></div>`,"solo");const f=from?.querySelector(".pic");if(f)fly($(".hero .jw"),f)}

// The i buttons
function why(k){const h=S.list.find(x=>x.id==S.at),L=$(".page.solo")&&h?[h]:chosen(),s=stats(L),one=L.length===1&&$(".page.solo"),W=h?.when;
  const T={xirr:["What XIRR means",s.x===null?`<p>XIRR is your return as a yearly rate. It needs at least one piece with a date, held for a year or more. Before that, the number swings too much to mean anything.</p>`:`<p>${one?"This piece has":"What you bought has"} grown as if your money earned <b>${pct(s.x)}</b> every year, with each year's growth earning too.</p><p>It isn't your total return divided by the number of years, because growth builds on earlier growth. It also counts when you ${one?"bought it":"bought each piece"}, so you can compare it with a fixed deposit or a mutual fund.</p><p class="s">${one?"":"Gifts and inheritance aren't counted. "}Short for "extended internal rate of return".</p>`],
   gift:["Gifts and inheritance",`<p>Gifts and inheritance count in your total, your weight and the graph.</p><p>They aren't in Paid, Returns or XIRR, because you didn't spend money on them. Being given a chain makes you richer, but it isn't a return.</p><p class="s">Open a gift to see how much it has grown since you received it.</p>`],
   ests:["Estimated prices",`<p>You didn't enter a price for ${s.est===1?"one piece":s.est+" pieces"}, so we used the gold price from when you bought ${s.est===1?"it":"them"}.</p><p>Making charges and GST aren't in that, so your real returns are probably a little lower.</p>`]};
  T.counted=[s.gifts&&s.est?"What these figures count":s.gifts?T.gift[0]:T.ests[0],(s.gifts?T.gift[1]:"")+(s.gifts&&s.est?"<h3>Estimated prices</h3>":"")+(s.est?T.ests[1]:"")];
  if(h&&k==="est"){const t=then(h),per=t/h.g;T.est=[W.p==="year"||W.p==="month"?`About ${rs(t)}`:`About ${rs(t)}`,`<p>You said you got it ${W.p==="day"?"on":"in"} ${whenText(W)}.</p><div class="sumup"><span>${KARAT[h.f]} gold ${W.p==="day"?"that day":W.p==="month"?"that month, on average":"that year, on average"}</span><b>about ${rs(per)} a gram</b><span>Weight</span><b>${wt(h.g)}</b><span>Estimate</span><b>about ${rs(t)}</b></div><p>${h.how==="bought"?"Making charges and GST aren't included, so you probably paid more. If you find the bill, add the real price in Edit.":"This is the value of the gold alone."}</p>`]}
  if(h&&k==="bill")T.bill=["How we worked this out",`<p>You paid ${rs(h.paid)}. From the gold price ${W.p==="day"?"on":"in"} ${whenText(W)}, the gold in it was worth about ${rs(then(h))}.</p><p>The rest, about ${rs(h.paid-then(h))}, must have gone to making charges, tax and any stones.</p><p class="s">If you have the bill, add the exact amounts in Edit.</p>`];
  if(T[k])sheet(T[k][0],`<div class="why">${T[k][1]}</div>`)}
function pick(){const has=(d,k)=>S.list.some(h=>DIM[d](h)===k),b=(d,k,n,c)=>`<button class="chip" data-go="${d}" data-v="${k}" aria-checked="${S.fl?.[0]===d&&S.fl[1]===k}" role="radio">${c?`<i class="dot" style="background:${c}"></i>`:""}${n}</button>`;
  sheet("Show",`<button class="chip" data-go="" aria-checked="${!S.fl}" role="radio" style="margin-top:14px">All your gold</button><p class="lab">Person</p><div class="chips">${PEOPLE.filter(p=>has("who",p.id)).map(p=>b("who",p.id,p.name,p.c)).join("")}</div><p class="lab">Purity</p><div class="chips">${Object.keys(KC).filter(k=>has("f",k)).map(k=>b("f",k,k,KC[k])).join("")}</div><p class="lab">Type</p><div class="chips">${KINDS.filter(w=>has("what",w[0])).map(w=>b("what",w[0],w[1])).join("")}</div>`)}

// Add and edit
const blank=(o={})=>({what:null,name:"",g:"",f:916,who:PEOPLE[0].id,how:"bought",when:{p:"year",y:"",m:"",d:""},paid:"",making:"",tax:"",bill:false,value:"",more:false,err:{},n:0,...o});
const typed=(x,dp=2)=>{const t=String(x??"").replace(/[,\s₹]/g,"");return/^\d+(\.\d+)?$/.test(t)&&(t.split(".")[1]||"").length<=dp&&+t>0?+t:null};
const TOP=1e9,HUGE="That's over ₹100 crore. Check the amount.";
const real=D=>({what:D.what,g:typed(D.g,3)||0,f:D.what==="manual"?null:+D.f,when:{...D.when,y:+D.when.y||null,m:+D.when.m,d:+D.when.d},paid:typed(D.paid),making:typed(D.making),tax:typed(D.tax)});
function estimate(){const D=S.draft,r=real(D),v=then(r);if(D.what==="manual"||!r.g||v===null||typed(D.paid))return"";
  return`<div class="est"><small>${D.how==="bought"?"If you don't remember, we'll use":"It was worth"}</small><b>about ${rs(v)}</b><small>From the gold price ${r.when.p==="day"?"on":"in"} ${whenText(r.when)}${r.when.p==="day"?"":" (average)"}, without making charges.</small></div>`}
// Redrawing the form replaces its buttons, so put focus back on the same one, or on the new step's heading.
function form(still=true){const a=document.activeElement,d=a?.dataset||{},was=!still?0:a?.id&&a.closest(".form")?"#"+a.id:d.set?`[data-set="${d.set}"][data-v="${d.v}"]`:"bill"in d?"#making":"more"in d?"[data-set=f]":"h2.ask,h1.ask,.picked h2";
  step(still);if(!was)return;const e=$(".form "+was.replaceAll(",",",.form "));if(!e)return;if(/^H/.test(e.tagName))e.tabIndex=-1;e.focus({preventScroll:true})}
function step(still){const D=S.draft,w=WHAT.find(x=>x[0]===D.what),old=segs(),y=$(".page.form")?.scrollTop||0,W=D.when,err=k=>D.err[k]?`<p class="err" role="alert">${D.err[k]}</p>`:"";
  const top=`<div class="head"><h1>${D.id?"Edit":"Add gold"}</h1><button class="btn bare" style="padding:0" data-close>Close</button></div>`;
  if(!w&&!D.jewel){push(`${top}<h2 class="ask">What is it?</h2><div class="kinds">${KINDS.map(([k,,n,t],i)=>`<button style="animation-delay:${i*35}ms" data-what="${k==="jewellery"?"+":k}">${tile(k)}<span class="g"><b>${n}</b><small>${t}</small></span>${icon("next")}</button>`).join("")}</div>`,"form",still);return keep()}
  if(!w){push(`<div class="head"><button class="btn bare" style="padding:0 12px 0 0" data-what="">${icon("back")}Back</button><button class="btn bare" style="padding:0" data-close>Close</button></div><h1 class="ask">Which kind of jewellery?</h1><div class="grid">${JEWELS.map(([k,n],i)=>`<button style="animation-delay:${i*35}ms" data-what="${k}">${tile(k)}${k==="jewellery"?"Other":n}</button>`).join("")}</div>`,"form",still);return keep()}
  const F=D.what==="digital"?[999,995]:D.more||![999,916,750,585].includes(+D.f)?[999,995,916,875,750,585,375]:[999,916,750,585];
  const ys=[];for(let i=NOW.getFullYear();i>=1950;i--)ys.push(i);
  const sel=(id,l,opts,v)=>`<div class="in"><select id="${id}" aria-label="${l}">${opts.map(([a,b])=>`<option value="${a}" ${String(a)===String(v)?"selected":""}>${b}</option>`).join("")}</select></div>`;
  const yr=sel("y","Year",[["","Year"],...ys.map(i=>[i,i])],W.y),mo=sel("m","Month",[["","Month"],...MON.map((m,i)=>[i+1,m])],W.m);
  push(`${top}<div class="picked">${tile(D.what)}<div><h2>${w[1]}</h2>${D.id?"":`<button data-what="${kind(D.what)==="jewellery"?"+":""}" style="min-height:44px;color:var(--strong);text-decoration:underline;text-underline-offset:4px">Change</button>`}</div>${D.n?`<small style="margin-left:auto">${D.n} added</small>`:""}</div>
  <div class="f"><label for="name">Name</label><div class="in"><input id="name" maxlength="80" autocomplete="off" value="${esc(D.name)}"></div>${err("name")}</div>
  ${D.what==="manual"?`<div class="f"><label for="value">What it's worth now</label><div class="in big">₹<input id="value" inputmode="decimal" autocomplete="off" value="${esc(D.value)}"></div>${err("value")}</div>`:
  `<div class="f"><label for="g">${D.what==="sgb"?"Units":"Weight"}</label><div class="in big"><input id="g" inputmode="decimal" autocomplete="off" value="${esc(D.g)}">${D.what==="sgb"?"":"g"}</div>${err("g")}${D.what==="sgb"?`<p class="hint">1 unit is 1 gram</p>`:WHAT.findIndex(x=>x[0]===D.what)<6?`<p class="hint">Gold only, without stones. Bills call it "Net wt".</p>`:""}</div>
  ${D.what==="sgb"?"":`<div class="f"><span class="lab">Purity</span>${F.length>4?`<div class="chips" role="radiogroup" aria-label="Purity">${F.map(f=>`<button class="chip" role="radio" aria-checked="${f==D.f}" data-set="f" data-v="${f}">${KARAT[f]} <small>${f}</small></button>`).join("")}</div>`:seg("f",F.map(f=>[f,KARAT[f],f]),D.f)}${F.length===4?`<button data-more style="min-height:44px;color:var(--mute)">Other purities</button>`:""}</div>`}`}
  <div class="f"><span class="lab">Whose is it?</span><div class="chips" role="radiogroup" aria-label="Whose is it">${PEOPLE.map(p=>`<button class="chip" role="radio" aria-checked="${p.id===D.who}" data-set="who" data-v="${p.id}"><i class="dot" style="background:${p.c}"></i>${p.name}</button>`).join("")}</div></div>
  <div class="f"><span class="lab">How did you get it?</span>${seg("how",[["bought","Bought"],["gift","Gift"],["inherited","Inherited"]],D.how)}</div>
  <div class="f"><span class="lab">When? As much as you remember</span>${seg("p",[["day","Day"],["month","Month"],["year","Year"],["none","Not sure"]],W.p)}
  ${W.p==="none"?"":`<div style="margin-top:10px">${W.p==="year"?yr:W.p==="month"?`<div class="two">${mo}${yr}</div>`:`<div class="in"><input id="date" type="date" aria-label="Date" max="${iso(NOW)}" value="${W.y&&W.m&&W.d?`${W.y}-${String(W.m).padStart(2,0)}-${String(W.d).padStart(2,0)}`:""}"></div>`}</div>`}${err("when")}</div>
  ${D.how==="bought"?`<div class="f"><label for="paid">What did you pay? <small>Optional</small></label><div class="in">₹<input id="paid" inputmode="decimal" autocomplete="off" value="${esc(D.paid)}"></div><p class="hint">The full amount on the bill</p>${err("paid")}</div>
  ${D.what==="manual"||D.what==="sgb"?"":D.bill||D.making||D.tax?`<div class="f"><span class="lab">From the bill <small>Optional</small></span><div class="two"><div><label for="making" class="s">Making charges</label><div class="in">₹<input id="making" inputmode="decimal" autocomplete="off" value="${esc(D.making)}"></div></div><div><label for="tax" class="s">GST or tax</label><div class="in">₹<input id="tax" inputmode="decimal" autocomplete="off" value="${esc(D.tax)}"></div></div></div>${err("making")}</div>`:`<button class="link" data-bill>Add making charges and GST</button>`}`:""}
  <div id="est">${estimate()}</div>`,"form",still);
  $("#stack").insertAdjacentHTML("beforeend",`<div class="foot ${still?"still":""}"><button class="btn main wide" data-save>Save</button>${D.id?"":`<button class="btn bare wide" data-save="again">Save and add another</button>`}</div>`);
  const pg=$(".page.form");$$(".err",pg).forEach((e,i)=>{const f=$("input,select",e.closest(".f"));e.id="err"+i;f?.setAttribute("aria-invalid","true");f?.setAttribute("aria-describedby",e.id)});pg.scrollTop=y;glide(pg,old);keep()}
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,0)}-${String(d.getDate()).padStart(2,0)}`;
document.addEventListener("input",e=>{if(e.target.id==="q"){S.q=e.target.value;find();return}const D=S.draft,id=e.target.id,v=e.target.value;if(!D)return;e.target.removeAttribute("aria-invalid");
  if(["name","g","paid","value","making","tax"].includes(id))D[id]=v;else if(id==="y"||id==="m")D.when[id]=v;else if(id==="date"){const[y,m,d]=v.split("-");D.when=v?{p:"day",y:+y,m:+m,d:+d}:{...D.when,y:""}}else return;
  if(["y","m","date"].includes(id)&&D.err.when){delete D.err.when;e.target.closest(".f").querySelector(".err")?.remove()}
  if(["paid","making","tax"].includes(id))for(const k of["paid","making"])if(D.err[k]){delete D.err[k];$("#"+k)?.closest(".f").querySelector(".err")?.remove()}
  if(D.err[id]){delete D.err[id];e.target.closest(".f").querySelector(".err")?.remove()}const b=$("#est"),h=estimate();if(b&&b.innerHTML!==h)b.innerHTML=h;keep()});
function save(again){const D=S.draft;if(!D)return;D.err={};if(!D.name.trim())D.err.name="Give it a name";if(D.what==="manual"){if(!typed(D.value))D.err.value="Enter what it's worth";else if(typed(D.value)>TOP)D.err.value=HUGE}else if(!typed(D.g,3))D.err.g=String(D.g).trim()?"Use a number with up to 3 decimals, like 10.5":D.what==="sgb"?"Enter the units":"Enter the weight";else if(typed(D.g,3)>1e5)D.err.g="That's over 100 kg. Check the weight.";
  for(const k of["paid","making","tax"])if(D.how==="bought"&&String(D[k]??"").trim()&&!(typed(D[k])<=TOP&&typed(D[k]))){const zero=/^0+(\.0+)?$/.test(String(D[k]).trim());if(zero&&k!=="paid")continue;D.err[k==="tax"?"making":k]=typed(D[k])?HUGE:zero?"If it was free, choose Gift":"Use a number, like 85000"}
  const W=D.when,fut=W.y&&(+W.y>NOW.getFullYear()||(+W.y===NOW.getFullYear()&&(W.p==="day"||W.p==="month")&&W.m&&(+W.m>NOW.getMonth()+1||(+W.m===NOW.getMonth()+1&&W.p==="day"&&+W.d>NOW.getDate()))));if(W.p==="day"&&!W.d)D.err.when="Pick the date, or choose Not sure";else if(W.p==="month"&&!(W.y&&W.m))D.err.when=W.m?"Add the year, or choose Not sure":W.y?"Add the month, or choose Year":"Pick a month and year, or choose Not sure";else if(W.p!=="none"&&fut)D.err.when="That date hasn't come yet";else if(W.p==="day"&&+W.y<1900)D.err.when="Check the year";
  if(D.how==="bought"&&!D.err.paid&&!D.err.making){const c=(typed(D.making)||0)+(typed(D.tax)||0),p=typed(D.paid);if(c&&!p)D.err.paid="Enter the full amount too";else if(c&&c>=p)D.err.making="These can't be more than what you paid"}
  if(Object.keys(D.err).length){form();buzz([20,40,20]);const f=$(".err").closest(".f");$("input,select,button",f).focus({preventScroll:true});f.scrollIntoView({block:"center",behavior:calm?"auto":"smooth"});return}
  const r=real(D),h={...r,id:D.id||Date.now(),name:D.name.trim(),who:D.who,how:D.how,value:typed(D.value),paid:D.how==="bought"?r.paid:null,making:D.how==="bought"&&!["manual","sgb"].includes(D.what)?r.making:null,tax:D.how==="bought"&&!["manual","sgb"].includes(D.what)?r.tax:null};if(at(h.when)===null)h.when=h.when.y?{p:"year",y:h.when.y}:{p:"none"};if(D.what==="sgb")h.f=999;
  if(D.id)S.list=S.list.map(x=>x.id===D.id?h:x);else S.list=[h,...S.list];buzz(18);vel=260;
  if(again){S.draft=blank({who:D.who,f:D.f,how:D.how,n:D.n+1});$("#stack").innerHTML="";form(false);toast(`${h.name} saved`);return}
  S.draft=null;S.q="";S.who="all";S.seen=h.id;S.tab="list";draw();pop();toast(`${h.name} saved`)}
let tt;function toast(t,b){clearTimeout(tt);$("#toast").innerHTML=`<div><span>${esc(t)}</span>${b?`<button data-undo>Undo</button>`:""}</div>`;tt=setTimeout(()=>$("#toast").innerHTML="",b?6000:2200)}

function sheet(name,html){$("#sheet").className="";$("#sheet").innerHTML=`<div class="veil" data-shut></div><div class="panel" role="dialog" aria-modal="true" aria-label="${name}"><div class="head"><h2>${name}</h2><button class="btn bare" style="padding:0" data-shut>Close</button></div>${html}</div>`;
  const p=$(".panel");let y0=null;sheet.from=document.activeElement;for(const x of["tab","nav","bar","stack"]){const e=$("#"+x);e.dataset.was=e.inert?1:"";e.inert=true}$("[data-shut]",p).focus({preventScroll:true});p.onpointerdown=e=>{if(!e.target.closest("button,input")&&e.clientY-p.getBoundingClientRect().top<64){y0=e.clientY;p.setPointerCapture(e.pointerId);p.style.transition="none"}};p.onpointermove=e=>{if(y0!==null)p.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`};p.onpointerup=p.onpointercancel=e=>{if(y0===null)return;const far=e.clientY-y0>90;y0=null;p.style.transition="";p.style.transform="";if(far)shut()}}
function rate(){const lo=Math.min(...LAST30),hi=Math.max(...LAST30),d=LAST30.map((r,i)=>(i?"L":"M")+(i/29*360).toFixed(1)+" "+(100-(r-lo)/(hi-lo)*88).toFixed(1)).join("");
  const was=S.net==="old";sheet(was?"Gold rate on "+oldDay():"Gold rate today",`<p class="fig" style="font-size:46px">${rs(RATE)}</p><p class="s">a gram of 24K${was?". No internet since then.":""} <b ${was?"hidden":""} class="${RATE<LAST30[28]?"down":"up"}">${RATE<LAST30[28]?"Down":"Up"} ${rs(Math.abs(RATE-LAST30[28]))} since yesterday</b></p>
  <div class="chart" style="margin-top:14px"><svg style="height:96px" viewBox="0 0 360 106" preserveAspectRatio="none" role="img" aria-label="Rate over the last 30 days, from ${rs(LAST30[0])} to ${rs(RATE)}"><path class="ln" pathLength="1" vector-effect="non-scaling-stroke" d="${d}"/></svg></div><p class="s">${was?"The 30 days before that":"Last 30 days"}</p>
  <table><tr><th>Purity</th><th>1 gram</th><th>10 grams</th></tr>${[999,916,750,585].map(f=>`<tr><td>${KARAT[f]}</td><td>${rs(RATE*f/999)}</td><td>${rs(RATE*f/99.9)}</td></tr>`).join("")}</table><p class="s" style="margin-top:12px">Based on the world gold price with import duty, before GST. Jewellers set their own rates, so a quote can differ.</p>`)}
function shut(){const s=$("#sheet");if(!s.innerHTML||s.className==="out")return;s.className="out";for(const x of["tab","nav","bar","stack"]){const e=$("#"+x);e.inert=!!e.dataset.was}if(sheet.from?.isConnected)sheet.from.focus({preventScroll:true});setTimeout(()=>{if(s.className==="out")s.innerHTML=""},calm?0:300)}
// Leaving a form with something typed asks first
const snap=()=>S.draft&&JSON.stringify({...S.draft,err:0,n:0,more:0,bill:0,jewel:0});
function leave(){const D=S.draft;if(D&&(D.id?snap()!==leave.was:[D.g,D.value,D.paid,D.making,D.tax,D.when.y,D.when.m].some(Boolean)||(D.name&&D.name!==D.auto))){sheet(S.draft.id?"Leave without saving?":"Leave this piece?",`<p style="margin:10px 0 18px">${S.draft.id?"Your changes to it will be lost.":"What you've typed will be lost."}</p><button class="btn main wide" data-shut>Keep editing</button><button class="btn bare wide" style="color:var(--down)" data-discard>Leave</button>`);return}S.draft=null;keep();pop()}
function askTola(){sheet("Ask Tola",`<p class="s">Not built yet. This shows where it will sit.</p><div class="tries">${["How much is Asha's gold worth?","Add a 10 gram 22K chain from last Diwali","Which piece has grown the most?"].map(t=>`<button class="chip" data-say>${t}</button>`).join("")}</div><div class="composer"><input id="say" autocomplete="off" aria-label="Ask or add" placeholder="Ask, or say what to add"><button data-send aria-label="Send">${icon("rise")}</button></div>`)}

let gone=null;
document.addEventListener("click",e=>{const b=e.target.closest("button,[data-shut]");if(!b)return;const d=b.dataset;
  if("tab"in d){S.tab=d.tab;buzz(5);draw()}
  else if("add"in d){const w0=d.add||(S.tab==="list"&&S.who!=="all"?S.who:S.tab==="home"&&S.fl?.[0]==="who"?S.fl[1]:"");S.draft=blank(w0?{who:w0}:{});form(false)}
  else if("what"in d){const D=S.draft;if(d.what==="+"||d.what===""){D.what=null;D.jewel=d.what==="+";form.grid=1;buzz(5);form("step");$(".page.form").classList.add("view");return}const was=WHAT.find(x=>x[0]===D.what)?.[1];D.what=d.what||null;D.err={};
    if(d.what){if(!D.name||D.name===was||D.name===D.auto)D.name=D.auto=WHAT.find(x=>x[0]===d.what)[1];if(D.what==="manual")D.name=D.name==="Something else"?"":D.name;D.f=["coin","bar","digital","sgb"].includes(d.what)?999:D.f==999?916:D.f;D.more=false;buzz(8)}
    $("#stack").scrollTop=0;form.grid=1;form();const p=$(".page.form");p.scrollTop=0;if(d.what)p.classList.add("view","still");leave.was=snap()}
  else if("set"in d){buzz(5);if(S.draft&&b.closest(".page")){const D=S.draft;if(d.set==="p"){D.when.p=d.v;delete D.err.when}else D[d.set]=d.v;form()}else{S[d.set]=d.v;if(d.set==="who")S.q="";draw(false)}}
  else if("bill"in d){S.draft.bill=true;form();$("#making").focus()}
  else if("more"in d){S.draft.more=true;form()}
  else if("save"in d)save(d.save==="again");
  else if("close"in d)leave();
  else if("discard"in d){shut();S.draft=null;keep();pop()}
  else if("open"in d)open(d.open,b);
  else if("back"in d)pop();
  else if("edit"in d){const h=S.list.find(x=>x.id==d.edit);S.draft=blank({...structuredClone(h),paid:h.paid||"",value:h.value||"",g:h.g||"",when:{...blank().when,...h.when,y:h.when.y||""}});$("#stack").innerHTML="";form(false);leave.was=snap()}
  else if("del"in d){const i=S.list.findIndex(x=>x.id==d.del),h=S.list[i];gone=[i,h];S.list.splice(i,1);buzz(12);draw(false);pop();toast(`${h.name} deleted`,1)}
  else if("undo"in d){if(gone){S.list.splice(gone[0],0,gone[1]);S.seen=gone[1].id;gone=null;draw(false);$("#toast").innerHTML=""}}
  else if("f"in d){buzz(8);S.fl=S.fl?.[0]===d.d&&S.fl[1]===d.f?null:[d.d,d.f];draw(false)}
  else if("clear"in d){buzz(5);S.fl=null;draw(false)}
  else if("pick"in d)pick();
  else if("go"in d){buzz(8);S.fl=d.go?[d.go,d.v]:null;shut();draw(false);bar()}
  else if("why"in d)why(d.why);
  else if("rate"in d)rate(); else if("shut"in d)shut();
  else if("state"in d){become(d.state);S.tab="home";buzz(8);draw()}
  else if("later"in d){S.ask=!S.ask;draw(false)}
  else if("ask"in d)askTola();
  else if("say"in d){$("#say").value=b.textContent;$("#say").focus()}
  else if("send"in d){shut();toast("Ask Tola isn't built yet")}
  else if("retry"in d&&!S.busy){S.busy=true;b.textContent="Checking…";setTimeout(()=>{S.busy=false;S.tries=(S.tries||0)+1;if(S.tries>1){S.net="ok";S.tries=0;draw(false);toast("Got today's price")}else{draw(false);toast(off()?"Still no internet. Your gold is saved.":`Still no internet. Using the price from ${oldDay()}.`)}},900)}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if($("#sheet").innerHTML)shut();else if($(".page.form"))leave();else if($("#stack").children.length)pop()}});
addEventListener("resize",()=>{glide(document);bar()});
S.busy=false;draw();if(S.draft){form();leave.was=""}
}
