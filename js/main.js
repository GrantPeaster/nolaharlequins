{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const NS='http://www.w3.org/2000/svg';
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)};

/* ---------- staging screen ---------- */
const stage=$('#stage');let seen=false;
const forceIntro=location.hash==='#intro';           // visit the site with #intro on the end to replay the intro
try{seen=!forceIntro&&sessionStorage.getItem('quinsIntro')==='1'}catch(e){}
const finish=()=>{if(stage.classList.contains('open'))return;stage.classList.add('done','open');document.body.classList.remove('locked');try{sessionStorage.setItem('quinsIntro','1')}catch(e){}setTimeout(()=>{stage.remove();$$('.hero .rv').forEach(e=>e.classList.add('in'))},1150)};
if(seen||RM){stage.remove();document.body.classList.remove('locked')}
else{
  // The intro always lands on the top of the landing page: stop the browser restoring an old
  // scroll position or jumping to a #section left in the address, and drop the #intro tag.
  try{history.scrollRestoration='manual'}catch(e){}
  if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  scrollTo(0,0);addEventListener('load',()=>scrollTo(0,0),{once:true});
  // Timeline: outline draws over 2s while the counter climbs -> full outline holds -> color logo fades in -> curtains open
  const ct=$('#ct');const imgs=[...document.images].slice(0,3);let loaded=0;
  imgs.forEach(i=>{if(i.complete)loaded++;else i.addEventListener('load',()=>loaded++,{once:true}),i.addEventListener('error',()=>loaded++,{once:true})});
  // Each outline piece is drawn by script in real pixel lengths, on the same clock as the counter,
  // so the full outline is always complete exactly when the counter reads 100.
  const lines=$$('#stage .s').map(el=>{const len=Math.ceil(el.getTotalLength()*1.06)+8;el.style.strokeDasharray=`${len} ${len}`;el.style.strokeDashoffset=len;el.classList.add('ready');return{el,len}});
  const N=lines.length,WIN=.5,ease=t=>t<.5?2*t*t:1-(-2*t+2)**2/2;
  const paint=pr=>lines.forEach(({el,len},i)=>{const st=N>1?i*(1-WIN)/(N-1):0;el.style.strokeDashoffset=len*(1-ease(clamp((pr-st)/WIN)))});
  const t0=performance.now(),DRAW=2000,HOLD=600,REVEAL=900;let timers=[];
  const step=now=>{const tp=clamp((now-t0)/DRAW),lp=(loaded+1)/(imgs.length+1),pr=Math.min(tp,lp);ct.textContent=Math.round(pr*100);paint(pr);
    if(pr<1)requestAnimationFrame(step);
    else{lines.forEach(({el})=>{el.style.strokeDasharray='none';el.style.strokeDashoffset='0'});timers.push(setTimeout(()=>{stage.classList.add('done');timers.push(setTimeout(finish,REVEAL))},HOLD))}};
  requestAnimationFrame(step);$('#skip').onclick=()=>{timers.forEach(clearTimeout);finish()};
}

/* ---------- nav ---------- */
const mb=$('#menuBtn'),nav=$('#nav');
mb.onclick=()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)};
nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('open');mb.setAttribute('aria-expanded',false)}});
const navIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('nav.main a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
$$('main section[id]').forEach(s=>navIO.observe(s));
document.addEventListener('click',e=>{const a=e.target.closest('[data-pending]');if(a){e.preventDefault();toast('Link coming soon: upload pending')}});

/* ---------- hero: harlequin mosaic ---------- */
{
const cv=$('#hmos'),cx=cv.getContext('2d'),hero=$('.hero'),art=$('.hart');
const PAL=['#5b1f96','#3a1366','#0f7a43','#f5b623','#fbf3e4','#2a0d45'];
let W=0,H=0,DPR=1,tiles=[],px=-1e4,py=-1e4,tx=0,ty=0,run=true;
const build=()=>{DPR=Math.min(2,devicePixelRatio||1);W=hero.clientWidth;H=hero.clientHeight;cv.width=W*DPR;cv.height=H*DPR;
  const s=W<700?44:62,hw=s/2,hh=s*.75;tiles=[];let sd=17;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const fx=W<820?W*.5:W*.72,fy=W<820?H*.22:H*.5;
  for(let j=-1;j*hh<H+hh;j++)for(let i=-1;i*s<W+s;i++){const x=i*s+(j%2?hw:0),y=j*hh;
    const d=Math.hypot((x-fx)/W,(y-fy)/H),focus=Math.max(0,1-d*2.2),v=r();
    let c=v<.5?5:v<.72?1:v<.86?0:v<.94?2:v<.985?3:4;if(focus<.15&&c>2)c=1;
    tiles.push({x,y,c,f:focus,p:r()*6.28})}
  tiles.hw=hw;tiles.hh=hh;draw(performance.now())};
const draw=t=>{cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);const hw=tiles.hw,hh=tiles.hh,T=t/1000;
  // a band of light sweeps left to right every ~9s, leaning slightly so it reads as a wave
  const span=W*1.3,pos=((T*W*.2)%span)-W*.22;
  for(const k of tiles){const dx=k.x+(k.y-H/2)*.35-pos,band=Math.exp(-(dx*dx)/(2*(W*.11)**2));
    const ripple=.5+.5*Math.sin(T*1.4-k.x*.012+k.p);                          // small shimmer so tiles don't light all at once
    const near=Math.max(0,1-Math.hypot(k.x-px,k.y-py)/220);
    let a=.05+k.f*.22+band*(.35+.6*ripple)*(k.c===5?.55:1)+near*.5;if(RM)a=.06+k.f*.6;
    const sc=.9+near*.08;cx.globalAlpha=Math.min(1,a);cx.fillStyle=PAL[k.c];
    cx.beginPath();cx.moveTo(k.x,k.y-hh*sc);cx.lineTo(k.x+hw*sc,k.y);cx.lineTo(k.x,k.y+hh*sc);cx.lineTo(k.x-hw*sc,k.y);cx.closePath();cx.fill()}
  cx.globalAlpha=1};
const loop=t=>{if(run)draw(t);if(!RM)requestAnimationFrame(loop)};
new ResizeObserver(build).observe(hero);
new IntersectionObserver(es=>run=es[0].isIntersecting).observe(hero);
hero.addEventListener('pointermove',e=>{const b=hero.getBoundingClientRect();px=e.clientX-b.left;py=e.clientY-b.top;
  if(!RM){const nx=px/b.width-.5,ny=py/b.height-.5;art.style.transform=`perspective(900px) rotateY(${nx*10}deg) rotateX(${-ny*10}deg)`}});
hero.addEventListener('pointerleave',()=>{px=py=-1e4;art.style.transform=''});
// seam stitches along the arc, drawn in after the arc
if($('#hdia .hseam')){const arc=$('#hdia .hseam'),g=$('#hstitch'),L=arc.getTotalLength(),N=14;let h='';
 for(let k=1;k<N;k++){const a=arc.getPointAtLength(L*k/N),b=arc.getPointAtLength(Math.min(L,L*k/N+1)),m=Math.hypot(b.x-a.x,b.y-a.y)||1,tx=(b.x-a.x)/m,ty=(b.y-a.y)/m,nx=-ty,ny=tx;
  h+=`<path pathLength="1" style="animation-delay:${(1.5+k*.06).toFixed(2)}s" d="M${(a.x+nx*10-tx*4).toFixed(1)} ${(a.y+ny*10-ty*4).toFixed(1)}L${(a.x+tx*3).toFixed(1)} ${(a.y+ty*3).toFixed(1)}L${(a.x-nx*10-tx*4).toFixed(1)} ${(a.y-ny*10-ty*4).toFixed(1)}"/>`}
 g.innerHTML=h;}
requestAnimationFrame(loop);
}

/* ---------- ticker ---------- */
const tk=['Harlequins baseball','French Quarter seats','The Jumbo Laces beignet','Season tickets coming soon','Meet Quin','Laissez les bons temps rouler'];
$('#tk').innerHTML=[...tk,...tk].map(t=>`<span>${t}</span>`).join('');

