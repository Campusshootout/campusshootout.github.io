/* Campus Arcade shared code: profile, player drawing, XP, sound, challenges, level map */
(function(){
const $=id=>document.getElementById(id);
const load=k=>{try{return JSON.parse(localStorage.getItem('cs-'+k))}catch{return null}},save=(k,v)=>{try{localStorage.setItem('cs-'+k,JSON.stringify(v))}catch{}};
const now=new Date(),day=now.getFullYear()+'-'+(now.getMonth()+1)+'-'+now.getDate();
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=str=>[...str].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,7);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const AV={body:[['m','Male'],['f','Female']],skin:['#f1c7a3','#d9a07a','#b97a52','#8d5534','#5e3622'],
  hair:[['short','Short'],['buzz','Buzz'],['curly','Curly'],['bun','Bun'],['pony','Ponytail'],['long','Long'],['bald','Bald']],
  hc:['#1c1420','#4a2418','#8a5a2b','#d9b25f','#b0462e','#3b6fd8'],
  acc:[['none','None'],['band','Headband'],['cap','Cap']],
  jersey:['#e8455a','#ffd23f','#2fd6a3','#3b6fd8','#fff6ea','#1c1420','#ff7f50','#8a4dd8'],
  shoes:['#fff6ea','#1c1420','#e8455a','#2fd6a3','#ffd23f']};
let av=Object.assign({res:'',body:'m',skin:'#b97a52',hair:'short',hc:'#1c1420',acc:'none',jersey:'#e8455a',shoes:'#fff6ea',name:'',num:'23'},load('avatar')||{});
let selfie=null;
const lum=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255};
const shade=(h,f)=>'#'+[16,8,0].map(b=>Math.round((parseInt(h.slice(1),16)>>b&255)*f).toString(16).padStart(2,'0')).join('');

