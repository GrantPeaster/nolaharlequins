{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const NS='http://www.w3.org/2000/svg';
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)};

/* ---------- staging screen ---------- */
const stage=$('#stage');let seen=false;
try{seen=sessionStorage.getItem('quinsIntro')==='1'}catch(e){}
const finish=()=>{if(stage.classList.contains('open'))return;stage.classList.add('done','open');document.body.classList.remove('locked');try{sessionStorage.setItem('quinsIntro','1')}catch(e){}setTimeout(()=>{stage.remove();$$('.hero .rv').forEach(e=>e.classList.add('in'))},1150)};
if(seen||RM){stage.remove();document.body.classList.remove('locked')}
else{
  const ct=$('#ct');const imgs=[...document.images].slice(0,3);let loaded=0;
  const p=imgs.map(i=>i.complete?Promise.resolve():new Promise(r=>{i.onload=i.onerror=r}));
  p.forEach(x=>x.then(()=>loaded++));
  const t0=performance.now(),MIN=2300;
  const step=now=>{const tp=clamp((now-t0)/MIN),lp=(loaded+1)/(imgs.length+1);const v=Math.round(Math.min(tp,lp)*100);ct.textContent=v;
    if(v<100)requestAnimationFrame(step);else{stage.classList.add('done');setTimeout(finish,650)}};
  requestAnimationFrame(step);$('#skip').onclick=finish;
}

/* ---------- nav ---------- */
const mb=$('#menuBtn'),nav=$('#nav');
mb.onclick=()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)};
nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('open');mb.setAttribute('aria-expanded',false)}});
const navIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('nav.main a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
$$('main section[id]').forEach(s=>navIO.observe(s));
document.addEventListener('click',e=>{const a=e.target.closest('[data-pending]');if(a){e.preventDefault();toast('Link coming soon: upload pending')}});

/* ---------- ticker ---------- */
const tk=['Harlequins baseball','French Quarter seats','The Jumbo Laces beignet','Season tickets coming soon','Meet Quin','Laissez les bons temps rouler'];
$('#tk').innerHTML=[...tk,...tk].map(t=>`<span>${t}</span>`).join('');

/* ---------- hero balcony rail ---------- */
let rail='';for(let x=0;x<=1200;x+=40){rail+=`<line x1="${x}" y1="24" x2="${x}" y2="106"/>`;if(x<1200)rail+=`<path d="M${x} 65c10-24 30-24 40 0c-10 24-30 24-40 0z"/><circle cx="${x+20}" cy="65" r="4"/>`}
$('#rail').innerHTML=rail;

/* ---------- story layers ---------- */
let d='';for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=250+150*Math.cos(a),y=250+150*Math.sin(a);d+=`<path class="dr" pathLength="1" stroke="${['#5b1f96','#0f7a43','#f5b623'][i%3]}" stroke-width="6" d="M${x} ${y-28}L${x+18} ${y}L${x} ${y+28}L${x-18} ${y}Z"/>`}
$('#L1').innerHTML=d+`<circle class="dr" pathLength="1" cx="250" cy="250" r="90" stroke="#fbf3e4" stroke-width="2"/><path class="dr" pathLength="1" stroke="#f5b623" stroke-width="4" d="M250 175L272 228L328 228L283 262L300 316L250 284L200 316L217 262L172 228L228 228Z"/>`;
const cities=[['New Orleans',250,330],['Baton Rouge',190,300],['Jackson',210,170],['Mobile',340,300],['Birmingham',370,150],['Memphis',200,70],['Montgomery',400,220]];
$('#L2').innerHTML=cities.slice(1).map(c=>`<path class="dr" pathLength="1" stroke="#0f7a43" stroke-width="3" d="M250 330L${c[1]} ${c[2]}"/>`).join('')+cities.map((c,i)=>`<circle cx="${c[1]}" cy="${c[2]}" r="${i?8:16}" fill="${i?'#fbf3e4':'#f5b623'}"/><text x="${c[1]}" y="${i?c[2]-16:c[2]+40}" fill="#c5b6d6" font-size="14" text-anchor="middle" font-family="Public Sans">${c[0]}</text>`).join('');