/* ---------- iron lace (drawn at real width, never stretched) ---------- */
const ironSvg=$('#iron');
const drawIron=()=>{const W=Math.max(1,Math.round(ironSvg.clientWidth)),H=70,step=56;let d=`M0 62H${W}M0 68H${W}`;
  for(let x=0;x<W;x+=step){const m=x+step/2;d+=`M${x} 62C${x} 30 ${m-4} 16 ${m} 34C${m+2} 44 ${m-10} 46 ${m-9} 38M${x+step} 62C${x+step} 30 ${m+4} 16 ${m} 34C${m-2} 44 ${m+10} 46 ${m+9} 38M${m} 34V8`}
  ironSvg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  ironSvg.innerHTML=`<path class="dr2" id="ironPath" pathLength="1" d="${d}" fill="none" stroke="#f5b623" stroke-width="2.5" stroke-linecap="round"/>`};
const artRO=new ResizeObserver(()=>{drawIron();frame()});artRO.observe(ironSvg);

/* ---------- market map ---------- */
// Gulf South map: geography is a static SVG (US Census state outlines, projected so 1 px = 2 miles,
// New Orleans at 250,290). Rings, routes and markers are drawn here so they can animate.
const GULF={c:[250,290],
 cities:[['Baton Rouge',217,273,'a'],['Lafayette',192,280,'b'],['Jackson',247,209,'a'],['Mobile',310,264,'a'],['Pensacola',335,273,'b'],['Shreveport',143,199,'a'],['Birmingham',344,165,'a'],['Montgomery',360,204,'a'],['Memphis',251,110,'a'],['Little Rock',187,124,'a']],
 parks:[['Houston',91,293,317,'b'],['Atlanta',411,150,427,'a'],['Arlington',46,187,457,'b']],
 states:[['LOUISIANA',172,246],['MISSISSIPPI',284,234],['ALABAMA',340,238],['ARKANSAS',212,92],['TEXAS',88,226],['GEORGIA',438,206]]};