function person(c,fx,fy,k,a,face,lift=0,crouch=0,hands){
  const X=u=>fx+u*k,Y=v=>fy-v*k,hip=.92-crouch+lift,sh=1.45-crouch+lift,hc=1.66-crouch+lift,hr=.115,front=face=='front',
    fm=a.body=='f',sw=fm?.205:.24,bg2=a.jersey=='#13306b',ink=bg2?'#f0b429':lum(a.jersey)>.6?'#2a1030':'#fff6ea',trim=bg2?'#f0b429':lum(a.jersey)>.6?shade(a.jersey,.55):'#fff6ea',dark=shade(a.jersey,.72);
  hands=hands||[[-.27,.85+lift],[.27,.85+lift]];
  c.lineCap='round';c.lineJoin='round';
  for(const s of[-1,1]){const kx=s*(.1+crouch*.6),ky=.5+lift-crouch*.4;
    c.strokeStyle=a.skin;c.lineWidth=.12*k;c.beginPath();c.moveTo(X(s*.11),Y(hip-.3));c.lineTo(X(kx),Y(ky));c.lineTo(X(s*.11),Y(.12+lift));c.stroke();
    c.strokeStyle='#fff6ea';c.beginPath();c.moveTo(X(s*.11),Y(.2+lift));c.lineTo(X(s*.11),Y(.12+lift));c.stroke();
    c.fillStyle=a.shoes;c.beginPath();c.ellipse(X(s*.12),Y(.06+lift),.085*k,.06*k,0,0,7);c.fill();
    c.fillStyle='#00000030';c.beginPath();c.ellipse(X(s*.12),Y(.03+lift),.085*k,.025*k,0,0,7);c.fill()}
  c.fillStyle=dark;c.beginPath();c.moveTo(X(-.22),Y(hip+.03));c.lineTo(X(.22),Y(hip+.03));c.lineTo(X(.25),Y(hip-.36));c.lineTo(X(.02),Y(hip-.36));c.lineTo(X(0),Y(hip-.28));c.lineTo(X(-.02),Y(hip-.36));c.lineTo(X(-.25),Y(hip-.36));c.closePath();c.fill();
  c.strokeStyle=trim;c.lineWidth=.025*k;c.beginPath();c.moveTo(X(-.235),Y(hip));c.lineTo(X(-.25),Y(hip-.34));c.moveTo(X(.235),Y(hip));c.lineTo(X(.25),Y(hip-.34));c.stroke();
  const neck=front?sh-.07:sh+.01;
  const mid=(hip+sh)/2;c.fillStyle=a.jersey;c.beginPath();c.moveTo(X(-.22),Y(hip+.05));fm?c.quadraticCurveTo(X(-.17),Y(mid),X(-sw),Y(sh-.12)):c.lineTo(X(-sw),Y(sh-.12));c.quadraticCurveTo(X(-sw),Y(sh+.02),X(-.14),Y(sh+.03));
  c.quadraticCurveTo(X(0),Y(neck),X(.14),Y(sh+.03));c.quadraticCurveTo(X(sw),Y(sh+.02),X(sw),Y(sh-.12));fm?c.quadraticCurveTo(X(.17),Y(mid),X(.22),Y(hip+.05)):c.lineTo(X(.22),Y(hip+.05));c.closePath();c.fill();
  c.fillStyle='#00000022';c.fillRect(X(sw-.12),Y(sh-.05),.1*k,(sh-hip-.1)*k);
  c.strokeStyle=trim;c.lineWidth=.03*k;c.beginPath();c.moveTo(X(-.15),Y(sh+.03));c.quadraticCurveTo(X(0),Y(neck),X(.15),Y(sh+.03));c.stroke();
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  if(!front&&a.name){c.font=`${.075*k}px "Lilita One",sans-serif`;c.fillText(a.name.toUpperCase(),X(0),Y(sh-.1))}
  if(a.num!==''){c.font=`${(front?.15:.2)*k}px "Lilita One",sans-serif`;c.fillText(a.num,X(0),Y(front?sh-.22:sh-.27))}
  c.textBaseline='alphabetic';
  c.fillStyle=shade(a.skin,.88);c.fillRect(X(-.045),Y(hc-.06),.09*k,.13*k);
  const puff=()=>{c.fillStyle=a.hc;c.beginPath();c.arc(X(0),Y(hc+.04),.155*k,0,7);for(let i=0;i<9;i++){const q=i/8*Math.PI,px=X(Math.cos(q)*.15),py=Y(hc+.04+Math.sin(q)*.15);c.moveTo(px+.045*k,py);c.arc(px,py,.045*k,0,7)}c.fill()};
  const ph=front&&selfie&&!a.npc;
  if(front&&!ph&&a.hair=='curly')puff();
  if(front&&!ph&&a.hair=='long'){c.fillStyle=a.hc;c.beginPath();c.roundRect(X(-.15),Y(hc+.13),.3*k,.32*k,.12*k);c.fill()}
  if(ph){const R=hr*1.35*k;c.save();c.beginPath();c.arc(X(0),Y(hc+.01),R,0,7);c.clip();c.drawImage(selfie,X(0)-R,Y(hc+.01)-R,2*R,2*R);c.restore();c.strokeStyle=a.jersey;c.lineWidth=.02*k;c.beginPath();c.arc(X(0),Y(hc+.01),R,0,7);c.stroke()}
  else{c.fillStyle=a.skin;for(const s of[-1,1]){c.beginPath();c.arc(X(s*.112),Y(hc-.005),.03*k,0,7);c.fill()}
  c.beginPath();c.arc(X(0),Y(hc),hr*k,0,7);c.fill()}
  const cap=(top,alpha=1)=>{c.save();c.beginPath();c.arc(X(0),Y(hc),hr*k+.5,0,7);c.clip();c.globalAlpha=alpha;c.fillStyle=a.hc;c.fillRect(X(-.2),Y(hc+.2),.4*k,(.2-top)*k);c.restore()};
  if(ph){}
  else if(front){
    c.fillStyle='#2a1030';for(const s of[-1,1]){c.beginPath();c.arc(X(s*.042),Y(hc+.005),.014*k,0,7);c.fill()}
    c.strokeStyle='#2a1030';c.lineWidth=.012*k;c.beginPath();c.arc(X(0),Y(hc-.03),.035*k,.25,Math.PI-.25);c.stroke();
    c.fillStyle='#ff7f5040';for(const s of[-1,1]){c.beginPath();c.arc(X(s*.07),Y(hc-.03),.02*k,0,7);c.fill()}
    if(a.hair=='short'||a.hair=='bun'||a.hair=='long'||a.hair=='pony')cap(.06);else if(a.hair=='buzz')cap(.075,.6);else if(a.hair=='curly')cap(.07);
  }else{
    if(a.hair=='pony'){cap(-.06);c.fillStyle=a.hc;c.beginPath();c.roundRect(X(-.045),Y(hc-.02),.09*k,.19*k,.045*k);c.fill();c.fillStyle=a.jersey;c.fillRect(X(-.045),Y(hc-.03),.09*k,.025*k)}
    else if(a.hair=='short'||a.hair=='bun')cap(-.06);else if(a.hair=='buzz')cap(-.05,.6);else if(a.hair=='curly')puff();
    else if(a.hair=='long'){c.fillStyle=a.hc;c.beginPath();c.roundRect(X(-.14),Y(hc+.125),.28*k,.33*k,.12*k);c.fill()}
  }
  if(!ph&&a.hair=='bun'){c.fillStyle=a.hc;c.beginPath();c.arc(X(0),Y(hc+.14),.05*k,0,7);c.fill()}
  if(!ph&&a.acc=='band'){c.save();c.beginPath();c.arc(X(0),Y(hc),hr*k+1,0,7);c.clip();c.fillStyle=lum(a.jersey)>.85?'#e8455a':a.jersey;c.fillRect(X(-.2),Y(hc+.075),.4*k,.04*k);c.restore()}
  if(a.acc=='shades'&&!ph){c.fillStyle='#1c1420';if(front){for(const s of[-1,1]){c.beginPath();c.roundRect(X(s*.042-.035),Y(hc+.03),.07*k,.045*k,.015*k);c.fill()}c.fillRect(X(-.01),Y(hc+.02),.02*k,.01*k)}else c.fillRect(X(-.12),Y(hc+.02),.24*k,.012*k)}
  if(a.acc=='chain'){c.strokeStyle='#f0b429';c.lineWidth=.022*k;c.beginPath();c.moveTo(X(-.09),Y(sh+.02));c.quadraticCurveTo(X(0),Y(front?sh-.2:sh-.03),X(.09),Y(sh+.02));c.stroke();if(front){c.fillStyle='#f0b429';c.beginPath();c.arc(X(0),Y(sh-.11),.03*k,0,7);c.fill()}}
  if(a.glasses&&front){c.strokeStyle='#2a1030';c.lineWidth=.012*k;for(const s of[-1,1]){c.beginPath();c.arc(X(s*.045),Y(hc+.005),.032*k,0,7);c.stroke()}c.beginPath();c.moveTo(X(-.013),Y(hc+.01));c.lineTo(X(.013),Y(hc+.01));c.stroke()}
  if(a.acc=='gradcap'){const b=hc+(ph?.15:.09);c.fillStyle='#1c1420';c.fillRect(X(-.09),Y(b+.05),.18*k,.06*k);c.beginPath();c.moveTo(X(-.2),Y(b+.07));c.lineTo(X(0),Y(b+.13));c.lineTo(X(.2),Y(b+.07));c.lineTo(X(0),Y(b+.01));c.closePath();c.fill();c.strokeStyle='#f0b429';c.lineWidth=.012*k;c.beginPath();c.moveTo(X(0),Y(b+.07));c.lineTo(X(.16),Y(b+.03));c.lineTo(X(.16),Y(b-.06));c.stroke()}
  if(a.acc=='crown'){const b=hc+(ph?.15:.09);c.fillStyle='#f0b429';c.beginPath();c.moveTo(X(-.1),Y(b));c.lineTo(X(-.11),Y(b+.1));c.lineTo(X(-.05),Y(b+.05));c.lineTo(X(0),Y(b+.12));c.lineTo(X(.05),Y(b+.05));c.lineTo(X(.11),Y(b+.1));c.lineTo(X(.1),Y(b));c.closePath();c.fill();c.fillStyle='#e8455a';c.beginPath();c.arc(X(0),Y(b+.035),.018*k,0,7);c.fill()}
  if(!ph&&a.acc=='cap'){c.save();c.beginPath();c.arc(X(0),Y(hc),hr*k+1,0,7);c.clip();c.fillStyle=a.jersey;c.fillRect(X(-.2),Y(hc+.2),.4*k,.17*k);c.restore();
    if(!front){c.fillStyle=dark;c.beginPath();c.ellipse(X(0),Y(hc+.03),.1*k,.035*k,0,0,Math.PI);c.fill()}}
  hands.forEach(([hx,hy],i)=>{const s=i?1:-1,sx=s*(sw-.01),sy=sh-.04,L=.29,dx=hx-sx,dy=hy-sy,d=Math.min(Math.hypot(dx,dy),2*L-.001),b=Math.atan2(dy,dx),
    o=Math.acos(d/(2*L)),e1=[sx+Math.cos(b+o)*L,sy+Math.sin(b+o)*L],e2=[sx+Math.cos(b-o)*L,sy+Math.sin(b-o)*L],el=(e1[0]*s>e2[0]*s)?e1:e2,tx=sx+Math.cos(b)*d,ty=sy+Math.sin(b)*d;
    c.strokeStyle=a.skin;c.lineWidth=.085*k;c.beginPath();c.moveTo(X(sx),Y(sy));c.lineTo(X(el[0]),Y(el[1]));c.lineTo(X(tx),Y(ty));c.stroke();
    c.fillStyle=a.skin;c.beginPath();c.arc(X(tx),Y(ty),.05*k,0,7);c.fill()});
}