/* ---------- roster ---------- */
const pos=[['SP','P'],['SP','P'],['SP','P'],['SP','P'],['SP','P'],['RP','P'],['RP','P'],['RP','P'],['RP','P'],['CL','P'],['C','C'],['C','C'],['1B','IF'],['2B','IF'],['3B','IF'],['SS','IF'],['LF','OF'],['CF','OF'],['RF','OF'],['DH','OF'],['MGR','ST'],['PC','ST'],['BC','ST']];
const R=pos.map(([p,g])=>({p,g,f:'',l:'',h:'',w:'',s:0}));
const money=v=>'$'+v.toLocaleString('en-US');
const drawRoster=f=>{$('#rbody').innerHTML=R.filter(r=>f==='all'||r.g===f).map(r=>`<tr><td><span class="pos">${r.p}</span></td><td class="${r.f?'':'blank'}">${r.f||'Player TBA'}</td><td class="${r.l?'':'blank'}">${r.l||'—'}</td><td class="blank">${r.h||'—'}</td><td class="blank">${r.w||'—'}</td><td class="num ${r.s?'':'blank'}">${r.s?money(r.s):'$ TBA'}</td></tr>`).join('');
  const tot=R.reduce((a,r)=>a+r.s,0);$('#rtotal').textContent=money(tot);$('#payroll').textContent='$'+(tot/1e6).toFixed(1)+'M';$('#capbar').style.setProperty('--w',Math.min(100,tot/223e6*100)+'%')};
drawRoster('all');
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawRoster(b.dataset.f)});

/* ---------- ballpark ---------- */
const CX=300,CY=380,pt=(r,a)=>[CX+r*Math.sin(a*Math.PI/180),CY-r*Math.cos(a*Math.PI/180)];
const sector=(r1,r2,a1,a2)=>{const[p1,p2,p3,p4]=[pt(r2,a1),pt(r2,a2),pt(r1,a2),pt(r1,a1)],lg=Math.abs(a2-a1)>180?1:0;return`M${p1}A${r2} ${r2} 0 ${lg} 1 ${p2}L${p3}A${r1} ${r1} 0 ${lg} 0 ${p4}Z`};
const tiers={Premium:'#f5b623',Average:'#7a3cc0',Budget:'#2f9a63',Special:'#d0183f'};
const S=[
 {n:'Home Plate Club',t:'Premium',d:'Padded seats right behind the plate, in-seat service and club lounge access.',g:[[30,86,140,220]]},
 {n:'Lower Bowl',t:'Average',d:'Down the lines from first and third. Close to the action, great for foul balls.',g:[[62,170,48,138],[62,170,222,312]]},
 {n:'Upper Deck',t:'Budget',d:'Panoramic views over the whole park and the city skyline.',g:[[180,240,48,118],[180,240,242,312]]},
 {n:'The French Quarter',t:'Special',d:'Left field plaza with iron-lace balcony tables, a brass band and the beignet stand. Priced at the Average tier.',g:[[282,344,-46,-10]]},
 {n:'Bayou Bleachers',t:'Budget',d:'Right field bench seating for the loudest fans in the park.',g:[[282,344,10,46]]},
];
let ps=`<path d="${sector(0,270,-45,45)}" fill="#0f6b3a"/><path d="${sector(0,140,-45,45)}" fill="#13804a"/>
<path d="M${pt(0,0)}L${pt(92,45)}L${pt(130,0)}L${pt(92,-45)}Z" fill="#b5804a"/><path d="M${pt(14,0)}L${pt(78,45)}L${pt(114,0)}L${pt(78,-45)}Z" fill="#13804a"/>
<circle cx="${pt(62,0)[0]}" cy="${pt(62,0)[1]}" r="9" fill="#b5804a"/>
<path class="dr2" pathLength="1" fill="none" stroke="#fbf3e4" stroke-width="2" d="M${pt(270,-45)}L${pt(0,0)}L${pt(270,45)}"/>
<path class="dr2" pathLength="1" fill="none" stroke="#f5b623" stroke-width="5" d="M${pt(272,-45)}A272 272 0 0 1 ${pt(272,45)}"/>
<path d="${sector(282,320,-8,8)}" fill="#26123d"/><text x="${CX}" y="${pt(300,0)[1]+5}" text-anchor="middle" fill="#c5b6d6" font-size="12" font-family="Public Sans">Jumbotron</text>
<rect x="${CX-5}" y="${CY-5}" width="10" height="10" fill="#fff" transform="rotate(45 ${CX} ${CY})"/>`;
S.forEach((s,i)=>{s.g.forEach(g=>{ps+=`<path class="sec" data-i="${i}" tabindex="0" role="button" aria-label="${s.n}, ${s.t} tier" fill="${tiers[s.t]}" d="${sector(...g)}"/>`})});
const lp=pt(318,-28);ps+=`<text x="${lp[0]}" y="${lp[1]}" text-anchor="middle" fill="#fff" font-size="15" font-weight="700" font-family="Public Sans" pointer-events="none">French Quarter</text>`;
$('#parkSvg').innerHTML=ps;
$('#legend').innerHTML=Object.entries(tiers).map(([k,c])=>`<span><i style="background:${c}"></i>${k==='Special'?'French Quarter':k}</span>`).join('');
const pick=i=>{const s=S[i];$$('.sec').forEach(e=>e.classList.toggle('on',+e.dataset.i===i));
  $('#pinfo').innerHTML=`<span class="chip">${s.t==='Special'?'Average tier':s.t+' tier'}</span><h3 style="margin:10px 0 8px">${s.n}</h3><p style="margin:0 0 14px">${s.d}</p><div style="display:flex;gap:28px"><div><div class="note">Season</div><b>$ TBA</b></div><div><div class="note">Single game</div><b>$ TBA</b></div></div>`};