function gulfMap(){const [cx,cy]=GULF.c,T=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${o}>${t}</text>`;
 return `<defs><clipPath id="gclip"><circle cx="250" cy="250" r="230"/></clipPath></defs><g clip-path="url(#gclip)">
 <image href="assets/img/gulf-south-map.svg" x="0" y="0" width="500" height="500"/>
 <g class="gst">${GULF.states.map(s=>T(s[1],s[2],s[0])).join('')}</g>
 ${GULF.cities.map(c=>`<path class="dr route" pathLength="1" d="M${cx} ${cy}L${c[1]} ${c[2]}"/>`).join('')}
 <g class="gcity">${GULF.cities.map(c=>`<circle cx="${c[1]}" cy="${c[2]}" r="3.5"/>`+T(c[1],c[3]==='a'?c[2]-8:c[2]+15,c[0])).join('')}</g>
 <g class="gpark">${GULF.parks.map(p=>`<circle cx="${p[1]}" cy="${p[2]}" r="7"/><path d="M${p[1]-3.5} ${p[2]}h7M${p[1]} ${p[2]-3.5}v7"/>`+T(p[1],p[4]==='a'?p[2]-20:p[2]+20,p[0])+T(p[1],p[4]==='a'?p[2]-10:p[2]+31,p[3]+' mi','class="d"')).join('')}</g>
 <g class="gnola"><path d="M${cx} ${cy-13}L${cx+10} ${cy}L${cx} ${cy+13}L${cx-10} ${cy}Z"/>${T(cx,cy+30,'NEW ORLEANS')}</g></g>
 <g class="gleg" transform="translate(150 452)"><path d="M0 -6L5 0L0 6L-5 0Z" fill="#f5b623"/>${T(10,4,'Harlequins')}<circle cx="102" cy="0" r="6" fill="none" stroke="#fbf3e4" stroke-width="1.6"/>${T(113,4,'MLB club today')}</g>`}
$('.mmap').innerHTML=`<svg viewBox="0 0 500 500"><circle cx="250" cy="250" r="231" fill="none" stroke="rgba(245,182,35,.35)" stroke-width="1.5"/>${gulfMap()}</svg>`;
{const mm=$('.mmap');new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)mm.classList.add('on')}),{threshold:.3}).observe(mm)}

/* ---------- roster ---------- */
// g = filter group (P pitchers, C catchers, IF infield, OF outfield & DH, ST staff); b = bench player
const R=[
 ['Zack','Wheeler','SP','P',"6'4\"",195,42000000],
 ['Tarik','Skubal','SP','P',"6'3\"",240,32000000],
 ['Trevor','Rogers','SP','P',"6'5\"",230,6200000],
 ['Paul','Skenes','SP','P',"6'6\"",260,1085000],
 ['Luis','Morales','SP','P',"6'3\"",200,780000],
 ['Edwin','Díaz','RP','P',"6'3\"",165,18500000],
 ['Tyler','Holton','RP','P',"6'2\"",200,1575000],
 ['Cade','Smith','RP','P',"6'5\"",235,824600],
 ['William','Contreras','C','C',"5'10\"",217,9400000],
 ['Tyler','Soderstrom','1B','IF',"6'1\"",200,1428571],
 ['Ozzie','Albies','2B','IF',"5'7\"",165,7000000],
 ['Gunnar','Henderson','SS','IF',"6'3\"",230,8500000],
 ['Colt','Keith','3B','IF',"6'2\"",211,4333333],
 ['Julio','Rodríguez','OF','OF',"6'4\"",228,17441666],
 ['Corbin','Carroll','OF','OF',"5'10\"",180,13875000],
 ['Jarren','Duran','OF','OF',"6'0\"",205,7700000],
 ['Shohei','Ohtani','DH','OF',"6'4\"",210,2000000],
 ['Adley','Rutschman','C','C',"6'1\"",230,7250000,1],
 ['Spencer','Torkelson','1B','IF',"6'1\"",220,4075000,1],
 ['Roman','Anthony','OF','OF',"6'3\"",200,2625000,1],
 ['Dave','Roberts','HC','ST',"5'10\"",180,8100000],
].map(([f,l,p,g,h,w,s,b])=>({f,l,p,g,h,w,s,b:!!b}));
const CAP=223e6,money=v=>'$'+v.toLocaleString('en-US');
// Player photos: put a portrait webp in assets/img/ named player-<last name>.webp (lowercase, no accents),
// e.g. player-wheeler.webp, player-diaz.webp, player-rodriguez.webp. It fills that card automatically.
const POS={SP:'Starting pitcher',RP:'Relief pitcher',C:'Catcher','1B':'First base','2B':'Second base',SS:'Shortstop','3B':'Third base',OF:'Outfield',DH:'Designated hitter',HC:'Head coach'};
const slug=r=>r.l.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
// bench players stay in their position group (starters first), marked with their Bench tag
const GROUPS=[['Starting Rotation',r=>r.p==='SP'],['Bullpen',r=>r.p==='RP'],['Catchers',r=>r.g==='C'],['Infield',r=>r.g==='IF'],['Outfield & DH',r=>r.g==='OF'],['Manager',r=>r.g==='ST']];
const SIL='<svg viewBox="0 0 200 220" aria-hidden="true"><path d="M14 220c4-52 38-76 86-76s82 24 86 76z" fill="#5a2a8c"/><rect x="88" y="122" width="24" height="26" fill="#4d2479"/><circle cx="100" cy="100" r="31" fill="#5a2a8c"/><path d="M68 94c0-26 14-42 32-42s32 16 32 42z" fill="#6c34a6"/><path d="M64 92h78l16 7H62z" fill="#6c34a6"/><path d="M86 146h28l-14 20z" fill="#3a1569"/></svg>';
const card=r=>`<article class="pc${r.b?' bench':''}"><div class="pcimg"><img src="assets/img/player-${slug(r)}.webp" alt="${r.f} ${r.l}">${SIL}<span class="ini" aria-hidden="true">${r.f[0]}${r.l[0]}</span></div>
  <span class="pos" title="${POS[r.p]}">${r.p}</span>${r.b?'<span class="bn">Bench</span>':''}
  <div class="pcb"><div class="pcf">${r.f}</div><h3>${r.l}</h3><div class="pcp">${POS[r.p]}</div>
  <dl class="pcs"><div><dt>Height</dt><dd>${r.h}</dd></div><div><dt>Weight</dt><dd>${r.w} lbs</dd></div><div class="sal"><dt>Salary</dt><dd>${money(r.s)}</dd></div></dl></div></article>`;
const drawRoster=f=>{const list=R.filter(r=>f==='all'||(f==='B'?r.b:r.g===f));
  $('#rgrid').innerHTML=f==='all'?GROUPS.map(([t,fn])=>{const g=R.filter(fn);return`<h3 class="rhead">${t}<span>${g.length}</span></h3>`+g.map(card).join('')}).join(''):list.map(card).join('');
  $('#rcount').textContent=f==='all'?`${R.length-1} players and a head coach`:`${list.length} shown`;
  $$('#rgrid .pcimg img').forEach(im=>{const ok=()=>im.parentNode.classList.add('has');if(im.complete&&im.naturalWidth)ok();else{im.addEventListener('load',ok);im.addEventListener('error',()=>im.remove())}})};
drawRoster('all');
{const tot=R.reduce((a,r)=>a+r.s,0);$('#rtotal').textContent=money(tot);$('#payroll').textContent='$'+(tot/1e6).toFixed(1)+'M';$('#caproom').textContent=tot<=CAP?`${money(CAP-tot)} under the cap`:`${money(tot-CAP)} over the cap`;
 const capIO=new IntersectionObserver(es=>{if(es[0].isIntersecting){$('#capbar').style.setProperty('--w',Math.min(100,tot/CAP*100)+'%');capIO.disconnect()}},{threshold:.4});capIO.observe($('#capbar'));}
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawRoster(b.dataset.f)});

/* ---------- ballpark ---------- */
const HX=300,HY=440,PXFT=.8;                        // home plate (px), scale: px per foot
const FL=330*PXFT;                                  // foul-line length to the wall
const f=(v)=>v.toFixed(1);
const pt=(r,a)=>[HX+r*Math.sin(a*Math.PI/180),HY-r*Math.cos(a*Math.PI/180)];  // a: 0 = center field, + = first-base side
const P=(x,y)=>`${f(x)} ${f(y)}`;
const nL=[-Math.SQRT1_2,Math.SQRT1_2],nR=[Math.SQRT1_2,Math.SQRT1_2];          // outward normals of the foul lines
const onLine=(side,t,d)=>{const s=side<0?-1:1;return[HX+s*t*FL*Math.SQRT1_2+(side<0?nL:nR)[0]*d,HY-t*FL*Math.SQRT1_2+(side<0?nL:nR)[1]*d]};
const lineSeg=(side,t0,t1,d)=>`M${P(...onLine(side,t0,d))}L${P(...onLine(side,t1,d))}`;
const homeArc=(d,gap)=>{const A=pt(d,180+45-gap),B=pt(d,180-45+gap);return`M${P(...A)}A${d} ${d} 0 0 0 ${P(...B)}`};
// outfield wall: 330 ft down the lines, 375 in the alleys, 400 to center
const wallFt=a=>330+70*Math.cos(2*a*Math.PI/180);
const wallPt=(a,extra=0)=>pt(wallFt(a)*PXFT+extra,a);
const wallPath=(a1,a2,extra=0)=>{let d='';for(let a=a1;a<=a2+.001;a+=1)d+=(d?'L':'M')+P(...wallPt(a,extra));return d};
const arcBand=(a1,a2,extra)=>wallPath(a1,a2,extra);
const tiers={Premium:'#f5b623',Average:'#7a3cc0',Budget:'#2f9a63',Special:'#d0183f'};
const S=[
 {n:'Home Plate Club',t:'Premium',price:'$8,000',per:'per season',only:'Season tickets only',d:'Padded seats right behind the plate, in-seat service and club lounge access.',g:[[homeArc(58,1.5),38]]},
 {n:'Lower Bowl',t:'Average',price:'$85',per:'per game',d:'Foul-line seats down the first and third base lines. Close to the action, great for foul balls.',g:[[lineSeg(-1,.02,.92,58),38],[lineSeg(1,.02,.92,58),38]]},
 {n:'Upper Deck',t:'Budget',price:'$18',per:'per game',d:'Second-level nosebleeds with panoramic views over the whole park and the city skyline.',g:[[lineSeg(-1,.02,.72,110),42],[homeArc(110,1.2),42],[lineSeg(1,.02,.72,110),42]]},
 {n:'The French Quarter',t:'Special',price:'$75',per:'per game',d:'Left field specialty seats: iron-lace balcony tables, a brass band and the beignet stand.',g:[[arcBand(-45,-9,26),38]],label:'French Quarter',id:'fqArc'},
 {n:'Standard Outfield',t:'Budget',price:'$30',per:'per game',d:'Regular outfield seating in right field.',g:[[arcBand(9,45,26),38]]},
];
// infield, all in feet: bases 90 ft apart, rubber 60.5 ft, grass arc 95 ft from the rubber
const F=(r,a)=>pt(r*PXFT,a);
const B1=F(90,45),B2=F(127.28,0),B3=F(90,-45),RB=F(60.5,0);
const ring=(c,r)=>`M${P(c[0]-r,c[1])}a${r} ${r} 0 1 0 ${f(2*r)} 0a${r} ${r} 0 1 0 ${f(-2*r)} 0Z`;
const fair=`M${P(HX,HY)}L${P(...wallPt(-45))}${wallPath(-45,45).replace(/^M/,'L')}Z`;
const foul=`M${P(...onLine(-1,1,34))}L${P(...onLine(-1,0,34))}A34 34 0 0 0 ${P(...onLine(1,0,34))}L${P(...onLine(1,1,34))}L${P(...wallPt(45))}${wallPath(-45,45).split('L').reverse().join('L').replace(/^M/,'L').replace(/LM/,'L')}Z`;
const stripes=Array.from({length:14},(_,i)=>`<path d="M${P(HX,HY)}L${P(...pt(420,-45+i*6.43))}L${P(...pt(420,-45+(i+.5)*6.43))}Z" fill="#fff" fill-opacity=".035"/>`).join('');
const dirtR=95*PXFT;
const base=(c,r=4.5)=>`<rect x="${f(c[0]-r)}" y="${f(c[1]-r)}" width="${f(2*r)}" height="${f(2*r)}" fill="#fff" transform="rotate(45 ${f(c[0])} ${f(c[1])})"/>`;
let ps=`<defs><clipPath id="fairClip"><path d="${fair}"/></clipPath></defs>
<path d="${ring([HX,HY],34)}" fill="#0f6b3a"/>
<path d="M${P(...onLine(-1,0,34))}L${P(...onLine(-1,1,34))}L${P(...wallPt(-45))}L${P(HX,HY)}L${P(...wallPt(45))}L${P(...onLine(1,1,34))}L${P(...onLine(1,0,34))}Z" fill="#0f6b3a"/>
<path d="${fair}" fill="#13804a"/>
<g clip-path="url(#fairClip)">${stripes}
 <path d="${wallPath(-45,45,-5)}" fill="none" stroke="#9c6b3c" stroke-width="11"/>
 <path d="${ring(RB,dirtR)}" fill="#b5804a"/>
 <path d="M${P(HX,HY)}L${P(...B1)}L${P(...B2)}L${P(...B3)}Z" fill="none" stroke="#b5804a" stroke-width="9" stroke-linejoin="round"/>
 <path d="M${P(...F(7,45))}L${P(...F(84,45))}L${P(...F(120,0))}L${P(...F(84,-45))}L${P(...F(7,-45))}Z" fill="#13804a"/>
</g>
<path d="${ring([HX,HY],13*PXFT)}" fill="#b5804a"/>
<path d="${ring(RB,9*PXFT)}" fill="#b5804a"/><rect x="${f(RB[0]-2.4)}" y="${f(RB[1]-.6)}" width="4.8" height="1.4" fill="#fff"/>
${base(B1)}${base(B2)}${base(B3)}
<path d="M${f(HX-3.6)} ${f(HY-3)}h7.2v3l-3.6 3.4l-3.6-3.4z" fill="#fff"/>
<path d="M${f(HX-7.6)} ${f(HY-5)}h3.4v8h-3.4zM${f(HX+4.2)} ${f(HY-5)}h3.4v8h-3.4z" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".6"/>
<path class="dr2" pathLength="1" fill="none" stroke="#fbf3e4" stroke-width="2" d="M${P(...wallPt(-45))}L${P(HX,HY)}L${P(...wallPt(45))}"/>
<path class="dr2" pathLength="1" fill="none" stroke="#f5b623" stroke-width="4" d="${wallPath(-45,45)}"/>
${[[-40,330],[-22.5,375],[0,400],[22.5,375],[40,330]].map(([a,d])=>{const[x,y]=wallPt(a,-15);return`<text x="${f(x)}" y="${f(y+3)}" text-anchor="middle" fill="#fbf3e4" fill-opacity=".75" font-size="9" font-weight="700" font-family="Public Sans">${d}</text>`}).join('')}
${(()=>{const d=n=>{const[x0,y0]=onLine(n,.1,40),[x1,y1]=onLine(n,.28,40);return`<path d="M${P(x0,y0)}L${P(x1,y1)}" stroke="#14091f" stroke-width="8" stroke-linecap="round"/>`};return d(-1)+d(1)})()}
<path d="${wallPath(-7,7,14)}" fill="none" stroke="#0a3d22" stroke-width="28"/>
${(()=>{const[x,y]=wallPt(0,14);return`<text x="${f(x)}" y="${f(y+4)}" text-anchor="middle" fill="#cfe9da" font-size="10" font-weight="700" font-family="Public Sans">Batter’s eye</text>`})()}
${(()=>{const a=27,[x,y]=wallPt(a,76);return`<g transform="rotate(${a} ${f(x)} ${f(y)})"><rect x="${f(x-34)}" y="${f(y-12)}" width="68" height="24" rx="3" fill="#26123d" stroke="#f5b623" stroke-width="1.5"/><text x="${f(x)}" y="${f(y+4)}" text-anchor="middle" fill="#ffd76a" font-size="11" font-weight="700" font-family="Public Sans">Jumbotron</text></g>`})()}`;
S.forEach((s,i)=>s.g.forEach(([d,w],k)=>{ps+=`<path class="sec" data-i="${i}" ${s.id&&!k?`id="${s.id}"`:''} tabindex="0" role="button" aria-label="${s.n}, ${s.t==='Special'?'Average':s.t} tier" stroke="${tiers[s.t]}" stroke-width="${w}" d="${d}"/>`}));
S.filter(s=>s.label).forEach(s=>{ps+=`<text font-size="14" font-weight="700" fill="#fff" font-family="Public Sans" pointer-events="none" dy="5"><textPath href="#${s.id}" startOffset="50%" text-anchor="middle">${s.label}</textPath></text>`});
$('#parkSvg').innerHTML=ps;
$('#legend').innerHTML=Object.entries(tiers).map(([k,c])=>`<span><i style="background:${c}"></i>${k==='Special'?'French Quarter':k}</span>`).join('');
const pick=i=>{const s=S[i];$$('.sec').forEach(e=>e.classList.toggle('on',+e.dataset.i===i));
  $('#pinfo').innerHTML=`<span class="chip">${s.t==='Special'?'Specialty section':s.t+' tier'}</span><h3 style="margin:10px 0 8px">${s.n}</h3><p style="margin:0 0 14px">${s.d}</p><div class="pprice"><b>${s.price}</b><span>${s.per}</span></div>${s.only?`<div class="note" style="margin-top:6px;color:var(--gold2);font-weight:700">${s.only}</div>`:''}`};
$('#parkSvg').addEventListener('click',e=>{const t=e.target.closest('.sec');if(t)pick(+t.dataset.i)});
$('#parkSvg').addEventListener('keydown',e=>{const t=e.target.closest('.sec');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(+t.dataset.i)}});
pick(3);

let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;   // small repeatable random for decorations
/* ---------- ballpark tour: data + abstract placeholder scenes ---------- */
// Each stop gets an abstract scene until its rendering is uploaded. Drop a webp named after the stop's
// "img" value into assets/img/ (e.g. render-gate.webp) and it replaces the scene automatically.
const SC={};
{const stars=n=>{let s='';seed=11;for(let i=0;i<n;i++)s+=`<circle cx="${f(rnd()*800)}" cy="${f(rnd()*220)}" r="${f(.8+rnd()*1.8)}" fill="#fbf3e4" opacity="${f(.3+rnd()*.6)}"/>`;return s};
 const arch=(cx,w,top,bot,fill)=>`<path d="M${cx-w/2} ${bot}V${top+w/2}A${w/2} ${w/2} 0 0 1 ${cx+w/2} ${top+w/2}V${bot}Z" fill="${fill}"/>`;
 // The Gate
 let pen='';for(let i=0;i<14;i++){const x=i*62+10,y=70+38*Math.sin(Math.PI*(x/800));pen+=`<path d="M${x} ${f(y)}l24 0l-12 30z" fill="${['#f5b623','#0f7a43','#fbf3e4'][i%3]}"/>`}
 SC.gate=`<rect width="800" height="600" fill="#1d0c31"/>${stars(40)}<path d="M0 70Q400 150 800 70" fill="none" stroke="#f5b623" stroke-width="2"/>${pen}
  ${arch(400,560,150,540,'#5b1f96')}${arch(400,440,210,540,'#3a1366')}${arch(400,300,280,540,'#f5b623')}${arch(400,220,330,540,'#ffd76a')}
  <path d="M400 128l24 34-24 34-24-34z" fill="#f5b623"/><rect x="0" y="520" width="800" height="80" fill="#0f7a43"/>
  ${[300,350,450,500].map(x=>`<rect x="${x-8}" y="470" width="16" height="50" rx="3" fill="#22103a"/><rect x="${x-20}" y="486" width="40" height="5" fill="#22103a"/>`).join('')}
  ${[120,680].map(x=>`<rect x="${x-6}" y="250" width="12" height="270" fill="#2a1146"/><circle cx="${x}" cy="246" r="20" fill="#f5b623"/><circle cx="${x}" cy="246" r="40" fill="#f5b623" opacity=".18"/>`).join('')}`;
 // The view from home plate
 let sky='';seed=5;for(let x=0;x<800;){const w=30+rnd()*50,h=40+rnd()*110;sky+=`<rect x="${f(x)}" y="${f(250-h)}" width="${f(w)}" height="${f(h)}" fill="#2a1146"/>`;x+=w+4}
 SC.home=`<rect width="800" height="600" fill="#160a24"/>${stars(50)}<circle cx="640" cy="90" r="34" fill="#f5b623"/><circle cx="656" cy="80" r="30" fill="#160a24"/>${sky}
  <path d="M-60 300Q400 210 860 300V330H-60Z" fill="#f5b623"/><path d="M-60 318Q400 228 860 318V600H-60Z" fill="#0f6b3a"/>
  ${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${-60+i*130} 600L${-60+i*130+65} 600L400 ${f(250+i*0)}Z" fill="#13804a" opacity="${i%2?0:.5}"/>`).join('')}
  <path d="M400 640L620 470L400 330L180 470Z" fill="#b5804a"/><path d="M400 600L580 470L400 365L220 470Z" fill="#13804a"/>
  <path d="M400 640L-80 300M400 640L880 300" stroke="#fbf3e4" stroke-width="4"/><circle cx="400" cy="450" r="16" fill="#b5804a"/>
  ${[[620,470],[400,330],[180,470]].map(([x,y])=>`<rect x="${x-9}" y="${y-9}" width="18" height="18" fill="#fff" transform="rotate(45 ${x} ${y})"/>`).join('')}
  ${[90,710].map(x=>`<rect x="${x-4}" y="120" width="8" height="200" fill="#3a1366"/><rect x="${x-26}" y="104" width="52" height="22" rx="4" fill="#fbf3e4"/>`).join('')}`;
 // Concourse eats
 const stall=(x,c1,c2)=>{let sc='';for(let i=0;i<6;i++)sc+=`<path d="M${x+i*36} 260a18 18 0 0 0 36 0" fill="${i%2?c2:c1}"/>`;let st='';for(let i=0;i<6;i++)st+=`<rect x="${x+i*36}" y="200" width="36" height="60" fill="${i%2?c2:c1}"/>`;
   return st+sc+`<rect x="${x}" y="300" width="216" height="140" fill="#2a1146"/><rect x="${x}" y="360" width="216" height="16" fill="#fbf3e4" opacity=".85"/><rect x="${x+18}" y="310" width="180" height="40" rx="6" fill="#140a20"/>`};
 let bulbs='';for(let i=0;i<=20;i++){const x=i*40,y=120+30*Math.sin(Math.PI*i/20);bulbs+=`<circle cx="${x}" cy="${f(y)}" r="5" fill="#ffd76a"/><circle cx="${x}" cy="${f(y)}" r="14" fill="#ffd76a" opacity=".15"/>`}
 SC.food=`<rect width="800" height="600" fill="#1d0c31"/><path d="M0 120Q400 180 800 120" fill="none" stroke="#3a1366" stroke-width="2"/>${bulbs}
  ${stall(40,'#5b1f96','#f5b623')}${stall(292,'#0f7a43','#fbf3e4')}${stall(544,'#f5b623','#5b1f96')}
  <path d="M0 440H800V600H0Z" fill="#2a1146"/>${[0,1,2,3,4,5,6,7,8].map(i=>`<path d="M${i*100} 440L${i*100-120} 600" stroke="#3a1366" stroke-width="3"/>`).join('')}`;
 // French Quarter: balcony seats over left field
 const lace=(y,w)=>{let d=`M0 ${y}H${w}M0 ${y+50}H${w}`;for(let x=0;x<w;x+=40)d+=`M${x} ${y}V${y+50}M${x} ${y+25}c10-16 20-16 20 0c0 10-10 10-10 4M${x+40} ${y+25}c-10-16-20-16-20 0c0 10 10 10 10 4`;return`<path d="${d}" fill="none" stroke="#1b1b1b" stroke-width="3"/><path d="M0 ${y-4}H${w}" stroke="#1b1b1b" stroke-width="8"/>`};
 const facade=(x,w,c)=>`<rect x="${x}" y="40" width="${w}" height="460" fill="${c}"/>`+[0,1].map(r=>[0,1,2].map(k=>{const wx=x+20+k*((w-40)/3),ww=(w-40)/3-20,wy=90+r*190;return`<path d="M${f(wx)} ${wy+120}V${wy+ww/2}A${f(ww/2)} ${f(ww/2)} 0 0 1 ${f(wx+ww)} ${wy+ww/2}V${wy+120}Z" fill="#14332a"/><rect x="${f(wx-10)}" y="${wy+10}" width="10" height="110" fill="#0f7a43"/><rect x="${f(wx+ww)}" y="${wy+10}" width="10" height="110" fill="#0f7a43"/>`}).join('')).join('');
 SC.balc=`<rect width="800" height="600" fill="#0a5530"/>${facade(0,280,'#f2c39a')}${facade(280,260,'#e9a9bf')}${facade(540,260,'#f5d76e')}
  ${lace(160,800)}${lace(350,800)}${[60,330,600].map(x=>`<circle cx="${x}" cy="150" r="22" fill="#13804a"/><circle cx="${x+30}" cy="148" r="16" fill="#0f7a43"/>`).join('')}
  <rect x="0" y="500" width="800" height="24" fill="#f5b623"/><rect x="0" y="524" width="800" height="76" fill="#0f6b3a"/>`;
 // French Quarter: beignet stand (the Jumbo Laces lives here)
 let aw='';for(let i=0;i<12;i++)aw+=`<rect x="${i*68}" y="0" width="68" height="110" fill="${i%2?'#fbf3e4':'#0f7a43'}"/><path d="M${i*68} 110a34 34 0 0 0 68 0" fill="${i%2?'#fbf3e4':'#0f7a43'}"/>`;
 SC.beignet=`<rect width="800" height="600" fill="#0a5530"/>${aw}<rect x="0" y="470" width="800" height="130" fill="#5b3a1f"/><rect x="0" y="470" width="800" height="14" fill="#f5b623"/>
  <svg x="170" y="150" width="460" height="368" viewBox="0 0 400 320" id="beignet" role="img" aria-label="The Jumbo Laces beignet: a giant powdered beignet with red jam piped like baseball stitches">
   <defs><radialGradient id="dough" cx="45%" cy="38%" r="70%"><stop offset="0" stop-color="#f1c47a"/><stop offset=".65" stop-color="#d99a45"/><stop offset="1" stop-color="#a8692a"/></radialGradient></defs>
   <ellipse class="bplate" cx="200" cy="270" rx="190" ry="40"/><ellipse cx="200" cy="270" rx="150" ry="28" fill="#e7dccb"/>
   <path fill="url(#dough)" d="M78 92Q66 46 130 50Q200 30 276 50Q340 44 336 100Q356 160 334 214Q340 262 272 256Q200 274 128 258Q62 264 68 208Q46 150 78 92Z"/>
   <g id="sugar" fill="#fff"></g><g id="laces" fill="none" stroke="#d0183f" stroke-linecap="round"></g></svg>`;
 // French Quarter: indoor lounge (abstract fallback)
 const para=(x,y,r,c,rot)=>{let sc='';for(let i=0;i<6;i++){const a0=Math.PI+i*Math.PI/6,a1=a0+Math.PI/6;sc+=`<path d="M${x} ${y}L${f(x+r*Math.cos(a0))} ${f(y+r*Math.sin(a0))}A${r} ${r} 0 0 1 ${f(x+r*Math.cos(a1))} ${f(y+r*Math.sin(a1))}Z" fill="${c[i%2]}"/>`}
   return`<g transform="rotate(${rot} ${x} ${y})">${sc}<path d="M${x} ${y}V${y+r*1.3}" stroke="#1b1b1b" stroke-width="4"/><path d="M${x} ${y+r*1.3}q0 12 -10 12" fill="none" stroke="#1b1b1b" stroke-width="4"/></g>`};
 let conf='';seed=21;for(let i=0;i<60;i++){const x=rnd()*800,y=rnd()*600,s=4+rnd()*8;conf+=`<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" fill="${['#5b1f96','#f5b623','#fbf3e4','#d0183f'][i%4]}" transform="rotate(45 ${f(x)} ${f(y)})"/>`}
 let beads='';for(let i=0;i<=26;i++){const t=i/26,x=60+t*680,y=470+60*Math.sin(Math.PI*t);beads+=`<circle cx="${f(x)}" cy="${f(y)}" r="9" fill="${['#5b1f96','#0f7a43','#f5b623'][i%3]}"/>`}
 SC.plaza=`<rect width="800" height="600" fill="#0a5530"/>${[380,300,220,140].map((r,i)=>`<circle cx="400" cy="600" r="${r}" fill="none" stroke="${i%2?'#f5b623':'#fbf3e4'}" stroke-width="3" stroke-dasharray="14 12" opacity=".5"/>`).join('')}
  ${conf}${para(190,250,110,['#5b1f96','#f5b623'],-12)}${para(420,190,130,['#fbf3e4','#0f7a43'],6)}${para(630,270,100,['#f5b623','#d0183f'],14)}${beads}`;
}
const TOUR=[
 {mode:'park',scene:'gate',img:'render-gate',t:'The Gate',x:'Fans walk in off O’Bannon Street under a gold archway in Harlequins purple, with pennants overhead and the brass band warming up. Will call and the team store sit just inside.',c:['Main entry','Will call','Team store']},
 {mode:'park',scene:'home',img:'render-home-plate',t:'The View from Home',x:'From behind the plate the whole park opens up: the infield, a dark green batter\u2019s eye in center field, the jumbotron in right, and the New Orleans skyline and riverfront beyond the outfield wall.',c:['Home Plate Club','Batter\u2019s eye','Right field jumbotron','Skyline view']},
 {mode:'park',scene:'food',img:'render-concourse',t:'The Concourse Market',x:'Under brick arches and Mardi Gras pennants, the main concourse is lined with stands: beignets and café au lait at Café du Quin, gumbo and jambalaya at the Cajun Kitchen, hot dogs and pretzels at Ballpark Classics, and jerseys and caps at Harlequins Gear.',c:['Café du Quin','Cajun Kitchen','Ballpark Classics','Harlequins Gear']},
 {mode:'fq',scene:'balc',img:'render-fq-balconies',t:'Balcony Seats',x:'Three levels of iron-lace balconies rise over the left field wall, with rail-side tables, gas lanterns and hanging ferns, and French Quarter seats in purple and green right below. $75 a game.',c:['Left field','Three balcony levels','Rail-side tables','$75 per game']},
 {mode:'fq',scene:'beignet',img:'render-fq-beignets',t:'The Jumbo Laces',x:'Our ballpark signature: a beignet the size of a catcher’s mitt, buried in powdered sugar, with strawberry jam piped across the top like baseball stitches.',c:['The Jumbo Laces','Classic beignets','Bases-loaded bag','Café au lait','Prices TBA']},
 {mode:'fq',scene:'plaza',img:'render-fq-lounge',t:'The French Quarter Lounge',x:'Step inside the French Quarter and it turns high end: crystal chandeliers, a long mahogany bar, velvet sofas and exposed brick, with French doors that open straight onto the iron-lace balconies and the field.',c:['Indoor lounge','Full bar','Velvet seating','Opens to the balconies']},
];
$('#tslides').innerHTML=TOUR.map((s,i)=>`<div class="ts${i?'':' on'}" data-i="${i}" aria-hidden="${i?'true':'false'}"><svg class="scene" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" ${s.scene==='beignet'?'':'aria-hidden="true"'}>${SC[s.scene]}</svg></div>`).join('');

/* ---------- beignet ---------- */
let sg='';seed=7;
for(let i=0;i<260;i++){const x=90+rnd()*230,y=62+rnd()*185;sg+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8+rnd()*2.6).toFixed(1)}" opacity="${(.55+rnd()*.45).toFixed(2)}"/>`}
$('#sugar').innerHTML=sg;
const L=$('#laces');const seams=['M150 66Q104 154 150 242','M250 66Q296 154 250 242'];
const mk=(d,w,cls,k)=>{const e=document.createElementNS(NS,'path');e.setAttribute('d',d);e.setAttribute('stroke-width',w);e.setAttribute('pathLength','1');e.setAttribute('class',cls);if(k!=null)e.dataset.k=k;L.appendChild(e);return e};
seams.forEach(d=>{const p=mk(d,1.5,'dr2');p.setAttribute('stroke','#b0213f');p.setAttribute('stroke-opacity','.55');const len=p.getTotalLength(),N=15;
  for(let k=0;k<N;k++){const at=len*(k+.5)/N,a=p.getPointAtLength(at),b=p.getPointAtLength(Math.min(len,at+1)),m=Math.hypot(b.x-a.x,b.y-a.y)||1,tx=(b.x-a.x)/m,ty=(b.y-a.y)/m,nx=-ty,ny=tx;
    const tip=[a.x+tx*2.5,a.y+ty*2.5],l=[a.x-tx*3.5+nx*8,a.y-ty*3.5+ny*8],r=[a.x-tx*3.5-nx*8,a.y-ty*3.5-ny*8];
    mk(`M${P(...l)}L${P(...tip)}L${P(...r)}`,3.6,'dr2',(k+.5)/N)}});