if(av.photo){const i=new Image();i.onload=()=>{selfie=i};i.src=av.photo}
/* XP shared with Campus Shootout */
const need=n=>100+4*n*n,levelOf=x=>{let l=1;while(l<20&&x>=need(l)){x-=need(l);l++}return[l,x]};
let toastT;function toast(big,small){let t=$('cs-toast');if(!t){t=document.createElement('div');t.id='cs-toast';t.className='toast';document.body.appendChild(t)}
  t.innerHTML='';t.append(big);if(small){const s=document.createElement('small');s.textContent=small;t.append(s)}t.hidden=false;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>{t.style.opacity=0;setTimeout(()=>t.hidden=true,400)},2200)}
function gain(n){let xp=+(load('xp')||0);const was=levelOf(xp)[0];xp+=n;save('xp',xp);const L=levelOf(xp)[0];if(L>was){toast('Level '+L+'!','Arcade level up');tone(659,.15,'triangle',.12);tone(880,.15,'triangle',.12,880,.12);tone(1175,.3,'triangle',.12,1175,.24)}}
/* sound */
let ac,muted=!!load('mute');
const audio=()=>{if(!ac)try{ac=new(window.AudioContext||webkitAudioContext)()}catch{}ac?.resume?.()};
addEventListener('pointerdown',audio,{capture:true});
function tone(f,d,type='sine',v=.2,to=f,at=0){if(!ac||muted)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
function hiss(d,f,v){if(!ac||muted)return;const n=ac.sampleRate*d,b=ac.createBuffer(1,n,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),a=ac.createGain(),l=ac.createBiquadFilter();l.type='bandpass';l.frequency.value=f;a.gain.value=v;s.buffer=b;s.connect(l).connect(a).connect(ac.destination);s.start()}
const cheer=n=>[523,659,784,1047].slice(0,n).forEach((f,i)=>tone(f,.18,'triangle',.13,f,i*.07));
const boo=()=>{tone(220,.35,'sawtooth',.08,140)};
function setMute(m){muted=m;save('mute',m)}
/* share + challenge links */
const nat=n=>{try{const C=window.Capacitor;return C?.isNativePlatform?.()?(C.Plugins?.[n]||C.registerPlugin?.(n)):null}catch{return null}};
const SITE='https://campusshootout.github.io/';
async function share(text,noteEl,ok){const S=nat('Share');if(S){try{await S.share({title:'Campus Arcade',text,dialogTitle:'Send to a friend'});noteEl&&(noteEl.textContent='Sent!');return}catch(e){if(/cancel/i.test(String(e?.message||e)))return}}
  const C=nat('Clipboard');if(C){try{await C.write({string:text});noteEl&&(noteEl.textContent=ok);return}catch{}}
  try{await navigator.clipboard.writeText(text);noteEl&&(noteEl.textContent=ok)}catch{noteEl&&(noteEl.textContent=text)}}
function chalLink(page,d){const base=nat('Share')||location.protocol=='file:'||/claude/.test(location.host)?SITE:location.origin+location.pathname.replace(/[^/]*$/,'');return base+page+'#c='+new URLSearchParams(d).toString()}
function readChal(){const h=location.hash;if(!h.startsWith('#c='))return null;const q=new URLSearchParams(h.slice(3)),o={};for(const[k,v]of q)o[k]=String(v).slice(0,24);if(!Number.isFinite(+o.s))return null;o.n=(o.n||'Friend').trim()||'Friend';return o}
function clearChal(){try{history.replaceState(null,'',location.href.split('#')[0])}catch{location.hash=''}}
/* level map: levels = [{t:title,s:short label,d:description,info:html-safe pairs}] */
function levelMap(o){let sh=$('cs-lv');if(!sh){sh=document.createElement('div');sh.id='cs-lv';sh.className='sheet';sh.hidden=true;
  sh.innerHTML='<div><h2></h2><p class="sub"></p><p class="yr"></p><div class="map"></div><button class="back">Back</button></div><div class="lvcard" hidden><button class="x" aria-label="Close">×</button><div class="lvi"></div><button class="go">Play</button></div>';document.body.appendChild(sh)}
  const q=s=>sh.querySelector(s),card=q('.lvcard');q('h2').textContent=o.title;q('.sub').textContent=o.sub;
  const passed=+(load('lv-'+o.key)||0),L=o.levels;q('.yr').textContent=passed+' / '+L.length+' levels passed';
  const draw=()=>{const box=q('.map'),w=Math.min(sh.firstChild.clientWidth||400,460),gap=92;let y=60;const pos=[],heads=[];let grp='';
    L.forEach((lv,i)=>{if(lv.g!=grp){if(grp)y+=40;heads.push([lv.g,y]);y+=56;grp=lv.g}pos.push([w/2+Math.sin(i*.85)*w*.3,y]);y+=gap});
    box.style.height=y+'px';box.innerHTML='';const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',`0 0 ${w} ${y}`);svg.setAttribute('preserveAspectRatio','none');
    const p=document.createElementNS(ns,'path');p.setAttribute('d',pos.map((a,i)=>(i?'L':'M')+a[0].toFixed(1)+' '+a[1].toFixed(1)).join(' '));p.setAttribute('fill','none');p.setAttribute('stroke','#7a3560');p.setAttribute('stroke-width','10');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-dasharray','2 16');svg.append(p);box.append(svg);
    for(const[g,yy]of heads){const d=document.createElement('div');d.className='yb';d.style.top=yy+'px';d.textContent=g;box.append(d)}
    L.forEach((lv,i)=>{const b=document.createElement('button'),st=i<passed?'won':i==passed?'open':'lock';b.className='nd '+st+(i==L.length-1?' big':'');b.style.left=pos[i][0]+'px';b.style.top=pos[i][1]+'px';b.textContent=i<passed?'✓':i+1;b.dataset.i=i;b.setAttribute('aria-label','Level '+(i+1)+', '+lv.t);
      const l=document.createElement('div');l.className='ndl';l.style.left=pos[i][0]+'px';l.style.top=pos[i][1]+'px';l.textContent=lv.s;box.append(b,l)});
    box.querySelector(`.nd[data-i="${Math.min(passed,L.length-1)}"]`)?.scrollIntoView({block:'center'})};
  q('.map').onclick=e=>{const b=e.target.closest('.nd');if(!b)return;const i=+b.dataset.i,lv=L[i],open=i<=passed,info=q('.lvi');info.innerHTML='';
    const h=document.createElement('h3');h.textContent='Level '+(i+1)+': '+lv.t;const d=document.createElement('p');d.textContent=lv.d;info.append(h,d);
    for(const[k,v]of lv.info||[]){const p=document.createElement('p'),s=document.createElement('span');s.className='k';s.textContent=k+' ';p.append(s,v);info.append(p)}
    q('.go').textContent=i<passed?'Play again':open?'Play':'Locked: pass level '+i+' first';q('.go').disabled=!open;q('.go').onclick=()=>{card.hidden=true;sh.hidden=true;o.play(i)};card.hidden=false};
  q('.x').onclick=()=>card.hidden=true;q('.back').onclick=()=>{sh.hidden=true;card.hidden=true;o.close&&o.close()};
  sh.hidden=false;card.hidden=true;draw();onresize=()=>{if(!sh.hidden)draw()}}
function pass(key,i){const p=+(load('lv-'+key)||0);if(i>=p)save('lv-'+key,i+1)}

/* game shell: menus, level progress, daily, challenges, xp. cfg={key,page,title,blurb,unit,levels:[...],start(run)} */
function shell(cfg){
  const hudL=document.createElement('div');hudL.className='hud';hudL.innerHTML='<div><div class="num" id="sc">0</div><p id="sl"></p></div><div class="r"><button id="snd"></button><button id="mn">Menu</button></div>';
  const pn=document.createElement('div');pn.className='panel';pn.id='panel';pn.innerHTML='<div class="card"><h1 id="pt"></h1><p id="pm"></p><div class="btns" id="pb"></div><div class="chalbox" id="cb" hidden><input id="cn" maxlength="20" placeholder="Your name" autocomplete="nickname"><button id="cl">Copy link</button></div><p class="note" id="nt" role="status"></p></div>';
  document.body.append(hudL,pn);
  const run={mode:null,level:0,seed:0},chal=readChal(),L=cfg.levels;let playing=false,chalOn=!!chal;const chalOff=()=>{chalOn=false};
  const sndT=()=>{$('snd').textContent=muted?'Sound off':'Sound on'};sndT();$('snd').onclick=()=>{setMute(!muted);audio();sndT()};
  const btn=(label,fn,alt)=>{const b=document.createElement('button');b.textContent=label;if(alt)b.className='alt';b.onclick=()=>{audio();fn()};return b};
  const setBtns=(...bs)=>{$('pb').replaceChildren(...bs.filter(Boolean))};
  const passed=()=>+(load('lv-'+cfg.key)||0);
  function score(n,label){$('sc').textContent=n;if(label!=null)$('sl').textContent=label}
  function hudShow(on){hudL.style.display=on?'':'none';$('mn').hidden=!playing}
  function start(mode,level,seed){run.mode=mode;run.level=level;run.seed=seed>>>0;run.rand=rng(run.seed);playing=true;pn.hidden=true;$('cb').hidden=true;$('nt').textContent='';hudShow(true);
    cfg.start({mode,level,seed:run.seed,rand:run.rand,lv:L[level]||null,d:level!=null?level/(L.length-1):(mode=='daily'?.35:.35)})}
  const daySeed=()=>hash(cfg.key+day);
  function menu(){playing=false;cfg.stop&&cfg.stop();hudShow(true);pn.hidden=false;$('cb').hidden=true;$('nt').textContent='';
    if(chalOn&&chal){const lv=chal.m=='l'&&chal.l!==''?+chal.l:null;$('pt').textContent=`Beat ${chal.n}!`;$('pm').textContent=`${chal.n} scored ${chal.s} ${cfg.unit} on ${lv!=null?'level '+(lv+1):'this run'}${chal.r?` for ${chal.r}`:''}. You get exactly the same conditions.`;
      setBtns(btn('Play challenge',()=>start('chal',lv,+chal.d)),btn('Skip to menu',()=>{clearChal();chalOff();menu()},1));return}
    const p=Math.min(passed(),L.length-1),best=load('db-'+cfg.key);
    $('pt').textContent=cfg.title;$('pm').textContent=cfg.blurb+` ${passed()} / ${L.length} levels passed.`+(best?.day==day?` Today's best: ${best.s}.`:'');
    setBtns(btn(`Play level ${p+1}`,()=>start('level',p,hash(cfg.key+'L'+p))),btn('All levels',levels,1),btn('Daily challenge',()=>start('daily',null,daySeed()),1),btn('Arcade',()=>{location.href='index.html'},1))}
    function levels(){pn.hidden=true;hudShow(false);levelMap({key:cfg.key,title:cfg.title,sub:'Pass a level to unlock the next. Tap any level to see what it is.',levels:L,play:i=>start('level',i,hash(cfg.key+'L'+i)),close:()=>{pn.hidden=false;hudShow(true)}})}
  function end(r){playing=false;hudShow(true);pn.hidden=false;const sc=Math.round(r.score);gain(Math.min(80,Math.round(sc/(cfg.xpDiv||10)))+(r.pass?10:0));
    let next=null;
    if(run.mode=='level'){const i=run.level,first=r.pass&&i>=passed();if(r.pass){pass(cfg.key,i);if(first)gain(20+Math.round(i/2))}
      $('pt').textContent=r.pass?`Level ${i+1} passed!`:`Level ${i+1} failed`;$('pm').textContent=r.detail||'';
      next=r.pass&&i+1<L.length?btn(`Next: level ${i+2}`,()=>start('level',i+1,hash(cfg.key+'L'+(i+1)))):btn('Try again',()=>start('level',i,hash(cfg.key+'L'+i)))}
    else if(run.mode=='daily'){const b=load('db-'+cfg.key);if(!(b?.day==day&&b.s>=sc))save('db-'+cfg.key,{day,s:sc});$('pt').textContent=`${sc} ${cfg.unit}`;$('pm').textContent=(r.detail||'')+` Today's best: ${Math.max(sc,b?.day==day?b.s:0)}. New daily tomorrow.`;next=btn('Play again',()=>start('daily',null,daySeed()))}
    else{const them=+chal.s;$('pt').textContent=`You ${sc} – ${chal.n} ${them}`;$('pm').textContent=(sc>them?`You beat ${chal.n}! `:sc==them?`Dead tie! `:`${chal.n} takes it. `)+(r.detail||'');next=btn('Try again',()=>start('chal',run.level,run.seed))}
    const cb=btn('Challenge a friend',()=>{$('cb').hidden=false;$('cn').value=load('name')||av.name||'';$('cl').textContent=nat('Share')?'Send link':'Copy link'},1);
    const sh=btn(nat('Share')?'Share score':'Copy score',()=>share(`${cfg.title}: ${sc} ${cfg.unit}${run.mode=='level'?` on level ${run.level+1}`:run.mode=='daily'?' on today\u2019s daily':''}${av.res&&av.res!='Commuter'?' for '+av.res:''}\n${SITE}${cfg.page}`,$('nt'),'Copied. Paste it in the group chat.'),1);
    $('cl').onclick=()=>{const n=($('cn').value.trim().slice(0,20))||'Friend';save('name',n);const url=chalLink(cfg.page,{n,s:String(sc),m:run.mode=='level'?'l':'d',l:String(run.level??''),d:String(run.seed),...(av.res&&av.res!='Commuter'?{r:av.res}:{})});
      share(nat('Share')?`${n} challenged you on ${cfg.title}. Beat ${sc} ${cfg.unit}: ${url}`:url,$('nt'),'Challenge link copied! Send it to a friend.')};
    setBtns(next,cb,sh,btn('Menu',()=>{if(run.mode=='chal'){clearChal();chalOff()}menu()},1));
    if(r.pass||sc>0)cheer(r.pass?4:2);else boo()}
  $('mn').onclick=()=>{if(confirmLeave())menu()};const confirmLeave=()=>true;
  addEventListener('hashchange',()=>location.reload());
  setTimeout(menu,0);
  return{score,end,menu,get run(){return run},get playing(){return playing}};
}

const stars=d=>'★'.repeat(1+Math.round(d*4))+'☆'.repeat(4-Math.round(d*4));
window.CS={shell,$,load,save,day,rng,hash,calm,av,AV,get selfie(){return selfie},person,lum,shade,need,levelOf,gain,toast,audio,tone,hiss,cheer,boo,get muted(){return muted},setMute,nat,share,chalLink,readChal,clearChal,levelMap,pass,stars,SITE};
})();