$('#parkSvg').addEventListener('click',e=>{const t=e.target.closest('.sec');if(t)pick(+t.dataset.i)});
$('#parkSvg').addEventListener('keydown',e=>{const t=e.target.closest('.sec');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(+t.dataset.i)}});
pick(3);

/* ---------- iron lace + beignet ---------- */
let ip='M0 80';for(let x=0;x<1200;x+=60)ip+=` M${x} 80C${x+5} 30 ${x+30} 20 ${x+30} 45C${x+30} 62 ${x+12} 60 ${x+14} 48M${x+30} 45C${x+30} 20 ${x+55} 30 ${x+60} 80`;
$('#ironPath').setAttribute('d',ip+' M0 82H1200 M0 88H1200');
let sg='',seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let i=0;i<260;i++){const x=90+rnd()*230,y=62+rnd()*185;sg+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8+rnd()*2.6).toFixed(1)}" opacity="${(.55+rnd()*.45).toFixed(2)}"/>`}
$('#sugar').innerHTML=sg;
const L=$('#laces');const seams=['M148 64Q100 152 148 244','M252 64Q300 152 252 244'];
seams.forEach((d,si)=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('stroke-width','5');p.setAttribute('pathLength','1');p.setAttribute('class','dr2');L.appendChild(p);
  const len=p.getTotalLength(),dir=si?1:-1;
  for(let k=1;k<12;k++){const a=p.getPointAtLength(len*k/12),b=p.getPointAtLength(len*k/12+2),tx=b.x-a.x,ty=b.y-a.y,m=Math.hypot(tx,ty)||1,nx=-ty/m*dir,ny=tx/m*dir;
    const s=document.createElementNS(NS,'path');
    s.setAttribute('d',`M${a.x+nx*4} ${a.y+ny*4}L${a.x+nx*18-tx/m*7} ${a.y+ny*18-ty/m*7}M${a.x+nx*4} ${a.y+ny*4}L${a.x+nx*18+tx/m*7} ${a.y+ny*18+ty/m*7}`);
    s.setAttribute('stroke-width','5.5');s.setAttribute('pathLength','1');s.setAttribute('class','dr2');s.dataset.k=k/12;L.appendChild(s)}});