/* ---------- ballpark tour: rotation ---------- */
{
const tour=$('#tour'),slides=$$('#tslides .ts'),N=TOUR.length,DUR=6500;
const laceEls=$$('#laces .dr2'),trail=$('#trail');
let cur=0,paused=false,hover=false,visible=false,elapsed=0,last=performance.now();
// rendering slots: if assets/img/<img>.webp exists it covers the abstract scene
TOUR.forEach((s,i)=>{const t=new Image();t.onload=()=>{const im=document.createElement('img');im.className='rimg';im.src=t.src;im.alt=s.t+' rendering';slides[i].appendChild(im);s.has=1;if(i===cur)$('#tstage').classList.add('hasimg')};t.src=new URL(`assets/img/${s.img}.webp`,location.href).href});
const drawTrail=()=>{const W=Math.max(1,Math.round(trail.clientWidth)),H=58;let d=`M0 10H${W}M0 50H${W}`;for(let x=0;x<W;x+=34)d+=`M${x} 10V50M${x} 30c8-12 16-12 16 0c0 8-8 8-8 3M${x+34} 30c-8-12-16-12-16 0c0 8 8 8 8 3`;
  trail.setAttribute('viewBox',`0 0 ${W} ${H}`);trail.innerHTML=`<path d="${d}" fill="none" stroke="#f5b623" stroke-width="2.5"/><rect x="0" y="4" width="${W}" height="7" fill="#f5b623"/>`};
new ResizeObserver(drawTrail).observe(trail);
const lace=on=>laceEls.forEach(s=>{const k=+(s.dataset.k||0);s.style.transition=on?`stroke-dashoffset ${s.dataset.k?'.3s':'.9s'} ${on?(s.dataset.k?.5+k*1.4:.2):0}s`:'none';s.style.strokeDashoffset=on?0:1});
const render=()=>{const s=TOUR[cur],inMode=TOUR.filter(t=>t.mode===s.mode),k=inMode.indexOf(s);
  tour.dataset.mode=s.mode;
  $$('.modes button').forEach(b=>b.setAttribute('aria-selected',b.dataset.mode===s.mode));
  $('#tkick').textContent=`${s.mode==='park'?'The Ballpark':'The French Quarter'} · stop ${k+1} of ${inMode.length}`;
  $('#ttitle').textContent=s.t;$('#ttext').textContent=s.x;$('#tchips').innerHTML=s.c.map(c=>`<li>${c}</li>`).join('');
  $('#tcount').textContent=`${String(cur+1).padStart(2,'0')} / ${String(N).padStart(2,'0')}`;
  $('#tdots').innerHTML=inMode.map(t=>{const i=TOUR.indexOf(t);return`<button aria-label="Show ${t.t}" ${i===cur?'aria-current="true"':''} data-i="${i}"><i></i></button>`}).join('');
  $('#tstage').classList.toggle('hasimg',!!s.has);
  lace(s.scene==='beignet'&&!s.has||RM)};
const go=i=>{i=(i+N)%N;if(i===cur)return;const old=slides[cur],nw=slides[i];
  slides.forEach(el=>{if(el!==old&&el!==nw){el.classList.add('snap');el.classList.remove('on','was');el.setAttribute('aria-hidden','true')}});
  old.classList.remove('on');old.classList.add('was');old.setAttribute('aria-hidden','true');
  nw.classList.remove('snap','was');void nw.offsetWidth;nw.classList.add('on');nw.setAttribute('aria-hidden','false');
  setTimeout(()=>{if(!old.classList.contains('on')){old.classList.add('snap');old.classList.remove('was')}},1050);
  cur=i;elapsed=0;render()};
$('#tprev').onclick=()=>go(cur-1);$('#tnext').onclick=()=>go(cur+1);
$('#tdots').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)});
$$('.modes button').forEach(b=>b.onclick=()=>go(TOUR.findIndex(t=>t.mode===b.dataset.mode)));
const pb=$('#tplay');pb.onclick=()=>{paused=!paused;pb.textContent=paused?'Play':'Pause';pb.setAttribute('aria-label',paused?'Play the tour':'Pause the tour');pb.setAttribute('aria-pressed',paused)};
tour.addEventListener('mouseenter',()=>hover=true);tour.addEventListener('mouseleave',()=>hover=false);
tour.addEventListener('focusin',()=>hover=true);tour.addEventListener('focusout',()=>hover=false);
tour.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});
new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&TOUR[cur].scene==='beignet')lace(true)},{threshold:.35}).observe($('#tstage'));
if(RM){paused=true;pb.textContent='Play';pb.setAttribute('aria-pressed','true')}
const tick=now=>{const dt=now-last;last=now;if(!paused&&!hover&&visible){elapsed+=dt;if(elapsed>=DUR)go(cur+1)}$('#tbar').style.width=Math.min(100,elapsed/DUR*100)+'%';requestAnimationFrame(tick)};
render();requestAnimationFrame(tick);
}

