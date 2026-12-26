'use strict';
// The New Year village: a night on the beach at Fort Kochi, 25 December to 6 January. It lies over the Christmas village in the same page.
// The switch on the landing page goes from one to the other; `eve`, set in index.html, says which one is open.
// Four games light the four figures of 2027. After them come the fireworks of Dubai and Sydney (fireworks.js, shows.js) and the gifts to take along.
const newYear=(()=>{
 const room=$('#eve'),nights=$('#nights'),pages=$$('.night'),stop=Object.fromEntries(pages.map((p,i)=>[p.id,i])),forth=$('#eveNext'),onward=$('#eveOnward'),tally=$('#tally27'),villages=$('#villages');
 const MIDNIGHT=new Date(2027,0,1),come=()=>new Date()>=MIDNIGHT;
 const games=['mela','wheel','promise','pappanji'],lit=new Set(storage.read('eveLit',[]).filter(g=>games.includes(g)));
 const later=[];let here=-1,wait=0;
 // Sounds of their own, silent like all others when sound effects are off. Midnight comes by the clock and not under a finger,
 // which phones allow only here: one touch anywhere opens this player for the whole visit.
 let ears=null,out=null;const takes={};
 const take=name=>takes[name]??=fetch('assets/newyear/'+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ears.decodeAudioData(b,ok,no))).catch(()=>{delete takes[name]});
 function wake(){
  if(!eve)return;
  try{
   if(!ears){
    ears=new (window.AudioContext||window.webkitAudioContext)();
    // An iPhone plays the song at full volume whatever we ask, so all that bangs and cheers has to stand up to it, and to itself, without breaking.
    const probe=new Audio();probe.volume=.5;out=ears.createGain();out.gain.value=probe.volume===1?1.7:1.1;const calm=ears.createDynamicsCompressor();calm.threshold.value=-14;calm.ratio.value=6;calm.attack.value=.004;out.connect(calm).connect(ears.destination)
   }
  }catch{return}
  // With the ring switch of an iPhone on silent, a song is heard; so are these.
  try{if($('#fx').checked&&navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(ears.state!=='running')ears.resume().catch(()=>{});for(const name of ['boom','cheer','salvo'])take(name);for(const bed of [crowd,bangs,fire])bed.tune()
 }
 for(const kind of ['pointerdown','pointerup','touchend','keydown'])addEventListener(kind,wake,{passive:true,capture:true});
 async function ring(name,volume=.5,rate=1,...part){
  if(!$('#fx').checked||!ears)return;
  const sample=await take(name);if(!sample||document.hidden)return;
  const player=ears.createBufferSource(),level=ears.createGain();player.buffer=sample;player.playbackRate.value=rate;level.gain.value=volume;player.connect(level).connect(out);player.start(0,...part)
 }
 // What goes on for as long as a page wants it: the crowd at Veli Ground, the fireworks over the town, the crackling of the fire.
 const bed=name=>{
  let want=0,now=null;
  async function tune(){
   const on=()=>want&&eve&&!document.hidden&&$('#fx').checked&&ears;
   if(!on()){if(now){const {player,level}=now;now=null;level.gain.setTargetAtTime(0,ears.currentTime,.25);player.stop(ears.currentTime+1.3)}return}
   if(!now){const sample=await take(name);if(!sample||now||!on())return;const player=ears.createBufferSource(),level=ears.createGain();player.buffer=sample;player.loop=true;level.gain.value=0;player.connect(level).connect(out);player.start(0,name==='salvo'?0:Math.random()*sample.duration);now={player,level}}
   now.level.gain.setTargetAtTime(want,ears.currentTime,.5)
  }
  $('#fx').addEventListener('change',tune);document.addEventListener('visibilitychange',tune);
  return {tune,murmur(volume){want=volume;tune()},hush(){want=0;tune()},heard:()=>now?want:0}
 };
 // The crowd counts with the clock. count.mp3 holds "ten" to "one" in slots of 1.3 seconds, then "Happy New Year!", which is number 0. A word that comes too late is not said.
 const crowd=Object.assign(bed('crowd'),{cheer(volume=.7){ring('cheer',volume)},words(){if(ears)take('count')},async call(n,volume=.95){const asked=performance.now();if(ears?.state!=='running'||!await take('count')||performance.now()-asked>400)return;ring('count',volume,1,(10-n)*1.3,n?1.3:2.6)}}),fire=bed('fire'),bangs=bed('salvo');
 // The fireworks over the town: `far` all the time a page is open, near for some seconds while the sky is full of them.
 let afar=0,near=0;
 function far(volume){afar=volume;if(!near)bangs.murmur(volume)}
 function blast(seconds,volume=.75){clearTimeout(near);near=setTimeout(()=>{near=0;bangs.murmur(afar)},seconds*1000);bangs.murmur(volume)}
 function silence(){clearTimeout(near);near=afar=0;bangs.hush();fire.hush()}
 const some=(a,b)=>a+(b-a)*Math.random(),dots=(seed=>()=>(seed=seed*16807%2147483647)/2147483647);
 const sharp=()=>Math.min(1.6,devicePixelRatio||1);
 // A canvas as large as its place on the page. Returns its pen, in CSS pixels.
 function fit(canvas,w=canvas.clientWidth,h=canvas.clientHeight,k=sharp()){canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);const g=canvas.getContext('2d');g.imageSmoothingQuality='high';g.setTransform(k,0,0,k,0,0);return g}
 function sprite(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').imageSmoothingQuality='high';draw(c.getContext('2d'));return c}
 const glowing=(colour,core='255,255,255')=>sprite(64,64,g=>{const l=g.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'rgba('+core+',1)');l.addColorStop(.14,'rgba('+colour+',.95)');l.addColorStop(.4,'rgba('+colour+',.28)');l.addColorStop(1,'rgba('+colour+',0)');g.fillStyle=l;g.fillRect(0,0,64,64)});

 // The pictures of the village, asked for again when one gets lost on the way.
 const photos={};
 const photo=name=>photos[name]??=new Promise((ok,no)=>{let left=3;const i=new Image(),ask=again=>i.src='assets/newyear/'+name+'.webp'+(again?'?'+again:'');i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>{if(--left)setTimeout(ask,700,left);else{delete photos[name];no(new Error(name))}};ask()});

 // ---- The sky over the beach: paper lanterns that drift up, and fireworks.
 const sky=(()=>{
  const canvas=$('#eveSky');let pen,w=0,h=0,running=0,last=0,shells=[],flying=[],until=0,next=0,stray=0,turn=0;
  const lantern=sprite(120,160,g=>{
   const halo=g.createRadialGradient(60,96,8,60,88,60);halo.addColorStop(0,'rgba(255,170,70,.62)');halo.addColorStop(.5,'rgba(255,130,40,.18)');halo.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=halo;g.fillRect(0,20,120,140);
   const body=new Path2D('M40 118C30 96 24 74 25 58C26 38 44 30 60 30S94 38 95 58C96 74 90 96 80 118Z'),paper=g.createLinearGradient(0,30,0,118);paper.addColorStop(0,'#b8451c');paper.addColorStop(.42,'#f07f2b');paper.addColorStop(.8,'#ffc661');paper.addColorStop(1,'#fff0b8');g.fillStyle=paper;g.fill(body);
   g.strokeStyle='#8f34163d';g.lineWidth=1.4;for(const x of [44,60,76]){g.beginPath();g.moveTo(60+(x-60)*.62,31);g.quadraticCurveTo(x+(x-60)*.55,66,x-(x-60)*.12,117);g.stroke()}
   const flame=g.createRadialGradient(60,112,0,60,106,22);flame.addColorStop(0,'#fffdf0');flame.addColorStop(1,'#ffe08a00');g.fillStyle=flame;g.fillRect(36,82,48,38);g.fillStyle='#5a2411';g.beginPath();g.ellipse(60,118,20,3.4,0,0,7);g.fill()
  });
  // The painted one until its picture is there.
  let dressed=false;const dressLantern=()=>{if(dressed)return;dressed=true;photo('lantern-sky').then(i=>{const g=lantern.getContext('2d'),l=g.createRadialGradient(60,84,6,60,80,60);g.clearRect(0,0,120,160);l.addColorStop(0,'rgba(255,160,64,.6)');l.addColorStop(.55,'rgba(255,130,40,.16)');l.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=l;g.fillRect(0,20,120,140);g.drawImage(i,25,34,70,79);if(reduced&&w)still()},()=>dressed=false)};
  const GOLD='255,207,106',WHITE='255,246,224',looks=[[GOLD,WHITE],['255,122,110',GOLD],['150,196,255',WHITE],[GOLD,GOLD,'willow'],['255,150,196',WHITE],['140,232,176',GOLD]];
  // They keep to the sides, clear of the words.
  const edge=n=>{if(w>h&&h<600)return .34+n*.64;const wide=w<700?.2:.38;return n<.5?.02+n*wide:.98-(1-n)*wide};
  function size(){
   dressLantern();w=canvas.clientWidth;h=canvas.clientHeight;if(!w)return;pen=fit(canvas,w,h,Math.min(1.5,devicePixelRatio||1));
   const rnd=dots(77),many=w<700?9:15;
   flying=[...flying.filter(l=>l.mine),...Array.from({length:many},(_,i)=>({n:i,x:edge(rnd()),y:.05+.62*((i+.5)/many),z:.16+rnd()**2*.42,s:.7+rnd()*.6,p:rnd()*6.3}))].sort((a,b)=>a.z-b.z);
   if(reduced)still()
  }
  function shell(x,y,big=1,at=performance.now()){
   const [a,b,kind]=looks[turn++%looks.length],n=kind?64:78;
   return {x,y,at,a,b,kind,r:Math.min(w*.36,h*.24)*big,from:Math.min(h*.72,y+h*.4),sparks:Array.from({length:n},(_,i)=>{const t=i/n*6.283+Math.random()*.12,r=Math.sqrt(some(.07,1));return {x:Math.cos(t)*r,y:Math.sin(t)*r,life:some(.75,1.1),p:Math.random()*6.3}})}
  }
  function burst(s,t){
   const RISE=.62;
   if(t<RISE){const u=t/RISE,y=s.from+(s.y-s.from)*(1-(1-u)**2),g=pen.createLinearGradient(0,y,0,y+26*(1-u)+6);g.addColorStop(0,'rgba('+WHITE+',.95)');g.addColorStop(1,'rgba('+GOLD+',0)');pen.strokeStyle=g;pen.lineWidth=2.2;pen.beginPath();pen.moveTo(s.x+Math.sin(u*9)*1.4,y);pen.lineTo(s.x,y+26*(1-u)+6);pen.stroke();return}
   if(!s.heard){s.heard=true;if(s.loud)ring('boom',s.loud,some(.85,1.15))}
   const e=t-RISE,long=s.kind?2.3:1.9,spread=t=>1-Math.exp(-t*2.8),fall=t=>s.r*(s.kind?.17:.1)*t*t;
   if(e<.45){const g=pen.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r*1.3);g.addColorStop(0,'rgba('+s.a+','+.34*(1-e/.45)+')');g.addColorStop(1,'rgba('+s.a+',0)');pen.fillStyle=g;pen.fillRect(s.x-s.r*1.3,s.y-s.r*1.3,s.r*2.6,s.r*2.6)}
   s.sparks.forEach((k,i)=>{
    const age=e/(long*k.life);if(age>=1)return;
    const back=Math.max(0,e-(s.kind?.27:.14)),fade=(1-age)**.9*(age>.55?.6+.4*Math.sin(e*30+k.p):1);
    pen.strokeStyle='rgba('+(e<.12?WHITE:i%2?s.b:s.a)+','+Math.max(0,fade).toFixed(3)+')';pen.lineWidth=(w<700?2:2.6)*(1-age*.45);
    pen.beginPath();pen.moveTo(s.x+k.x*s.r*spread(back),s.y+k.y*s.r*spread(back)+fall(back));pen.lineTo(s.x+k.x*s.r*spread(e)+.01,s.y+k.y*s.r*spread(e)+fall(e));pen.stroke()
   })
  }
  function paper(l,now){
   // The beach keeps its sky quiet: every other one stays away.
   if(here<1&&l.n%2)return;
   const size=(w<700?74:92)*l.z*1.6,y=l.y*h,seen=clamp((h*.7-y)/(h*.05))*clamp((y-h*.06)/(h*.1))*(here>0&&y<h*.3&&!l.mine?.45:1);if(seen<=0)return;
   pen.save();pen.globalAlpha=seen*(.55+.45*Math.min(1,l.z*2))*(l.mine?1:.94+.06*Math.sin(now/170+l.p));pen.translate(l.x*w+Math.sin(now/1000*l.s*.5+l.p)*w*.022,y);pen.rotate(Math.sin(now/1000*l.s*.7+l.p)*.07);pen.drawImage(lantern,-size/2,-size*.66,size,size*1.33);pen.restore()
  }
  function frame(now){
   running=0;if(!eve||document.hidden||!w)return;
   // Lanterns alone are slow enough for half the pictures. Behind the tower nothing of the sky is seen.
   if(!shells.length&&now>until&&now-last<30||here===stop.fireworks&&!shells.length){go();return}
   const dt=Math.min(60,now-last);last=now;pen.clearRect(0,0,w,h);
   for(const l of flying){if(l.mine){l.x+=(l.home-l.x)*Math.min(1,dt*.0004);l.y+=(l.to+Math.sin(now/2300+l.p)*.008-l.y)*Math.min(1,dt*.00055)}else l.y-=dt*(.0000085+.00003*l.z);if(l.y<-.12){l.y=.7;l.x=edge(Math.random())}paper(l,now)}
   if(now<until&&now>next){const s=shell(w*some(.12,.88),h*some(.1,.34),some(.8,1.15));s.loud=turn%2?.3:.16;shells.push(s);next=now+some(260,620)}
   // Between the shows one goes up now and then, at the side, on the pages that have no fireworks of their own.
   if(now>stray){if(stray&&now>until&&(here===stop.beach||here===stop.pappanji))light(w*edge(Math.random()),h*some(.1,.3),.26);stray=now+some(3800,7200)}
   if(shells.length){pen.lineCap='round';pen.globalCompositeOperation='lighter';shells=shells.filter(s=>now-s.at<3300);for(const s of shells)burst(s,Math.max(0,now-s.at)/1000);pen.globalCompositeOperation='source-over'}
   go()
  }
  const go=()=>{if(!running&&!reduced&&eve)running=requestAnimationFrame(frame)};
  // With less motion the sky holds still, and a firework simply appears.
  function still(){if(!pen)return;pen.clearRect(0,0,w,h);for(const l of flying)paper(l,0);pen.lineCap='round';pen.globalCompositeOperation='lighter';for(const s of shells)burst({...s,heard:true},1.15);pen.globalCompositeOperation='source-over'}
  function light(x=w*some(.2,.8),y=h*some(.12,.34),loud=.3){
   if(!w)size();shells.push(Object.assign(shell(x,Math.max(h*.07,y)),{loud}));if(shells.length>9)shells.shift();
   if(reduced){ring('boom',loud);if(shells.length>3)shells.shift();still()}else go()
  }
  function show(seconds){if(reduced){for(const x of [.26,.72])light(w*x,h*(x<.5?.24:.16),.16);return}until=performance.now()+seconds*1000;next=0;blast(seconds);go()}
  // A lantern of the visitor rises and stays up there, each in a place of its own. `up`: it is there already.
  function fly(x=.5,y=.55,up=false){
   const n=flying.filter(l=>l.mine).length,wide=w>h,q=(n*.618+.2)%1,to=(wide?.12:.2)+(n*.37%1)*(wide?.2:.13),X=wide?(q<.5?.06+q*.56:.66+(q-.5)*.56):.1+q*.8;
   up||=reduced;flying.push({x:up?X:x,y:up?to:y,to,home:X,z:.44+(n*.29%1)*.2,s:1,p:n*1.7,mine:true});flying.sort((a,b)=>a.z-b.z);if(up)still();else go()
  }
  return {size,go,light,show,fly,shells:()=>shells.length,mine:()=>flying.filter(l=>l.mine).length}
 })();

 // ---- The giant wheel, put together from pictures of its parts: the rim dark and lit, four cabins, and the stand in front.
 // One unit is a tenth of its radius. `turn` is in radians; `level` is how much of the rim is lit, from 0 to 1.
 const wheel=(()=>{
  const MANY=16,TAU=Math.PI*2;let art=null,unlit;
  const load=()=>Promise.all(['wheel-rim','wheel-lit','wheel-cabins','wheel-stand'].map(photo)).then(all=>{
   art=all;const c=all[2];unlit=sprite(c.naturalWidth,c.naturalHeight,g=>{g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(8,14,52,.74)';g.fillRect(0,0,c.naturalWidth,c.naturalHeight)})
  });
  const spark=glowing('255,196,110','255,248,226');
  function paint(g,x,y,u,turn,level,sway=0,now=0){
   if(!art)return;const [rim,bright,cabins,stand]=art,half=11*u;
   const ring=(scale,alpha)=>{
    g.save();g.translate(x,y);g.rotate(turn);g.scale(scale,scale);g.globalAlpha=alpha;g.drawImage(rim,-half,-half,half*2,half*2);
    if(level>0){if(level<1){g.beginPath();g.moveTo(0,0);g.arc(0,0,half*1.5,-TAU/4,-TAU/4+level*TAU);g.closePath();g.clip()}g.drawImage(bright,-half,-half,half*2,half*2)}
    g.restore()
   };
   ring(.955,.5);
   const w=cabins.naturalWidth/4,h=cabins.naturalHeight,cw=3.7*w/h*u,ch=3.7*u;
   for(let i=0;i<MANY;i++){
    const a=turn+i/MANY*TAU,on=level>=1||(i/MANY+.25)%1<level;
    g.save();g.translate(x+Math.cos(a)*10*u,y+Math.sin(a)*10*u);g.rotate(sway*(1+.25*Math.sin(i*2.4))+(level?.012*Math.sin(now/900+i*1.7):0));g.drawImage(on?cabins:unlit,(i%4)*w,0,w,h,-cw/2,-.4*u,cw,ch);g.restore()
   }
   ring(1,1);
   // A few bulbs of the rim run ahead of the others.
   if(level>=1&&now){g.save();g.globalCompositeOperation='lighter';const r=.62*u;for(let i=0;i<20;i++){const a=turn+((i*8+Math.floor(now/110)%8)/160)*TAU;g.drawImage(spark,x+Math.cos(a)*10*u-r,y+Math.sin(a)*10*u-r,r*2,r*2)}g.restore()}
   const sh=16.6*u,sw=sh*stand.naturalWidth/stand.naturalHeight;g.drawImage(stand,x-sw/2,y-2.2*u,sw,sh)
  }
  return {load,paint,ready:()=>!!art}
 })();

 // ---- The four figures of 2027, made of bulbs. The nought is the giant wheel.
 const label={mela:'Tree',wheel:'Wheel',promise:'Lanterns',pappanji:'Pappanji'},task={mela:'Light the tree',wheel:'Ride the giant wheel',promise:'Fly a lantern',pappanji:'Burn the Pappanji'};
 const tin=name=>'<i class="tin"><img src="assets/newyear/'+name+'.webp" alt="" loading="lazy"><img class="on" loading="lazy" src="assets/newyear/'+name+'-lit.webp" alt=""></i>';
 $('#figures').innerHTML=games.map(g=>'<button data-game="'+g+'">'+(g==='wheel'?'<canvas class="big27" aria-hidden="true"></canvas>':tin({mela:'two-ice',promise:'two-kasavu',pappanji:'seven-fire'}[g]))+'<span></span></button>').join('');
 $$('[data-game]').forEach(b=>b.onclick=()=>visit(b.dataset.game));
 // The wheel of the beach stands dark until its game is won, then it turns.
 const nought=(()=>{
  const canvas=$('.big27');let pen,w=0,h=0,running=0,last=0,turn=.1;
  function draw(now=0){if(!w||!wheel.ready())return;pen.clearRect(0,0,w,h);wheel.paint(pen,w/2,h*.434,h/25.4,turn,lit.has('wheel')?1:0,0,now)}
  function frame(now){running=0;if(!eve||here!==0||document.hidden)return;if(now-last>32){turn+=Math.min(60,now-last)*.00011;last=now;draw(now)}go()}
  function go(){if(reduced||!lit.has('wheel'))return draw(1);if(!running)running=requestAnimationFrame(frame)}
  return {size(){if(!canvas.clientWidth)return;w=canvas.clientWidth;h=canvas.clientHeight;pen=fit(canvas);wheel.load().then(go,()=>{})},go}
 })();
 function figures(){
  for(const b of $$('[data-game]')){const g=b.dataset.game,on=lit.has(g);b.classList.toggle('lit',on);$('span',b).textContent=label[g];b.setAttribute('aria-label',task[g]+(on?', done':''))}
  tally.innerHTML=[...'2027'].map((n,i)=>'<b'+(lit.has(games[i])?' class="lit"':'')+'>'+n+'</b>').join('')+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';tally.setAttribute('aria-label','2027, '+lit.size+' of 4 figures lit. Open the list of places');
  nought.go();signs()
 }
 // A finished game lights its figure and, after a moment to enjoy it, leads on to the next one still dark; with all four, back to the beach.
 function light(name,rest=name==='pappanji'?5200:3400){
  if(lit.has(name))return;
  lit.add(name);storage.write('eveLit',[...lit]);figures();if(name!=='wheel')sound();
  notice(lit.size===4?'All four are lit! A surprise is waiting for you.':lit.size+' of 4 figures of 2027 lit');onwards(rest)
 }
 const dark=()=>games.find(g=>!lit.has(g)&&stop[g]>here)||games.find(g=>!lit.has(g));
 // Where the page is about to lead on its own. Whoever plays on instead is left in peace.
 let bound=null;
 function stay(){clearTimeout(wait);wait=0;forth.classList.remove('soon');if(bound){bound=null;signs()}}
 nights.addEventListener('click',e=>{if(bound&&e.target.closest('.night button'))stay()});nights.addEventListener('focusin',e=>{if(bound&&e.target.matches('input,textarea,select'))stay()});
 function onwards(ms){
  stay();const from=here;bound=dark()||'beach';signs();forth.style.setProperty('--wait',ms+'ms');forth.classList.add('soon');
  wait=setTimeout(()=>{const to=bound;stay();if(here!==from||!eve||pop.open||!book.hidden||!settings.hidden||document.hidden)return;go(to)},ms)
 }
 function signs(){
  const start=here===stop.beach,next=dark();onward.hidden=!start;
  $('span',forth).textContent=start?(next?lit.size?'Light the next figure':'Light up 2027':'Open your surprise'):bound==='beach'||here===pages.length-1?'Back to the beach':pages[bound?stop[bound]:here+1]?.dataset.label||'';
  $('span',forth).classList.toggle('button',start);forth.classList.toggle('start',start);forth.classList.toggle('end',here===pages.length-1||bound&&stop[bound]<here)
 }

 // ---- From page to page.
 function go(to){const n=stop[to]??to;stay();if(pop.open)closePop();nights.scrollTo({top:pages[clamp(n,0,pages.length-1)].offsetTop,behavior:reduced?'instant':'smooth'})}
 // The large button on the beach leads to the games; the arrow at the right leads to the next page, there as everywhere.
 $('span',onward).textContent=pages[1].dataset.label;onward.setAttribute('aria-label',pages[1].dataset.label+', next page');onward.onclick=()=>go(1);
 forth.onclick=()=>go(bound||(here===pages.length-1?0:here===0?dark()||'greet':here+1));
 // 2027 in the bar opens the list of all places. The four games carry their figure, lit when they are done.
 tally.onclick=()=>{
  stay();dialog('<h2>Where to?</h2><div class="list27">'+pages.map((p,i)=>{const n=games.indexOf(p.id),done=lit.has(p.id);return '<button data-place="'+p.id+'"'+(i===here?' aria-current="page"':'')+'><span>'+p.dataset.label+'</span>'+(n<0?'':'<b'+(done?' class="lit"':'')+' aria-hidden="true">'+'2027'[n]+'</b>'+(done?'<i class="aloud">, done</i>':''))+'</button>'}).join('')+'</div>','places');
  $$('[data-place]').forEach(b=>b.onclick=()=>{const to=b.dataset.place;closePop();visit(to)});$('[data-place][aria-current]')?.focus({preventScroll:true})
 };
 const acts={}; // what a page does while it is on the screen
 function arrive(){
  const n=clamp(Math.round(nights.scrollTop/(nights.clientHeight||1)),0,pages.length-1);if(n===here)return;
  if(document.activeElement?.closest('.night')&&!pages[n].contains(document.activeElement))nights.focus({preventScroll:true});
  acts[pages[here]?.id]?.leave?.();silence();here=n;room.dataset.at=pages[n].id;tally.hidden=n===0;villages.hidden=!twoVillages()||n>0;signs();acts[pages[n].id]?.come?.()
 }
 // The song that plays goes on from page to page. Only whoever opens a page by its name, from the list or a figure of 2027, comes to the song that goes with it;
 // and where a song ends, the page goes on with its own. A song chosen in Settings stays.
 const tunes={beach:'recap',world:'city',mela:'fairy',wheel:'fairy',promise:'flower',pappanji:'kochin',fireworks:'sky',greet:'recap'},tune=(id=pages[Math.max(0,here)].id)=>yearSong==='pages'?tunes[id]||'recap':yearSong;
 function visit(id){go(id);const song=tune(id);if(song===musicName)return;if(musicStarted&&musicWanted)playMusic(song);else{musicName=song;radioUI()}}
 // Where a phone cannot turn a song down, its last moment comes once more from here and fades. With nothing to fade it with, the change is a cut.
 track.melt=async src=>{
  if(ears?.state!=='running')return;
  try{const b=await (await fetch(await track.file(src))).arrayBuffer(),sample=await new Promise((ok,no)=>ears.decodeAudioData(b,ok,no));
   return at=>{const player=ears.createBufferSource(),level=ears.createGain(),t=ears.currentTime;player.buffer=sample;level.gain.setValueAtTime(.9,t);level.gain.linearRampToValueAtTime(0,t+1.6);player.connect(level).connect(ears.destination);player.start(t,Math.min(at+.04,sample.duration));player.stop(t+1.7)}
  }catch{}
 };
 let asked=false;nights.onscroll=()=>{if(wait&&Math.abs(nights.scrollTop-pages[here].offsetTop)>24)stay();if(!asked){asked=true;requestAnimationFrame(()=>{asked=false;if(eve)arrive()})}};
 const measure=()=>{if(!eve)return;sky.size();nought.size();for(const a of Object.values(acts))a.size?.();nights.scrollTo({top:pages[Math.max(0,here)].offsetTop,behavior:'instant'})};
 let sizing=0;addEventListener('resize',()=>{clearTimeout(sizing);sizing=setTimeout(measure,120)});
 upright.addEventListener('change',()=>{if(eve){paint(beachPicture());if(room.style.getPropertyValue('--veli'))kit.ground()}});
 addEventListener('keydown',e=>{
  if(!eve||pop.open||!book.hidden||e.target.matches('input,textarea,select'))return;
  const n={ArrowDown:here+1,PageDown:here+1,ArrowUp:here-1,PageUp:here-1,Home:0,End:pages.length-1}[e.key];if(n===undefined)return;e.preventDefault();go(n)
 });
 document.addEventListener('visibilitychange',()=>{if(eve&&!document.hidden){sky.go();acts[pages[here]?.id]?.come?.()}});
 // A tap on the open sky or the sand sends up a firework.
 for(const id of ['beach','greet'])$('#'+id).addEventListener('click',e=>{if(!e.target.closest('button,a'))sky.light(e.clientX,Math.min(e.clientY,innerHeight*.5))});

 // ---- The switch between the two villages.
 function show(){
  for(const b of $$('button',villages))b.setAttribute('aria-pressed',String((b.dataset.village==='newyear')===eve));
  villages.hidden=!twoVillages()||(eve?here>0:at>0);songList(eve);dress();clock();post()
 }
 function open(){
  paint(beachPicture());here=-1;show();measure();arrive();figures();tick27();musicName=tune();if(musicStarted&&musicWanted&&!track.paused)playMusic();else radioUI();sky.go()
 }
 function enter(){stay();eve=true;if(!book.hidden)leaveBook();nights.scrollTop=0;open()}
 function leave(){
  acts[pages[here]?.id]?.leave?.();silence();stay();eve=false;show();showSky();shownSky=undefined;showSky();firstView.then(scenes);toChristmas?.();
  musicName=storage.read('chosenSong',WELCOME);if(!songs.some(([id])=>id===musicName))musicName=WELCOME;if(musicStarted&&musicWanted&&!track.paused)playMusic(musicName);else radioUI();progressText();dressMaker()
 }
 for(const b of $$('button',villages))b.onclick=()=>{
  const to=b.dataset.village;storage.write(villageKey(),to);if((to==='newyear')===eve)return;
  const change=to==='newyear'?enter:leave;if(document.startViewTransition&&!reduced)document.startViewTransition(change);else change()
 };
 document.addEventListener('arrived',()=>{if(!eve)villages.hidden=!twoVillages()||at>0});

 // ---- The countdown, to midnight where the visitor is. At twelve the crowd cheers and the sky is full.
 const cells=$$('#left b'),board=$('#board');let was=come(),fresh=new Date();
 // Sixty lamps hang on a string under the countdown. One more lights up with every second of the minute.
 new ResizeObserver(()=>lamps()).observe($('#left'));
 function lamps(){
  const w=board.clientWidth,h=board.clientHeight;if(!w)return;const r=w<330?1.7:2.3,m=r+3;
  board.setAttribute('viewBox','0 0 '+w+' '+h);
  board.innerHTML='<path d="M'+m+' '+m+'Q'+w/2+' '+(2*h-3*m)+' '+(w-m)+' '+m+'"/>'+Array.from({length:60},(_,i)=>{const u=i/59;return '<circle cx="'+(m+u*(w-2*m)).toFixed(1)+'" cy="'+(m+4*u*(1-u)*(h-2*m)).toFixed(1)+'" r="'+r+'"/>'}).join('');shine()
 }
 function shine(){const n=60-Math.max(0,Math.ceil((MIDNIGHT-new Date())/1000))%60;$$('circle',board).forEach((c,i)=>{c.classList.toggle('on',i<n);c.classList.toggle('new',i===n-1)})}
 function tick27(){
  const n=Math.max(0,Math.ceil((MIDNIGHT-new Date())/1000)),now=come();
  $('#left').hidden=now;$('#arrived2027').hidden=!now;
  if(!now){
   [Math.floor(n/86400),...[Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0'))].forEach((v,i)=>{if(cells[i].textContent!==String(v))cells[i].textContent=v});
   $('small',cells[0].parentNode).textContent=Math.floor(n/86400)===1?'day':'days';shine();
   if(eve&&here===0&&n<21){crowd.words();if(n<11)crowd.call(n)}
  }else if(!was&&eve){crowd.cheer(1);if(here===0)crowd.call(0);sky.show(24);if(here!==0)notice('Happy New Year 2027!')}
  was=now
 }
 setInterval(()=>{if(eve)tick27()},1000);
 $('#toWorld').onclick=()=>visit('world');
 
 acts.beach={come(){nought.go();far(.16);if(lit.size===4&&!storage.read('eveFinale',false)){storage.write('eveFinale',true);setTimeout(()=>sky.show(9),500)}else if(come())sky.show(6)}};

 // The last page of the Christmas village looks ahead: it counts the days of December, and once the New Year village is open it leads there.
 const spot=$('#newYear');let said;
 function post(){
  const now=new Date(),left=32-now.getDate(),open=twoVillages(),words=open?'See the New Year village':now.getMonth()!==11?'':'Wait for a New Year surprise · '+left+' days to go';
  if(words===said)return;said=words;spot.hidden=!words;spot.textContent=open?'':words;
  if(open){const b=document.createElement('button');b.className='button';b.textContent=words;b.onclick=()=>{storage.write(villageKey(),'newyear');intro.scrollTo({top:0,behavior:'instant'});scrollScene();enter()};spot.append(b)}
 }
 document.addEventListener('arrived',post);
 // Two pages lie on Veli Ground instead of the beach, under a sky of its own.
 const ground=()=>room.style.setProperty('--veli','url(assets/newyear/veli'+(upright.matches?'-tall':'')+'.webp)');
 const kit={dark,onwards,room,nights,lit,light,acts,stay,ring,crowd,fire,far,blast,bangs,ground,some,dots,sharp,fit,sprite,glowing,photo,wheel,sky,come,go,MIDNIGHT,here:()=>pages[here]?.id};
 const parts={};
 // The pages that follow are in newyeargames.js, which also starts it all.
 return {kit,parts,sky,go,back(){arrive();if(yearSong==='pages'&&!musicStarted){musicName=tune();radioUI()}},tune,leave,enter,light,visit:on=>on?enter():leave(),at:()=>pages[here]?.id,lit:()=>[...lit],start(){Object.assign(this,parts);show();if(eve)open()}}
})();