/* ---------- schedule ---------- */
const G=[{op:1}];for(let i=2;i<=12;i++)G.push({});
$('#track').innerHTML=G.map((g,i)=>{const home=i%3!==2;return`<article class="gm ${g.op?'op':home?'home':'away'}"><div class="no">${String(i+1).padStart(2,'0')}</div><div class="ha">${g.op?'Opening Day · Home':home?'Home':'Away'}</div><h3>${home?'vs.':'at'} Opponent TBA</h3><p>Date TBA · ${home?'The Quins’ park':'Away park TBA'}</p></article>`}).join('')+`<article class="gm poster"><div class="ph" style="height:100%"><div><b>Full schedule poster</b>Upload pending<br><br><a class="btn" href="#" data-pending>View poster</a></div></div></article>`;
const hs=$('#schedule'),track=$('#track');
const sizeHS=()=>{const native=RM||innerWidth<760;hs.classList.toggle('native',native);if(!native)hs.style.height=(track.scrollWidth-innerWidth+innerHeight+80)+'px'};
sizeHS();addEventListener('resize',sizeHS);

/* ---------- shop ---------- */
const shirt=(body,trim,txt,txtc,sleeve)=>`<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M70 22L40 30L10 62L30 92L50 80V184H150V80L170 92L190 62L160 30L130 22Q100 44 70 22Z" fill="${body}" stroke="${trim}" stroke-width="4"/>${sleeve?`<path d="M14 66L32 88M186 66L168 88" stroke="${trim}" stroke-width="8"/>`:''}<path d="M70 22Q100 44 130 22" fill="none" stroke="${trim}" stroke-width="6"/><text x="100" y="${sleeve?112:118}" text-anchor="middle" font-family="Graduate" font-size="${txt.length>5?20:30}" fill="${txtc}" stroke="${trim}" stroke-width="1.2">${txt}</text>${sleeve?'<path d="M100 40V184" stroke="'+trim+'" stroke-width="2" stroke-dasharray="1 9"/><circle cx="100" cy="140" r="3" fill="'+trim+'"/>':''}</svg>`;
const shop=[['Home jersey','Quins green with purple and gold trim, inspired by Quin’s own uniform.',shirt('#0f7a43','#f5b623','QUINS','#5b1f96',1)],['Fan T-shirt','Soft purple tee with the jester mark across the chest.',shirt('#5b1f96','#f5b623','NOLA','#f5b623',0)],['Employee T-shirt','Gold staff tee so fans can always find a helping hand.',shirt('#f5b623','#5b1f96','STAFF','#5b1f96',0)]];
$('#sgrid').innerHTML=shop.map((s,i)=>`<article class="sc rv d${i}"><div class="art">${s[2]}</div><div class="bd"><span class="chip">Concept · final design pending</span><h3 style="margin:10px 0 6px">${s[0]}</h3><p class="note" style="margin:0">${s[1]}</p></div></article>`).join('');

/* ---------- people ---------- */
const team=[['Grant','General Manager','Runs daily operations, the salary cap, ticket and sponsorship pricing.','var(--pur)'],['Caleb','Marketing Director','Leads graphic design and the marketing campaign.','var(--grn)'],['Addi','Public Relations Coordinator','Final approval on everything the public sees and hears.','#c08a00'],['Gabby','Media Specialist','Photos, music, video and keeping the tech running.','var(--jam)']];
$('#ogrid').innerHTML=team.map((t,i)=>`<article class="oc rv d${i}"><div class="av" style="--c:${t[3]}"><span>${t[0][0]}</span></div><h3>${t[0]}</h3><div class="role">${t[1]}</div><p>${t[2]}</p><p class="note" style="color:#7a6a8c">Phone and email TBA</p></article>`).join('');
$('#bcards').innerHTML=team.map(t=>`<div class="bc" style="--c:${t[3]}"><div><b>${t[0]}</b><br>${t[1]}</div><div>New Orleans Harlequins<br>Phone · email TBA</div></div>`).join('');
let q='';seed=3;for(let y=0;y<10;y++)for(let x=0;x<10;x++)if(rnd()>.5||(x<3&&y<3)||(x>6&&y<3)||(x<3&&y>6))q+=`<rect x="${x*8}" y="${y*8}" width="8" height="8"/>`;
$('#qr').innerHTML=`<g fill="#22103a">${q}</g>`;