/* ---------- schedule ---------- */
// Opening 30-game stretch (10 three-game series). Each card is themed in the opponent's colors:
//   c1 = card ground, c2 = big diamond + logo ring, hi = dates and accents (chosen to read on c1).
// Opponent logos: put a webp named after the team's slug in assets/img/ (e.g. braves.webp).
// Secondary logos: same folder, slug + -alt (e.g. braves-alt.webp). They show as a one-color cut-out
// in the team's main color inside the corner diamond, so every card stays consistent.
// tone:1 = the alt file is already two-tone (team color + white) and is shown as-is.
// Until a file exists, the card shows the team's initials on the logo plate.
const SCHED=[
 {d:'Apr 2 – Apr 4',  t:'Tampa Bay Rays',    ab:'TB', slug:'rays',     c1:'#092c5c',c2:'#8fbce6',hi:'#f5d130',home:1,loc:'New Orleans',n:'Opening Homestand; off-day Apr 5',op:1},
 {d:'Apr 6 – Apr 8',  t:'Atlanta Braves',    ab:'ATL',slug:'braves',   c1:'#13274f',c2:'#ce1141',hi:'#eaaa00',home:1,loc:'New Orleans',n:'Interleague matchup; off-day Apr 9'},
 {d:'Apr 10 – Apr 12',t:'Houston Astros',    ab:'HOU',slug:'astros',   c1:'#002d62',c2:'#eb6e1f',hi:'#f4911e',home:0,loc:'Houston',    n:'Start of Road Trip #1; off-day Apr 13'},
 {d:'Apr 14 – Apr 16',t:'Texas Rangers',     ab:'TEX',slug:'rangers',  c1:'#003278',c2:'#c0111f',hi:'#a9c7ff',home:0,loc:'Arlington',  n:'Closes Road Trip #1; off-day Apr 17'},
 {d:'Apr 18 – Apr 20',t:'Baltimore Orioles', ab:'BAL',slug:'orioles',  c1:'#141414',c2:'#df4601',hi:'#ff8a3d',home:1,loc:'New Orleans',n:'Homestand #2; off-day Apr 21'},
 {d:'Apr 22 – Apr 24',t:'Boston Red Sox',    ab:'BOS',slug:'red-sox',  c1:'#a8232c',c2:'#0c2340',hi:'#ffd6d9',home:1,loc:'New Orleans',n:'Closes Homestand #2; off-day Apr 25'},
 {d:'Apr 26 – Apr 28',t:'New York Yankees',  ab:'NYY',slug:'yankees',  c1:'#0c2340',c2:'#c4ced3',hi:'#c4ced3',home:0,loc:'New York',   n:'Start of Road Trip #2; no off-day before next series'},
 {d:'Apr 29 – May 1', t:'Toronto Blue Jays', ab:'TOR',slug:'blue-jays',c1:'#134a8e',c2:'#e8291c',hi:'#a9cbf3',tone:1,home:0,loc:'Toronto',    n:'Closes Road Trip #2; off-day May 2'},
 {d:'May 3 – May 5',  t:'Chicago Cubs',      ab:'CHC',slug:'cubs',     c1:'#0e3386',c2:'#cc3433',hi:'#bfd0ff',tone:1,home:1,loc:'New Orleans',n:'Homestand #3; off-day May 6'},
 {d:'May 7 – May 9',  t:'Nashville Bruins',  ab:'NSH',slug:'bruins',   c1:'#0b1530',c2:'#f26b1d',hi:'#f7a35c',home:0,noAlt:1,loc:'Nashville',  n:'Division series to wrap the 30-game stretch'},
];
// shared baseball-seam motif, drawn once and reused on every card
{let st='';const R=150,N=9;for(let k=1;k<N;k++){const a=k/N*Math.PI/2,x=200-R*Math.cos(a),y=200-R*Math.sin(a),tx=Math.sin(a),ty=-Math.cos(a),nx=-Math.cos(a),ny=-Math.sin(a);
  st+=`M${f(x+nx*9-tx*4)} ${f(y+ny*9-ty*4)}L${f(x+tx*3)} ${f(y+ty*3)}L${f(x-nx*9-tx*4)} ${f(y-ny*9-ty*4)}`}
 $('#seamSym').innerHTML=`<path d="M50 200A150 150 0 0 1 200 50" fill="none" stroke="currentColor" stroke-width="2"/><path d="${st}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;}
$('#track').innerHTML=SCHED.map((g,i)=>{const no=String(i+1).padStart(2,'0');return`<article class="gm ${g.op?'op':''}" style="--c1:${g.c1};--c2:${g.c2};--hi:${g.hi}">
  <i class="gx gx1"></i><i class="gx gx2"></i>${g.noAlt?'':`<i class="galt${g.tone?' tone':''}" data-src="assets/img/${g.slug}-alt.webp" aria-hidden="true"></i>`}<svg class="gseam" viewBox="0 0 200 200" aria-hidden="true"><use href="#seam"/></svg><span class="gwm" aria-hidden="true">${no}</span>
  <div class="gtop"><span class="gser">Series ${no}</span><span class="ha">${g.op?'Opening Day':g.home?'Home':'Away'}</span></div>
  <div class="plate"><span>${g.ab}</span><img src="assets/img/${g.slug}.webp" alt="${g.t} logo"></div>
  <div class="gd">${g.d}</div>
  <h3>${g.home?'vs.':'at'} ${g.t}</h3>
  <p class="gl">${g.home?'Home · New Orleans':'Away · '+g.loc}</p>
  <p class="gn">${g.n}</p>
  <div class="gbrand"><img src="assets/img/logo.webp" alt=""><span>Harlequins</span></div></article>`}).join('')+`<article class="gm poster"><a href="assets/img/schedule-poster.webp" target="_blank" rel="noopener" aria-label="Open the full schedule poster"><img src="assets/img/schedule-poster.webp" alt="Harlequins schedule poster: ten series from April 2 to May 9, with Quin swinging a bat beside the ballpark at sunset"><span class="pcap">Schedule poster <em>View full size &#8599;</em></span></a></article>`;
// full address, because a relative url inside a CSS variable resolves from the css/ folder
$$('#track .galt').forEach(el=>{const u=new URL(el.dataset.src,location.href).href,t=new Image();t.onload=()=>{el.style.setProperty('--alt',`url("${u}")`);el.classList.add('on')};t.src=u});
$$('#track .plate img').forEach(im=>{const ok=()=>{const pl=im.closest('.plate');pl.classList.add('has');if(im.naturalWidth>im.naturalHeight*1.6)pl.classList.add('wide');else if(im.naturalHeight>im.naturalWidth*1.2)pl.classList.add('tall')};if(im.complete&&im.naturalWidth)ok();else{im.addEventListener('load',ok);im.addEventListener('error',()=>im.remove())}});
const hs=$('#schedule'),track=$('#track');
const sizeHS=()=>{const native=RM||innerWidth<760;hs.classList.toggle('native',native);if(!native)hs.style.height=(track.scrollWidth-innerWidth+innerHeight+80)+'px'};
sizeHS();addEventListener('resize',sizeHS);

/* ---------- uniforms ---------- */
{
// Signature details are shared by all three uniforms, so they are listed once. Each uniform only stores
// where each detail sits on its own image (x%, y%) and which side the label goes (r/l).
const SIG=[['cap','Jester cap crest'],['crest','Left-chest jester crest'],['sleeve','Harlequin sleeves'],['buckle','Fleur-de-lis buckle'],['socks','Harlequin socks'],['cleats','Fleur-de-lis cleats']];
const U={
 home:{n:'Home',d:'Parade white for home games, with purple piping and purple-trimmed numbers.',
   spec:[['Jersey','White, purple piping'],['Cap','White, purple brim'],['Pants','White, purple side stripe']],
   at:{cap:[60,2.6,'r'],crest:[83,21.5,'r'],sleeve:[2,26,'l'],buckle:[58,42,'r'],socks:[16,81,'l'],cleats:[13,90,'l']}},
 city:{n:'City (Primary)',d:'Our primary look: black and gold, made for night games under the lights.',
   spec:[['Jersey','Black, gold piping'],['Cap','Black, purple brim'],['Pants','Black, gold side stripe']],
   at:{cap:[64,2.8,'r'],crest:[81,22,'r'],sleeve:[3,26,'l'],buckle:[60,41,'r'],socks:[14,81,'l'],cleats:[11,90,'l']}},
 alt:{n:'Alternate',d:'Royal purple for special occasions and Carnival season.',
   spec:[['Jersey','Royal purple, gold piping'],['Cap','Purple, gold brim'],['Pants','Grey, purple side stripe']],
   at:{cap:[66,2.8,'r'],crest:[80,22,'r'],sleeve:[3,26,'l'],buckle:[63,41,'r'],socks:[16,81,'l'],cleats:[13,91,'l']}},
};
const ORDER=['home','city','alt'],sec=$('#uniforms'),figs=$$('#ustage .uf');
figs.forEach(fg=>{const at=U[fg.dataset.k].at;fg.querySelector('.umk').innerHTML=SIG.map(([k,t])=>{const[x,y,side]=at[k];return`<div class="upin ${side}" data-d="${k}" style="left:${x}%;top:${y}%"><i class="dot"></i><span class="lead"></span><span class="lbl">${t}</span></div>`}).join('')});
$('#usig').innerHTML=SIG.map(([k,t])=>`<li><button data-d="${k}" aria-pressed="false">${t}</button></li>`).join('');
let pinned=null;
// leader length: reach from the detail to just past the uniform's edge, so the label never sits on the garment
const place=()=>{const fg=$('#ustage .uf.c');if(!fg)return;const w=fg.clientWidth;fg.querySelectorAll('.upin').forEach(p=>{const x=parseFloat(p.style.left)/100;p.style.setProperty('--len',Math.round((p.classList.contains('r')?(1-x):x)*w+16)+'px')})};
const showPin=k=>{$$('#ustage .upin').forEach(p=>p.classList.toggle('on',p.dataset.d===k));$$('#usig button').forEach(b=>{b.classList.toggle('on',b.dataset.d===k);b.setAttribute('aria-pressed',b.dataset.d===k&&pinned===k)})};
const show=k=>{const i=ORDER.indexOf(k);sec.dataset.u=k;
  figs.forEach(fg=>{const j=ORDER.indexOf(fg.dataset.k),rel=(j-i+3)%3;fg.className='uf '+(rel===0?'c':rel===1?'r':'l');fg.setAttribute('aria-hidden',rel!==0)});
  $$('.usel button').forEach(b=>b.setAttribute('aria-selected',b.dataset.u===k));
  $('#uname').textContent=U[k].n;$('#udesc').textContent=U[k].d;
  $('#uspec').innerHTML=U[k].spec.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  setTimeout(place,950);showPin(pinned)};
$$('.usel button').forEach(b=>b.onclick=()=>show(b.dataset.u));
figs.forEach(fg=>fg.addEventListener('click',()=>{if(!fg.classList.contains('c'))show(fg.dataset.k)}));
const usig=$('#usig');
usig.addEventListener('mouseover',e=>{const b=e.target.closest('button');if(b)showPin(b.dataset.d)});
usig.addEventListener('mouseleave',()=>showPin(pinned));
usig.addEventListener('focusin',e=>{const b=e.target.closest('button');if(b)showPin(b.dataset.d)});
usig.addEventListener('focusout',()=>showPin(pinned));
usig.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pinned=pinned===b.dataset.d?null:b.dataset.d;showPin(pinned)});
$$('.udet .ud[data-d]').forEach(t=>{t.addEventListener('mouseenter',()=>showPin(t.dataset.d));t.addEventListener('mouseleave',()=>showPin(pinned))});
new ResizeObserver(place).observe($('#ustage'));
$('#upal').innerHTML=[['#2b0940','Midnight purple'],['#622784','Royal purple'],['#da971a','Crown gold'],['#01382c','Bayou green'],['#eae4e8','Parade white'],['#100e0e','Jazz black']].map(([c,n])=>`<li><i style="--c:${c}"></i><span><b>${n}</b>${c.toUpperCase()}</span></li>`).join('');
show('city');
}

