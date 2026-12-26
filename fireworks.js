'use strict';
// New Year fireworks at two places (shows.js), a page of the New Year village (newyear.js). Ten seconds are counted down, the last three of them by the lamps on the beat; then the show keeps to the beats of
// skyshow.mp3 (music/skycut.py): 125 a minute, eight before the first burst, and a last chord with 2027 in lights. Every tap on the sky adds a firework.
newYear.fireworks=(()=>{
 const {acts,ring,crowd,some,dots,fit,sprite,glowing,photo}=newYear.kit;
 const page=$('#fireworks'),canvas=$('#theatre'),title=$('h2',page),note=$('#showNote'),button=$('#ignite'),where=$('#where'),board=$('#count27'),figure=$('b',board),until=$('span',board);
 const BEAT=60/125,DROP=8,END=56,LONG=END*BEAT+4.6,TAU=Math.PI*2;
 const GOLD=[255,206,112],WHITE=[255,244,222],RED=[255,96,88],BLUE=[110,176,255],PINK=[255,130,190],GREEN=[120,236,170],VIOLET=[190,140,255];
 // What a show needs to know: the size of the page in dots, where its buildings stand (x), the height of the water (line), the size of one unit
 // of its model (u), the height of the sky above it (high), and the part of the sky for the great bursts (left, right, top).
 const T={w:0,h:0,x:0,line:0,u:1,high:0,left:0,right:0,top:0,wide:false,low:false,began:0,state:'ready',n:0,q:0,BEAT,DROP,END,GOLD,WHITE,RED,BLUE,PINK,GREEN,VIOLET};
 const places=newYear.shows.map(make=>make(T));let place=places[0];
 let pen,scene,sg,fire,fg,bloom,bg,back,k=1,shells=[],puffs=[],running=0,mine=0,glow=0,wanted=0,midnight=0,joy=false,ticking=0,booms=[],lastBoom=0,ease=1,slow=0,before=0,asked=0;
 const sparkle={},tone=c=>c.join();T.tone=tone;
 const lamp=c=>sparkle[c]??=glowing(tone(c),tone(c.map(v=>Math.round((v+255*2)/3))));
 const smoke=sprite(160,160,g=>{const rnd=dots(11);for(let i=0;i<34;i++){const a=rnd()*TAU,r=rnd()**.7*46,s=14+rnd()*26,X=80+Math.cos(a)*r,Y=80+Math.sin(a)*r,l=g.createRadialGradient(X,Y,0,X,Y,s);l.addColorStop(0,'rgba(196,204,232,.16)');l.addColorStop(1,'rgba(196,204,232,0)');g.fillStyle=l;g.fillRect(0,0,160,160)}});T.smoke=smoke;

 // ---- A firework: where and when it opens, and the way of every spark. Its colours change halfway.
 // jet: a few sparks to one side, `turn` from the vertical. fan: comets with long tails, from the ground.
 function shell(at,X,Y,kind,a,b,{big=1,turn=0,spread=.62,rnd=Math.random}={}){
  const {high,line,w}=T,R=high*big,s={at,x:X,y:Y,kind,a,b,rise:/jet|fan|crown/.test(kind)?0:.72,from:line-high*.02,sx:(rnd()-.5)*high*.05};
  const ways=[],add=(vx,vy,l)=>ways.push(vx,vy,l);
  if(kind==='jet'){Object.assign(s,{d:1.5,g:high*.3*big,life:1.25,trail:[.05,.12,.22]});for(let i=0;i<9;i++){const t=turn+(i/8-.5)*spread+(rnd()-.5)*.08,v=R*(.36+rnd()*.17);add(Math.sin(t)*v,-Math.cos(t)*v,.75+rnd()*.35)}}
  else if(kind==='fan'){const n=w<700?17:23;Object.assign(s,{d:1.15,g:high*.16*big,life:2.1,trail:[.06,.15,.28,.46,.72]});for(let i=0;i<n;i++){const q=i/(n-1)-.5,t=turn+q*spread*2+(rnd()-.5)*.05,v=R*(.74-.3*Math.abs(q)+rnd()*.07);add(Math.sin(t)*v,-Math.cos(t)*v,.86+rnd()*.2)}}
  else if(kind==='willow'||kind==='crown'){const n=kind==='crown'?120:76,r=R*(kind==='crown'?.36:.2);Object.assign(s,{d:1.25,g:high*.085,life:kind==='crown'?4.4:3.3,trail:[.07,.17,.32,.55,.85]});for(let i=0;i<n;i++){const z=rnd()*2-1,t=rnd()*TAU,q=Math.sqrt(1-z*z)*(.72+rnd()*.32);add(Math.cos(t)*q*r*s.d,z*r*.92*s.d*(z<0?1:.6),.7+rnd()*.4)}}
  else if(kind==='ring'){const r=R*.18,t0=(rnd()-.5)*1.1,co=Math.cos(t0),si=Math.sin(t0);Object.assign(s,{d:1.9,g:high*.06,life:1.9,trail:[.05,.12]});for(let i=0;i<44;i++){const t=i/44*TAU,q=Math.cos(t),p=Math.sin(t)*.34;add((q*co-p*si)*r*s.d,(q*si+p*co)*r*s.d,1)}for(let i=0;i<30;i++){const t=rnd()*TAU,q=rnd()*.42;add(Math.cos(t)*q*r*s.d,Math.sin(t)*q*r*s.d,.8+rnd()*.3)}}
  else{const n=w<700?86:112,r=R*.175;Object.assign(s,{d:2,g:high*.062,life:2.1,trail:[.05,.12,.21]});for(let i=0;i<n;i++){const z=1-2*(i+.5)/n,t=i*2.39996+rnd()*.2,q=Math.sqrt(1-z*z),v=.93+rnd()*.12;add(Math.cos(t)*q*v*r*s.d,z*v*r*s.d,.78+rnd()*.34)}}
  s.ways=Float32Array.from(ways);s.r=R*(kind==='crown'?.4:.2);return s
 }
 T.shell=shell;
 const ends=s=>s.at+s.life*1.12,LIFE=[.8,.94,1.08];
 function open(g,s,now){
  const t=now-s.at;
  if(t<0){
   // On its way up, with a tail of sparks.
   if(!s.rise||t<-s.rise)return;const q=1+t/s.rise,p=v=>[s.x-s.sx*(1-v),s.from+(s.y-s.from)*(1-(1-v)**2)],a=p(q),b=p(Math.max(0,q-.16)),l=g.createLinearGradient(...a,...b);l.addColorStop(0,'rgba(255,236,190,'+(.9*(1-q*.55))+')');l.addColorStop(1,'rgba(255,170,80,0)');g.strokeStyle=l;g.lineWidth=2.2;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();return
  }
  const far=v=>(1-Math.exp(-s.d*v))/s.d,fall=v=>s.g/s.d*(v-far(v)),times=[0,...s.trail].map(v=>Math.max(0,t-v)),E=times.map(far),G=times.map(fall),thick=(T.w<700?1.7:2.3)*(s.kind==='crown'?1.15:s.kind==='fan'?1.35:1);
  if(t<.5){const r=s.r*(1.1+t)*(s.kind==='jet'?.22:s.kind==='fan'?.6:1.15);g.globalAlpha=(1-t/.5)**2*(s.kind==='jet'?.16:.4);g.drawImage(lamp(s.a),s.x-r,s.y-r,r*2,r*2);g.globalAlpha=1}
  const v=s.ways,n=v.length/3;
  for(let c=0;c<6;c++){
   const life=s.life*LIFE[c%3],age=t/life;if(age>=1)continue;
   const colour=t<.1?WHITE:age>.42&&c%2?s.b:s.a,fade=Math.min(1,(1-age)*1.5)**1.25,late=age>.6&&s.kind!=='jet';
   for(let j=E.length-1;j>0;j--){
    // The older the piece of its tail, the fainter.
    if(times[j-1]===times[j])continue;
    g.strokeStyle='rgba('+tone(j===1&&age<.5?colour.map(q=>Math.round((q+255)/2)):colour)+','+(fade*(j===1?1:.62/j**.8)).toFixed(3)+')';g.lineWidth=thick*(j===1?1:.86-j*.07);g.beginPath();
    for(let i=c;i<n;i+=6){
     if(late&&(i*7+Math.floor(t*22))%3===0)continue;
     const o=i*3,q=v[o+2],X=s.x+v[o]*E[j-1]*q,Y=s.y+v[o+1]*E[j-1]*q+G[j-1];g.moveTo(X,Y);g.lineTo(s.x+v[o]*E[j]*q+(j===1?.01:0),s.y+v[o+1]*E[j]*q+G[j])
    }
    g.stroke()
   }
  }
 }

 // ---- The night that does not change: a sky full of stars, what stands far away, the haze of its lights.
 function night(){
  const {w,line,x}=T;back=document.createElement('canvas');const g=fit(back,w,line,k),rnd=dots(828),sky=g.createLinearGradient(0,0,0,line);place.sky.forEach((c,i)=>sky.addColorStop([0,.55,.86,1][i],c));g.fillStyle=sky;g.fillRect(0,0,w,line);
  g.globalCompositeOperation='lighter';
  // The band of the Milky Way, faint, from corner to corner.
  for(let i=0;i<46;i++){const q=rnd(),X=w*(q*1.2-.1),Y=line*(.62-q*.55)+(rnd()-.5)*line*.12,r=line*(.05+rnd()*.1),l=g.createRadialGradient(X,Y,0,X,Y,r);l.addColorStop(0,'rgba(120,136,230,.055)');l.addColorStop(1,'rgba(120,136,230,0)');g.fillStyle=l;g.fillRect(X-r,Y-r,r*2,r*2)}
  const many=Math.min(900,w*line/620);
  for(let i=0;i<many;i++){const q=rnd(),near=i%3===0,X=near?w*(q*1.2-.1):rnd()*w,Y=near?line*(.62-q*.55)+(rnd()+rnd()-1)*line*.16:rnd()**1.2*line*.86,s=.35+rnd()**5*1.25,a=(.3+rnd()*.7)*Math.min(1,(line*.94-Y)/(line*.3));if(a<=0)continue;g.fillStyle='rgba('+['255,255,255','196,214,255','255,232,200'][i%3]+','+a.toFixed(2)+')';g.beginPath();g.arc(X,Y,s,0,7);g.fill()}
  const haze=g.createRadialGradient(x,line,0,x,line,w*.75);haze.addColorStop(0,'rgba('+place.haze+','+(place.mist??.34)+')');haze.addColorStop(1,'rgba('+place.haze+',0)');g.save();g.translate(0,line);g.scale(1,.42);g.translate(0,-line);g.fillStyle=haze;g.fillRect(0,-line,w,line*2);g.restore();g.globalCompositeOperation='source-over';
  if(place.pictures)place.far?.(g)
 }
 function size(soft){
  const w=T.w=canvas.clientWidth,h=T.h=canvas.clientHeight;if(!w)return;k=Math.min(1.5,devicePixelRatio||1)*ease;pen=fit(canvas,w,h,k);
  const tale=$('.tale',page),deeds=$('.deeds',page);T.wide=w>h;T.low=T.wide&&h<=600;
  // On a phone the sky begins below the words, and the water ends above the buttons.
  T.line=Math.round(T.wide?h*.86:deeds.offsetTop-h*.022);T.above=T.wide?h*(T.low?.04:.07):tale.offsetTop+tale.offsetHeight+h*.012;
  T.left=T.wide?w*.45:w*.13;T.right=T.wide?w*.95:w*.87;place.stand();T.high=T.line-T.above;
  const make=n=>{const c=document.createElement('canvas');return [c,fit(c,w,T.line,n)]};[scene,sg]=make(k);[fire,fg]=make(k);[bloom,bg]=make(k/6);
  night();if(soft===true)return;shells=[];if(T.state==='done'||T.state==='show'&&reduced)still();else draw(performance.now()/1000)
 }
 function draw(now){
  if(!pen||!back)return;const {w,h,x,line,high}=T,t=now-T.began,b=t/BEAT,P=place.pictures;
  if(T.state==='counting'){const s=T.zero-now;T.n=Math.max(4,Math.min(10,Math.ceil(s)));T.q=clamp(T.n-s)}else if(T.state==='show'&&b<6){T.n=3-Math.floor(Math.max(0,b)/2);T.q=Math.max(0,b)/2%1}
  shells=shells.filter(s=>ends(s)>now);const live=shells.filter(s=>s.at-s.rise<=now);
  // How much the fireworks light up everything around them.
  glow=0;let hue=[0,0,0];for(const s of live){const q=now-s.at;if(q<0)continue;const p=(s.kind==='jet'?.1:s.kind==='crown'?1:.4)*Math.exp(-q*2.2);glow+=p;hue=hue.map((v,i)=>v+s.a[i]*p)}hue=hue.map(v=>Math.round(v/(glow||1)));glow=Math.min(1,glow);
  sg.globalAlpha=1;sg.globalCompositeOperation='source-over';sg.drawImage(back,0,0,w,line);
  // Their smoke drifts away with the wind, lit by the next ones.
  puffs=puffs.filter(p=>now-p.at<p.life);for(const p of puffs){const q=(now-p.at)/p.life,r=p.r*(.7+q*1.3);if(q<0)continue;sg.globalAlpha=Math.min(1,q*9)*(1-q)*(.2+.34*glow)*(place.smoky??1);sg.drawImage(smoke,p.x+q*high*.12-r,p.y-q*high*.03-r,r*2,r*2)}
  if(glow>.02){sg.globalCompositeOperation='lighter';const l=sg.createRadialGradient(x,line-high*.62,0,x,line-high*.62,high*.95);l.addColorStop(0,'rgba('+tone(hue)+','+.2*glow+')');l.addColorStop(1,'rgba('+tone(hue)+',0)');sg.globalAlpha=1;sg.fillStyle=l;sg.fillRect(0,0,w,line)}
  const paint=list=>{
   if(!list.length)return;fg.clearRect(0,0,w,line);fg.globalCompositeOperation='lighter';fg.lineCap='round';for(const s of list)open(fg,s,now);fg.globalCompositeOperation='source-over';
   bg.clearRect(0,0,w,line);bg.drawImage(fire,0,0,w,line);sg.globalAlpha=1;sg.globalCompositeOperation='lighter';sg.drawImage(fire,0,0,w,line);sg.globalAlpha=.55;sg.drawImage(bloom,0,0,w,line)
  };
  if(P&&place.behind){sg.globalAlpha=1;sg.globalCompositeOperation='lighter';place.behind(sg,b,now)}
  const front=s=>/jet|crown/.test(s.kind);paint(live.filter(s=>!front(s)));
  sg.globalAlpha=1;sg.globalCompositeOperation='source-over';
  // From the farthest building to the nearest one.
  if(P)for(const o of place.buildings){
   const at=o.box(),plain=()=>{sg.globalAlpha=1;sg.globalCompositeOperation='source-over'};plain();sg.drawImage(o.body,...at);sg.globalCompositeOperation='lighter';if(glow>.02){sg.globalAlpha=glow*.4;sg.drawImage(o.body,...at)}
   const l=o.canvas.getContext('2d');
   if(o.lamps(l,b,now)){
    l.globalCompositeOperation='destination-in';l.drawImage(o.mask,0,0,...o.face);l.globalCompositeOperation='source-over';
    // Its own light goes down first, or the colours would drown in it.
    sg.globalCompositeOperation='source-over';sg.globalAlpha=o.dim??.8;sg.drawImage(o.night,...at);sg.globalCompositeOperation='lighter';sg.globalAlpha=1;sg.drawImage(o.canvas,...at);sg.globalAlpha=T.state==='done'||b>END?.16:.32;bg.clearRect(0,0,w,line);bg.drawImage(o.canvas,...at);sg.drawImage(bloom,0,0,w,line)
   }
   if(o.foot){sg.globalAlpha=1;sg.globalCompositeOperation='lighter';sg.lineCap='round';o.foot(sg,b,now)}
  }
  if(P&&place.over){sg.globalAlpha=1;sg.globalCompositeOperation='lighter';place.over(sg,b,now)}
  paint(live.filter(front));
  // Everything once more upside down in the water, broken by its ripples.
  pen.globalAlpha=1;pen.globalCompositeOperation='source-over';pen.drawImage(scene,0,0,w,line);pen.fillStyle=place.deep;pen.fillRect(0,line,w,h-line);
  const step=3,rows=Math.ceil((h-line)/step),flow=reduced?0:now,squeeze=place.squeeze??1.9;
  for(let i=0;i<rows;i++){const y=i*step,from=y*squeeze,q=i/rows;if(from+step*squeeze>line)break;pen.globalAlpha=.62*(1-q)**1.1+.05;pen.drawImage(scene,0,(line-from-step*squeeze)*k,scene.width,step*squeeze*k,Math.sin(i*.8+flow*2.1)*(1+q*7)+Math.sin(i*.31-flow*1.3)*(1+q*4)-6,line+y,w+12,step+.6)}
  pen.globalAlpha=1;if(place.quay){pen.fillStyle=place.quay;pen.fillRect(0,line-.5,w,1)}
  if(P)place.near?.(pen,reduced?0:now)
 }

 // ---- The show, beat by beat.
 const left=()=>(place.zero-Date.now())/1000,real=()=>left()>0&&left()<86400,two=n=>String(n).padStart(2,'0');
 function say(){
  const {state}=T,happy=joy||state==='done',soon=state==='ready'&&real(),text=happy?state==='done'?'Tap the sky for one more.':'Tap the sky to add your own.':state!=='ready'?'Count along!':left()>0?place.starts+new Date(place.zero).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).replace(/\s/g,'\u00a0')+' your time. '+(soon?'Stay here, or start yours now.':'Yours can start now.'):place.words,head=happy?'Happy New Year 2027!':place.title;
  if(note.textContent!==text)note.textContent=text;if(title.textContent!==head)title.textContent=head;title.classList.toggle('joy',happy);button.textContent=state==='done'?'Play it again':state==='ready'?'Start the fireworks':'Send one up';count()
 }
 // The large figures in the sky: the last ten seconds, and on the last day of the year the time that is left until midnight there.
 function count(){
  const {state}=T,soon=state==='ready'&&real(),down=state==='counting'||state==='show'&&!joy;board.hidden=!soon&&!down;board.classList.toggle('real',soon);if(board.hidden)return;
  const s=Math.ceil(left()),text=soon?[Math.floor(s/3600),two(Math.floor(s/60)%60),two(s%60)].join(':'):String(T.n);if(figure.textContent===text)return;
  figure.textContent=text;if(down)crowd.call(T.n);until.textContent=soon?'until midnight in '+place.name:'';if(down&&!reduced)figure.animate([{transform:'scale(1.5)',opacity:0},{transform:'none',opacity:1,offset:.28},{transform:'none',opacity:1,offset:.7},{transform:'scale(.86)',opacity:.25}],{duration:960,easing:'ease-out',fill:'forwards'})
 }
 // Every second of the last day. Its last ten seconds belong to the real midnight, whatever is on.
 function tick(){if(newYear.at()!=='fireworks'||document.hidden)return;const s=left();if(s>4&&s<=10.3&&midnight!==place.zero){midnight=place.zero;begin(performance.now()/1000+s)}else if(T.state==='ready')say()}
 const singing=()=>/\/skyshow\.mp3$/.test(track.src);
 function hush(){if(!singing()&&musicName!=='skyshow')return;if(musicWanted&&!track.paused)playMusic(newYear.tune());else{musicName=newYear.tune();track.pause();track.src=addressOf(musicName);radioUI()}}
 // `zero`: when the year begins, ten seconds from now or at the real midnight.
 function begin(zero){
  if(!zero&&(T.state==='counting'||T.state==='show'))return;const ask=++wanted;shells=[];puffs=[];booms=[];joy=false;
  if(reduced){T.state='done';say();still();crowd.cheer(.8);crowd.call(0);newYear.kit.blast(6);return}
  figure.textContent='';T.zero=zero||performance.now()/1000+10;T.began=T.zero-6*BEAT;T.state='counting';T.n=Math.max(4,Math.min(10,Math.ceil(T.zero-performance.now()/1000)));T.asked=ask;T.called=false;if(musicWanted)track.file(addressOf('skyshow')).catch(()=>{});crowd.murmur(.34);say();go()
 }
 // Its music comes in for the last three seconds. The show waits a moment for it, not for ever.
 function sing(){
  T.called=true;const ask=T.asked,start=()=>{
   if(ask!==wanted||T.state!=='counting')return;T.state='show';T.began=performance.now()/1000-(singing()?track.currentTime:0);shells=[];place.plan((...s)=>shells.push(shell(...s)),dots(2027),b=>T.began+b*BEAT);
   booms=shells.filter(s=>!/jet/.test(s.kind)).map(s=>[s.at,s.kind==='crown'?.4:s.kind==='willow'?.2:.14]).sort((a,b)=>a[0]-b[0]);say();go()
  };
  if(!musicWanted)return start();playMusic('skyshow',true).then(start);setTimeout(start,1900)
 }
 function stop(){wanted++;joy=false;T.state='ready';shells=[];puffs=[];booms=[];crowd.hush();hush();say();draw(performance.now()/1000)}
 function finish(){T.state='done';crowd.murmur(.16);hush();say()}
 // One picture in place of the show, for those who want less motion.
 function still(){shells=[];place.still((ago,...s)=>shells.push(shell(100-ago,...s)),dots(5));draw(100)}
 function own(X,Y){
  if(!T.w)return;const pairs=[[GOLD,WHITE],[PINK,VIOLET],[BLUE,WHITE],[GREEN,GOLD],[RED,GOLD]],pair=pairs[mine%5],kind=['peony','ring','peony','willow'][mine%4],{high,top,line}=T;mine++;
  if(reduced){if(T.state!=='done')shells=[];shells.push(shell(99.4,X,Y,kind,...pair));if(shells.length>16)shells.splice(12,1);draw(100);ring('boom',.25);return}
  const s=shell(performance.now()/1000+.74,X,Math.max(top-high*.03,Math.min(line-high*.2,Y)),kind,...pair,{big:1.05});s.loud=.26;shells.push(s);go()
 }
 function frame(ms){
  running=0;if(!eve||document.hidden||newYear.at()!=='fireworks')return;const now=ms/1000,took=now-before,{state,high}=T;before=now;
  // A slower device gets fewer dots rather than fewer pictures.
  if(took<.25&&(slow+=took>.03?1:-2)>14&&ease>.5){slow=0;ease*=.72;const keep=shells;size(true);shells=keep}slow=Math.max(0,slow);
  // The music leads. Small differences stay, larger ones are made up for.
  if(state==='show'&&singing()&&!track.paused){const off=now-T.began-track.currentTime;if(Math.abs(off)>.16){T.began+=off;for(const s of shells)if(!s.loud&&s.at>now)s.at+=off;for(const q of booms)q[0]+=off}}
  while(booms.length&&booms[0][0]<=now){const [at,loud]=booms.shift();if(now-at<.3&&now-lastBoom>.11){lastBoom=now;ring('boom',loud,some(.8,1.2))}}
  for(const s of shells)if(s.at<=now&&!s.seen){s.seen=true;if(s.loud)ring('boom',s.loud,some(.85,1.15));if(!/jet|fan/.test(s.kind)&&puffs.length<26)for(let i=0;i<2;i++)puffs.push({x:s.x+some(-.5,.5)*s.r,y:s.y+some(-.4,.4)*s.r,r:s.r*some(.6,1),at:now+.12,life:some(3.5,5.5)})}
  draw(now);if(state==='counting'&&!T.called&&now>=T.began-.06)sing();
  if(state==='show'&&!joy&&now-T.began>=6*BEAT){joy=true;crowd.cheer(.6);crowd.call(0);say()}else if(!joy)count();
  if(state==='show'&&now-T.began>LONG)finish();
  if(state==='show'||state==='counting'||shells.length||puffs.length)go();
  // Once it is quiet again there is time for every dot.
  else if(ease<1){ease=1;size(true);draw(now)}
 }
 const go=()=>{if(!running&&!reduced)running=requestAnimationFrame(frame)};
 button.onclick=()=>T.state==='ready'||T.state==='done'?begin():own(some(T.left,T.right),T.top+some(0,.4)*T.high);
 page.addEventListener('click',e=>{if(!e.target.closest('button,a')){const r=canvas.getBoundingClientRect();own(e.clientX-r.left,e.clientY-r.top)}});

 // ---- The places, and the pictures of the one that is shown.
 function load(){
  const p=place;if(p.pictures)return;const ask=++asked;
  Promise.all([Promise.all(p.scenery.map(photo)),...p.buildings.map(async o=>{
   const [body,mask]=await Promise.all(o.files.map(photo));
   Object.assign(o,{body,mask,canvas:sprite(...o.face,()=>{}),night:sprite(...o.face,g=>{g.drawImage(mask,0,0,...o.face);g.globalCompositeOperation='source-in';g.fillStyle=o.shade;g.fillRect(0,0,...o.face)})})
  })]).then(([rest])=>{
   p.pictures={rest};
   if(ask===asked&&T.w)size(T.state!=='ready')
  },()=>{})
 }
 function choose(p){
  if(p===place&&title.textContent)return;midnight=0;if(T.state!=='ready'||shells.length)stop();place=p;[...where.children].forEach((b,i)=>b.setAttribute('aria-pressed',places[i]===p));say();
  if(newYear.at?.()==='fireworks'){load();size();canvas.animate?.([{opacity:.2},{opacity:1}],{duration:reduced?0:420,easing:'ease-out'})}else T.w=0
 }
 places.forEach(p=>{const b=document.createElement('button');b.type='button';b.textContent=p.name;b.onclick=()=>choose(p);where.append(b)});choose(place);
 acts.fireworks={size,come(){clearInterval(ticking);ticking=setInterval(tick,250);crowd.words();if(musicWanted&&!reduced&&eve)track.file(addressOf('skyshow')).catch(()=>{});say();if(!T.w)size();load();if(T.state==='done')draw(performance.now()/1000)},leave(){clearInterval(ticking);crowd.hush();if(T.state!=='done'||shells.length)stop()}};
 return {ready:()=>!!place.pictures&&!!T.w,state:()=>T.state,mine:()=>mine,
  shells:()=>{const now=reduced?100:performance.now()/1000;return shells.filter(s=>s.at<=now&&ends(s)>now).length},
  // How bright a building is, from 0 to 1.
  glow(i=0){const [X,Y,W,H]=place.buildings[i].box(),c=sprite(24,120,g=>g.drawImage(scene,X*k,Y*k,W*k,H*k,0,0,24,120)),d=c.getContext('2d').getImageData(0,0,24,120).data;let sum=0;for(let i=0;i<d.length;i++)if(i%4<3)sum+=d[i];return sum/(24*120*3*255)}}
})();