/* ---------- project hub ---------- */
const hub=[['Step 1',[['Team basics','#story'],['Team website','#top'],['Team logo','#logos'],['Roster with salary','#roster'],['Stadium seating & pricing','#ballpark']]],
 ['Step 2',[['Schedule poster','#schedule'],['Clothing design','#shop'],['Business cards or ticket','#gameday'],['VIP or press pass','#gameday'],['Magazine ad or cover','#gameday']]],
 ['Step 3',[['Promotion & sponsorship deck','#gameday'],['Pre-game, music mix or Jumbotron','#gameday'],['French Quarter & beignets','#french-quarter'],['Front office','#front-office']]]];
$('#hub').innerHTML=hub.map(h=>`<div><h3>${h[0]}</h3><ul>${h[1].map(l=>`<li><a href="${l[1]}">${l[0]}</a><span class="chip">${l[0]==='Team basics'||l[0]==='Team website'||l[0]==='Front office'||l[0]==='French Quarter & beignets'?'Live':'Placeholder'}</span></li>`).join('')}</ul></div>`).join('');

/* ---------- reveals ---------- */
const rvIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rvIO.unobserve(e.target)}}),{threshold:.15});
$$('.rv').forEach(e=>{if(!e.closest('.hero')||seen||RM)rvIO.observe(e)});

/* ---------- scroll engine ---------- */
const par=$$('[data-speed]'),chaps=$$('.chap'),bars=$$('#prog b'),lays=[0,1,2,3].map(i=>$('#L'+i));
const story=$('#story'),bfig=$('#bfig'),park=$('#parkSvg'),iron=$('.iron');
const prog=el=>{const r=el.getBoundingClientRect();return clamp((innerHeight-r.top)/(innerHeight*.55+r.height*.5))};
let cur=-1,tick=false;
const frame=()=>{tick=false;const y=scrollY;
  if(!RM)par.forEach(e=>e.style.transform=`translateY(${y*+e.dataset.speed}px)${e.classList.contains('flt')?' rotate(45deg)':''}`);
  if(innerWidth>820){const r=story.getBoundingClientRect(),tot=story.offsetHeight-innerHeight,p=clamp(-r.top/tot),i=Math.min(3,Math.floor(p*4));
    bars.forEach((b,k)=>b.style.setProperty('--p',clamp(p*4-k)));
    if(i!==cur){cur=i;chaps.forEach((c,k)=>c.classList.toggle('on',k===i));lays.forEach((l,k)=>{l.classList.toggle('on',k===i);l.setAttribute('opacity',k===i?1:0)})}}
  const bp=RM?1:prog(bfig);$$('#laces .dr2').forEach(s=>{const k=+(s.dataset.k||0);s.style.strokeDashoffset=s.dataset.k?(bp>k*.8+.15?0:1):1-clamp(bp*1.2)});
  const pp=RM?1:prog(park);$$('#parkSvg .dr2').forEach(s=>s.style.strokeDashoffset=1-clamp(pp*1.3));
  $('#ironPath').style.strokeDashoffset=RM?0:1-clamp(prog(iron)*1.4);
  if(!hs.classList.contains('native')){const r=hs.getBoundingClientRect(),tot=hs.offsetHeight-innerHeight,p=clamp(-r.top/tot);track.style.transform=`translateX(${-p*(track.scrollWidth-innerWidth)}px)`;$('#sbar').style.width=p*100+'%'}
};
$$('#laces path[data-k]').forEach(s=>s.style.transition='stroke-dashoffset .35s');
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',frame);frame();
}