/* ---------- shop ---------- */
const shirt=(body,trim,txt,txtc,sleeve)=>`<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M70 22L40 30L10 62L30 92L50 80V184H150V80L170 92L190 62L160 30L130 22Q100 44 70 22Z" fill="${body}" stroke="${trim}" stroke-width="4"/>${sleeve?`<path d="M14 66L32 88M186 66L168 88" stroke="${trim}" stroke-width="8"/>`:''}<path d="M70 22Q100 44 130 22" fill="none" stroke="${trim}" stroke-width="6"/><text x="100" y="${sleeve?112:118}" text-anchor="middle" font-family="Graduate" font-size="${txt.length>5?20:30}" fill="${txtc}" stroke="${trim}" stroke-width="1.2">${txt}</text>${sleeve?'<path d="M100 40V184" stroke="'+trim+'" stroke-width="2" stroke-dasharray="1 9"/><circle cx="100" cy="140" r="3" fill="'+trim+'"/>':''}</svg>`;
const shop=[['Authentic Jersey','The white home jersey as worn on the field, with harlequin sleeves and a sewn-on name and number. Shown: Ohtani 17.','<img src="assets/img/jersey-authentic.webp" alt="Back of a white Harlequins home jersey with purple and gold harlequin sleeves, OHTANI 17 in purple with gold trim">',1],['Fan T-Shirt','Purple cotton tee with the round Harlequins Baseball Club badge across the chest.','<img src="assets/img/shirt-fan.webp" alt="Purple Harlequins fan T-shirt with a gold Harlequins Baseball Club badge around the jester crest">',1],['Staff Polo','Black performance polo with harlequin-diamond shoulders, purple side panels, gold-tipped sleeves and the jester crest over "Harlequins Staff" on the chest.','<img src="assets/img/shirt-staff.webp" alt="Black Harlequins staff polo with harlequin-diamond shoulders, purple side panels and the jester crest above the words Harlequins Staff">',1]];
$('#sgrid').innerHTML=shop.map((s,i)=>`<article class="sc rv d${i}"><div class="art">${s[2]}</div><div class="bd"><span class="chip">${s[3]?'Final design':'Concept · final design pending'}</span><h3 style="margin:10px 0 6px">${s[0]}</h3><p class="note" style="margin:0">${s[1]}</p></div></article>`).join('');

