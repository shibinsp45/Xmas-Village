'use strict';
// Plum cake and wine on the bakery table, a part of the Bakery's task (bake in trail.js). A tap opens a close-up, where the glasses can be drunk and the slice eaten, and both come back for more.
const treats=(()=>{
 const W=1181,H=950;
 // Each glass, back and front: the middle of the wine's surface, half its width and depth, the foot of the bowl, and half the bowl's width on the way down.
 const GLASSES=[
  {x:890,y:331,rx:82,ry:18,low:467,wall:[[331,88],[385,88],[412,80],[434,64],[452,44],[467,20]]},
  {x:1041,y:378,rx:82,ry:20,low:519,wall:[[378,91],[420,91],[448,86],[470,74],[490,57],[506,36],[519,18]]}
 ];
 // Four mouthfuls, from the tip of the slice to the icing: circles taken out of it.
 const BITES=[[[470,775,64],[528,835,52],[505,712,50]],[[582,700,64],[592,792,66],[606,862,48]],[[690,652,66],[702,752,68],[716,842,56]],[[790,640,90],[790,740,95],[780,840,80]]];
 let art,full=[1,1],bites=0,crumbs=[],pouring=[0,0],drawing=0,audio;

 const picture=name=>new Promise((done,failed)=>{const i=new Image();i.onload=()=>done(i);i.onerror=failed;i.src='assets/'+name+'.webp'+(picture.again?'?'+picture.again:'')});
 const fetchArt=()=>art??=Promise.all(['treat','treat-wine','treat-slice'].map(picture)).then(([board,wine,slice])=>({board,wine,slice})).catch(e=>{art=undefined;picture.again=(picture.again||0)+1;throw e});

 /* Sounds, made here: a gulp, a crunch and wine being poured. */
 function hear(kind,wait=0){
  if(!$('#fx').checked)return;
  try{
   audio??=new AudioContext();audio.resume();const t=audio.currentTime+wait,level=audio.createGain(),[from,to,time,loud]={gulp:[170,330,.13,.3],pour:[320,760,.8,.09],crunch:[0,0,.1,.32]}[kind];
   level.gain.setValueAtTime(.0001,t);level.gain.exponentialRampToValueAtTime(loud,t+.02);level.gain.exponentialRampToValueAtTime(.0001,t+time);level.connect(audio.destination);
   if(kind==='crunch'){const n=audio.sampleRate*time|0,grit=audio.createBuffer(1,n,audio.sampleRate),d=grit.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(Math.random()>.55);const s=audio.createBufferSource(),f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=2100;s.buffer=grit;s.connect(f).connect(level);s.start(t)}
   else{const s=audio.createOscillator();s.frequency.setValueAtTime(from,t);s.frequency.exponentialRampToValueAtTime(to,t+time);s.connect(level);s.start(t);s.stop(t+time+.05)}
  }catch{}
 }

 const plate=()=>$('#plate'),say=words=>{const n=$('#treatNote');if(n)n.textContent=words};
 // The first time both have been tasted, the way on takes the place of the cake's button.
 let hungry=false;
 function had(part){
  bake(part);if(!hungry||stillToEnjoy().length)return;
  const on=$('#enough'),keyboard=document.activeElement===$('#eat');hungry=false;on.textContent=baked.has('star')?'Take my gift':'Ice the star';on.hidden=false;$('#eat').hidden=true;if(keyboard)on.focus()
 }
 function label(){
  const c=plate();if(!c)return;c.dataset.wine=full.map(v=>v>.5?1:0).join();c.dataset.bites=bites;
  $('#drink').textContent=full.some(v=>v>.5)?'Drink the wine':'Pour more wine';$('#eat').textContent=bites<BITES.length?'Eat the cake':'Cut another slice'
 }

 function draw(c,{board,wine,slice}){
  const g=c.getContext('2d');g.clearRect(0,0,W,H);g.drawImage(board,0,0,W,H);
  if(bites<BITES.length){
   const s=draw.slice??=document.createElement('canvas');s.width=392;s.height=264;const q=s.getContext('2d');q.drawImage(slice,0,0);q.globalCompositeOperation='destination-out';
   for(const bite of BITES.slice(0,bites))for(const [x,y,r] of bite){q.beginPath();for(let i=0;i<=26;i++){const a=i/26*6.2832,d=r*(1+.045*Math.sin(a*7+x));q.lineTo(x-448+Math.cos(a)*d,y-610+Math.sin(a)*d)}q.fill()}
   g.drawImage(s,448,610)
  }
  GLASSES.forEach((o,i)=>{
   const v=full[i];if(v<=.01)return;
   const y=o.y+(1-v)*(o.low-o.y),k=o.wall.findIndex(p=>p[0]>=y),[y1,w1]=o.wall[Math.max(0,k)],[y0,w0]=o.wall[Math.max(0,k-1)],half=y1===y0?w1:w0+(w1-w0)*(y-y0)/(y1-y0),rx=v===1?half:half*.95,ry=o.ry*half/o.wall[0][1];
   g.save();g.beginPath();if(i)g.rect(940,300,220,230);else{g.rect(780,300,168,180);g.rect(948,300,34,62)}g.clip();
   if(v>.995)g.drawImage(wine,796,308);
   else{
    g.save();g.beginPath();g.moveTo(o.x-half-6,y);g.ellipse(o.x,y,half+4,ry,0,Math.PI,0,true);g.lineTo(o.x+half+6,o.low+12);g.lineTo(o.x-half-6,o.low+12);g.clip();g.drawImage(wine,796,308);g.restore();
    g.beginPath();g.ellipse(o.x,y,rx,ry,0,0,6.2832);g.clip();g.drawImage(wine,o.x-o.rx-796,o.y-o.ry-308,o.rx*2,o.ry*2,o.x-rx,y-ry,rx*2,ry*2)
   }
   g.restore()
  });
  for(const b of crumbs){g.fillStyle=b.c;g.globalAlpha=Math.max(0,Math.min(1,b.life*3));g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill()}g.globalAlpha=1
 }
 // Draws for as long as something moves.
 function run(pictures){
  if(drawing)return;let last=performance.now();
  drawing=requestAnimationFrame(function step(now){
   const c=plate(),dt=Math.min(.05,(now-last)/1000);last=now;if(!c){drawing=0;return}
   let moving=false;
   pouring.forEach((p,i)=>{if(!p)return;p.t=reduced?1:Math.min(1,p.t+dt/p.time);const n=p.t*p.gulps,k=Math.floor(n),f=n-k,part=(k+(p.t<1?f*f*(3-2*f):0))/p.gulps;full[i]=p.from+(p.to-p.from)*part;if(p.t>=1){full[i]=p.to;pouring[i]=0;label();p.done?.()}else moving=true});
   crumbs=crumbs.filter(b=>{b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;return b.life>0});
   draw(c,pictures);drawing=moving||crumbs.length?requestAnimationFrame(step):0
  })
 }

 const drinking=(i,to,done)=>{pouring[i]={from:full[i],to,t:0,time:to?.9:1.35,gulps:to?1:3,done}};
 async function serve(job){
  let pictures;try{pictures=await fetchArt()}catch{say('The plate did not arrive. Tap to try again.');return}
  const c=plate();if(!c)return;if(!c.dataset.ready){draw(c,pictures);c.dataset.ready=1;label();if(!$('#treatNote').dataset.used)say(HINT)}
  if(job){$('#treatNote').dataset.used=1;job();run(pictures)}
 }
 const HINT='Tap a glass to drink. Tap the slice to eat.';
 // One glass at a time, the front one first unless another is asked for. Empty glasses are filled together.
 function drink(which){
  if(pouring.some(Boolean))return;
  if(full.every(v=>v<.5)){hear('pour');full.forEach((_,i)=>drinking(i,1));say('Say when.');return}
  const i=full[which]>.5?which:full[1]>.5?1:0;for(const wait of [.1,.55,1])hear('gulp',wait);
  drinking(i,0,()=>{had('wine');say(full.every(v=>v<.5)&&bites===BITES.length?'All gone. There is always more.':'Cheers! Merry Christmas.')})
 }
 function eat(){
  if(bites===BITES.length){bites=0;crumbs=[];say('Another slice, on the house.');label();return}
  const bite=BITES[bites++];hear('crunch');hear('crunch',.09);hear('crunch',.2);
  if(!reduced)for(let i=0;i<26;i++){const [x,y,r]=bite[i%3],a=Math.random()*6.283;crumbs.push({x:x+Math.cos(a)*r*.7,y:y+Math.sin(a)*r*.6,vx:(Math.random()-.5)*260,vy:-Math.random()*260,r:2+Math.random()*5,life:.35+Math.random()*.4,c:['#6b2a12','#8d3b17','#3a1a10','#e9d9bd','#c4182a'][i%5]})}
  say(bites<BITES.length?['Raisins, cashews and cherries.','One more bite?','Save the icing for last.'][bites-1]:full.every(v=>v<.5)?'All gone. There is always more.':'Not a crumb left.');label();if(bites===BITES.length)had('cake')
 }
 // Where on the picture a finger came down.
 function touched(e,box){
  const r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  if(!e.detail||x<0||x>W||y<0||y>H)return;
  if(x>795&&y<760)return ()=>drink(x>950?1:0);
  if(x<300&&y<710)return ()=>drink(1);
  if(y>240)return eat
 }
 function open(first){
  const due=stillToEnjoy().length>0;stay();hungry=due;full=[1,1];bites=0;crumbs=[];pouring=[0,0];sound(1.5);
  dialog('<h2>On the house</h2><canvas id="plate" width="'+W+'" height="'+H+'" aria-hidden="true"></canvas><p id="treatNote" aria-live="polite">'+HINT+'</p><div class="actions"><button class="button" id="drink">Drink the wine</button><button class="button" id="eat">Eat the cake</button><button class="button" id="enough" hidden></button></div>','treat');
  const c=plate(),small=$('img',feast);if(small.naturalWidth)c.getContext('2d').drawImage(small,0,0,W,H);
  c.onclick=e=>{const job=touched(e,c);if(job)serve(job)};$('#drink').onclick=()=>serve(()=>drink(1));$('#eat').onclick=()=>serve(eat);
  $('#enough').onclick=closePop;
  // Back at the table the gift is given, once everything is done. After the first cake and wine the star is what is left.
  backTo=()=>{(due&&!stillToEnjoy().length&&!baked.has('star')?ice:feast).focus({preventScroll:true});bake()};
  // The bite or the sip that was asked for on the table follows once the close-up can be seen.
  serve().then(()=>{if(first&&plate()===c)setTimeout(()=>{if(plate()===c)serve(first)},reduced?0:420)})
 }
 feast.onclick=e=>open(touched(e,$('img',feast)));
 // From the carol straight to the table: the close-up opens as soon as the visitor is there.
 function come(){
  travel('bakery');let tries=80;
  const wait=setInterval(()=>{
   const there=at===stops.bakery&&Math.abs(intro.scrollTop-chapters[at].offsetTop)<3;
   if(there||!--tries)clearInterval(wait);
   if(there&&!pop.open)open()
  },60)
 }
 return {come}
})();