/* ---------- people ---------- */
const team=[['Grant','General Manager','Runs daily operations, the salary cap, ticket and sponsorship pricing.','var(--pur)'],['Caleb','Marketing Director','Leads graphic design and the marketing campaign.','var(--grn)'],['Addi','Public Relations Coordinator','Final approval on everything the public sees and hears.','#c08a00'],['Gabby','Media Specialist','Photos, music, video and keeping the tech running.','var(--jam)']];
$('#ogrid').innerHTML=team.map((t,i)=>`<article class="oc rv d${i}"><div class="av" style="--c:${t[3]}"><span>${t[0][0]}</span></div><h3>${t[0]}</h3><div class="role">${t[1]}</div><p>${t[2]}</p></article>`).join('');
$('#bcards').innerHTML=team.map(t=>`<div class="bc" style="--c:${t[3]}"><img src="assets/img/logo.webp" alt=""><div class="bct"><b>${t[0]}</b><span class="r">${t[1]}</span><i></i><span class="o">New Orleans Harlequins</span><span class="a">501 O’Bannon Street<br>New Orleans, LA 70114</span></div></div>`).join('');
let q='';seed=3;for(let y=0;y<10;y++)for(let x=0;x<10;x++)if(rnd()>.5||(x<3&&y<3)||(x>6&&y<3)||(x<3&&y>6))q+=`<rect x="${x*8}" y="${y*8}" width="8" height="8"/>`;
$('#qr').innerHTML=`<g fill="#22103a">${q}</g>`;

/* ---------- sponsors: rotating logo strip ----------
   Logos load from assets/img/sponsor-<slug>.webp; until a file exists the tile shows the name. */
const SPONS=[['Lockheed Martin','lockheed-martin','Military & First Responder Nights'],['Boeing','boeing','Radio Broadcast Partner'],['Raising Cane’s','raising-canes','Official Restaurant'],['Walmart','walmart','Official Retail Partner'],['Tyson Foods','tyson-foods','Community Partner'],['Chevron','chevron','Jumbotron Partner']];
{const item=(sp,dup)=>`<span class="spi"${dup?' aria-hidden="true"':' role="listitem"'} title="${sp[0]} · ${sp[2]}"><img src="assets/img/sponsor-${sp[1]}.webp" alt="${sp[0]}"><b>${sp[0]}</b></span>`;
 $('#stk').innerHTML=`<div>${SPONS.map(x=>item(x)).join('')}${SPONS.map(x=>item(x,1)).join('')}</div>`;
 // uploaded logos are shown as one flat gold silhouette, sized from their own shape
 $$('#stk img').forEach(im=>{const go=()=>{if(!im.naturalWidth)return;const w=Math.min(230,Math.round(58*im.naturalWidth/im.naturalHeight)),m=document.createElement('i');
   m.className='slogo';m.style.width=w+'px';m.style.setProperty('--m',`url("${new URL(im.getAttribute('src'),location.href).href}")`);m.setAttribute('role','img');m.setAttribute('aria-label',im.alt);
   im.parentNode.classList.add('has');im.replaceWith(m)};
   im.addEventListener('error',()=>im.remove());if(im.complete)go();else im.addEventListener('load',go)})}

/* ---------- reveals ---------- */
const rvIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rvIO.unobserve(e.target)}}),{threshold:.15});
$$('.rv').forEach(e=>{if(!e.closest('.hero')||seen||RM)rvIO.observe(e)});

/* ---------- scroll engine ---------- */
const par=$$('[data-speed]'),park=$('#parkSvg'),iron=$('#iron');
const prog=el=>{const r=el.getBoundingClientRect();return clamp((innerHeight-r.top)/(innerHeight*.55+r.height*.5))};
let cur=-1,tick=false;
function frame(){tick=false;const y=scrollY;
  if(!RM)par.forEach(e=>e.style.transform=`translateY(${y*+e.dataset.speed}px)${e.classList.contains('flt')?' rotate(45deg)':''}`);
  const pp=RM?1:prog(park);$$('#parkSvg .dr2').forEach(s=>s.style.strokeDashoffset=1-clamp(pp*1.3));
  const ipath=$('#ironPath');if(ipath)ipath.style.strokeDashoffset=RM?0:1-clamp(prog(iron)*1.4);
  if(!hs.classList.contains('native')){const r=hs.getBoundingClientRect(),tot=hs.offsetHeight-innerHeight,p=clamp(-r.top/tot);track.style.transform=`translateX(${-p*(track.scrollWidth-innerWidth)}px)`;$('#sbar').style.width=p*100+'%'}
}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',frame);frame();
}
