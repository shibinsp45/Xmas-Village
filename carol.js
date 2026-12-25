'use strict';
// Xmas Day Special: the carol film fills the second section from 25 to 31 December; trail.js takes the section out on other days.
// Three carols, each with its own film, and that in two shapes: wide, and closer to the singers for upright phones. When one ends the next begins. Fireflies and, with the wish or a tap, fireworks are drawn over it.
// One player, track in games.js, sings on the whole page. The film has no sound of its own and follows it: a carol that begins here brings its film along, and when the visitor scrolls on, the song simply goes on.
const carol=(()=>{
 const room=$('#carol');if(!room)return {here:()=>false};
 const film=$('video',room),hint=$('#carolHint'),picks=[...room.querySelectorAll('[data-carol]')];
 const canvas=$('#carolSky'),pen=canvas.getContext('2d'),WISH=10.3;
 const carols=picks.map(p=>p.dataset.carol);
 const question=$('#ask>div');
 let arriving=0,resume=false,drawing=0,stopped=false,refused=false,shown=carols[0];
 const here=()=>at===stops.carol,sung=()=>carols.includes(musicName),song=()=>sung()?musicName:shown;
 function show(){
  if(film.ended||track.ended)return; // the next carol is about to begin
  // One line over the songs, only when something is missing: a tap for the sound that the browser held back, or a choice where nothing begins by itself.
  hint.textContent=!stopped?'':film.paused?'Choose a carol':track.paused&&musicWanted?'Tap for sound':'';
  picks.forEach(p=>p.ariaPressed=p.dataset.carol===(track.paused?shown:musicName))
 }
 const roll=()=>film.play().then(show,show);
 const upright=matchMedia('(max-aspect-ratio:1/1) and (max-width:699px)');
 function thread(name=shown){shown=name;const shape=upright.matches?'-tall':'';film.muted=true;film.poster='assets/carol'+shape+'.jpg';film.src='carols/carol-'+shown+shape+'.mp4';scene()}
 // The film from its beginning; any other song from Settings is heard over the one that is there.
 function begin(){if(sung()&&shown!==musicName)thread(musicName);else if(film.currentTime>.5)film.currentTime=0;roll()}
 // The song has begun, or goes on after a pause.
 function follow(){
  const other=sung()&&shown!==musicName;
  if(!stopped||speaking)return;
  if(reduced&&film.paused){if(other)thread(musicName)}
  else if(other||track.currentTime<.5)begin();
  else if(film.paused)roll()
 }
 function arrive(){
  clearTimeout(arriving);air();
  if(!here()){if(stopped)guest=false;stopped=false;question.hidden=true;film.pause();return}
  // Only for those who stop here; passing by changes nothing.
  arriving=setTimeout(()=>{
   if(!here())return;
   if(Math.abs(intro.scrollTop-room.offsetTop)>2)return arrive();
   stopped=heard=true;
   // Where the browser wants a tap before any sound, the film plays silently until then; see trail.js.
   if(musicWanted&&(track.paused||!sung()))playMusic(song());
   if(!reduced){if(sung()&&shown!==musicName)begin();else if(film.paused)roll()}
   show()
  },320)
 }
 // A turned phone goes on where it was, in the other shape.
 upright.onchange=()=>{const time=film.currentTime,on=!film.paused;thread();if(time)film.currentTime=time;if(on)roll()};
 // The title leaves when the camera draws back, and the wish is written over the last ten seconds.
 function scene(){const t=film.currentTime;room.dataset.scene=t>film.duration-WISH?'wish':t>4?'far':'near';if(reduced)still()}

 // ---- The air over the village. Everything follows from the time alone, so a paused film holds its fireworks too.
 const some=(seed=>()=>(seed=seed*16807%2147483647)/2147483647)(251225),between=(a,b)=>a+(b-a)*some();
 const flies=Array.from({length:34},()=>({x:some(),y:between(.52,.93),w:between(.02,.07),h:between(.015,.05),a:between(.1,.24),b:between(.13,.3),p:some()*6.3,q:some()*6.3,r:between(1.3,2.3),blink:between(.5,1.1)}));
 const GOLD='255,205,105',RED='255,84,72',WHITE='255,244,220',GREEN='120,232,150',ROSE='255,140,190',SKY='140,190,255';
 // [seconds into the wish, across, height, size, colours, kind]
 const shell=([at,x,y,size,colours,kind])=>{
  const n=kind==='ring'?52:kind==='willow'?70:92;
  return {at,x,y,size,colours,kind,sparks:Array.from({length:n},(_,i)=>{const a=i/n*6.283+some()*.12,r=kind==='ring'?1:Math.sqrt(between(.06,1));return {x:Math.cos(a)*r,y:Math.sin(a)*r*(kind==='ring'?.42:1),life:between(.75,1.1),twinkle:some()*6.3}})}
 };
 const shells=[[.1,.24,.27,.95,[GOLD,WHITE],'round'],[.6,.78,.24,.9,[RED,GOLD],'round'],[1.2,.5,.17,1,[GREEN,WHITE],'ring'],[1.7,.1,.22,.85,[SKY,WHITE],'round'],[2.1,.66,.32,.9,[ROSE,WHITE],'round'],[2.6,.34,.18,1.15,[GOLD,GOLD],'willow'],[3.1,.9,.27,.9,[GREEN,GOLD],'round'],[3.5,.2,.33,.9,[RED,WHITE],'ring'],[3.9,.58,.2,1.05,[WHITE,GOLD],'round'],[4.3,.8,.18,.95,[SKY,ROSE],'round'],[4.7,.08,.25,.85,[GOLD,RED],'round'],[5.1,.42,.29,1,[ROSE,GOLD],'ring'],[5.4,.7,.23,1.2,[GOLD,GOLD],'willow'],[5.8,.27,.19,1.1,[RED,GOLD],'round'],[6.1,.92,.21,.95,[GREEN,WHITE],'round'],[6.4,.14,.3,1.2,[GOLD,GOLD],'willow'],[6.6,.52,.14,1.3,[WHITE,GOLD],'round'],[6.8,.76,.3,1,[SKY,WHITE],'ring'],[7,.32,.24,1.1,[ROSE,GOLD],'round'],[7.1,.62,.2,1.15,[RED,WHITE],'round']].map(shell);
 const RISE=.7;
 // A tap anywhere on the film sends one up to where the finger was.
 const looks=[[[GOLD,WHITE],'round'],[[RED,GOLD],'round'],[[GREEN,WHITE],'ring'],[[ROSE,GOLD],'round'],[[SKY,WHITE],'round'],[[GOLD,GOLD],'willow']];let fired=[],look=0;
 room.addEventListener('click',e=>{
  if(reduced||e.target.closest('a,.carols'))return;
  const r=room.getBoundingClientRect(),y=(e.clientY-r.top)/r.height,[colours,kind]=looks[look++%looks.length];
  fired=[...fired.slice(-7),{...shell([performance.now(),(e.clientX-r.left)/r.width,y,1,colours,kind]),from:Math.min(1,y+.3)}];air()
 });
 function paint(now){
  const scale=Math.min(devicePixelRatio||1,1.75),w=room.clientWidth,h=room.clientHeight;
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)}
  pen.setTransform(scale,0,0,scale,0,0);pen.clearRect(0,0,w,h);pen.globalCompositeOperation='lighter';pen.lineCap='round';
  const glow=(x,y,r,colour,power)=>{const g=pen.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+colour+','+power+')');g.addColorStop(1,'rgba('+colour+',0)');pen.fillStyle=g;pen.fillRect(x-r,y-r,r*2,r*2)};
  const upright=h>w;
  flies.slice(0,w<700?20:34).forEach(f=>{
   const s=now/1000,lit=Math.max(0,Math.sin(s*f.blink+f.p))**1.6,x=(f.x+Math.sin(s*f.a+f.p)*f.w+Math.sin(s*f.b*2.1+f.q)*f.w*.3)*w,y=(f.y-(upright?.06:0)+Math.cos(s*f.b+f.q)*f.h)*h;
   if(lit<.03)return;glow(x,y,f.r*7,'190,255,96',.5*lit);glow(x,y,f.r*1.6,'244,255,190',lit)
  });
  const s=film.currentTime-(film.duration-WISH);
  if(s>0)for(const shell of shells)burst(shell,s-shell.at);
  fired=fired.filter(shell=>now-shell.at<4200);for(const shell of fired)burst(shell,Math.max(0,now-shell.at)/1000+RISE-.32);
  function burst(shell,t){
   const x=shell.x*w,y=shell.y*h,R=Math.min(w*.34,h*.29)*shell.size*(upright?1.15:1);if(t<0||t>RISE+3)return;
   if(t<RISE){ // on its way up, slower and slower
    const from=shell.from?shell.from*h:h*(upright?.5:.62),place=u=>from+(y-from)*(1-(1-u)**2),u=t/RISE,a=place(u),b=place(Math.max(0,u-.13)),sway=Math.sin(u*9+shell.x*20)*1.5;
    const g=pen.createLinearGradient(0,a,0,b);g.addColorStop(0,'rgba('+WHITE+',.95)');g.addColorStop(1,'rgba('+GOLD+',0)');pen.strokeStyle=g;pen.lineWidth=2.2;pen.beginPath();pen.moveTo(x+sway,a);pen.lineTo(x,b);pen.stroke();return
   }
   const e=t-RISE,long=shell.kind==='willow'?2.3:2;
   if(e<.5)glow(x,y,R*1.4,shell.colours[0],.36*(1-e/.5));
   const spread=t=>1-Math.exp(-t*2.7),fall=t=>R*(shell.kind==='willow'?.15:.1)*t*t;
   shell.sparks.forEach((k,i)=>{
    const age=e/(long*k.life);if(age>=1)return;
    const back=Math.max(0,e-(shell.kind==='willow'?.26:.13)),px=x+k.x*R*spread(e),py=y+k.y*R*spread(e)+fall(e),qx=x+k.x*R*spread(back),qy=y+k.y*R*spread(back)+fall(back);
    const fade=(1-age)**.9*(age>.55?.6+.4*Math.sin(e*30+k.twinkle):1);
    pen.strokeStyle='rgba('+(e<.12?WHITE:shell.colours[i%2])+','+Math.max(0,fade).toFixed(3)+')';const wide=(w<700?2:2.7)*(1-age*.45);pen.lineWidth=wide;pen.beginPath();pen.moveTo(qx,qy);pen.lineTo(px+.01,py);pen.stroke();
    pen.strokeStyle='rgba('+WHITE+','+Math.max(0,fade*.8).toFixed(3)+')';pen.beginPath();pen.moveTo(px,py);pen.lineTo(px+.01,py);pen.stroke()
   })
  }
 }
 function draw(now){drawing=0;if(!here()||document.hidden||reduced)return;paint(now);drawing=requestAnimationFrame(draw)}
 const air=()=>{if(!drawing&&!reduced&&here())drawing=requestAnimationFrame(draw)};
 // Less motion: one quiet picture of it.
 function still(){if(here())paint(2600)}
 if(reduced)addEventListener('resize',still);
 picks.forEach(p=>p.onclick=()=>{if(musicName===p.dataset.carol)track.currentTime=0;playMusic(p.dataset.carol);stopped=true;begin()});
 // A carol is over. A friend who came with a card goes on to the village square; everyone else is asked to the cake and wine, unless they have had them. True if the visit goes on elsewhere.
 function over(){
  if(guest&&!pop.open&&settings.hidden){stopped=guest=false;travel(0);return true}
  question.hidden=refused||guest||!stillToEnjoy().length
 }
 $('#askYes').onclick=()=>{question.hidden=true;treats.come()};
 $('#askNo').onclick=()=>{refused=question.hidden=true;(picks.find(p=>p.ariaPressed==='true')||picks[0]).focus({preventScroll:true})};
 // Close to the end of a song the last picture waits for the next one.
 film.onended=()=>{if(here()&&!(track.duration-track.currentTime<2&&!track.paused)&&!over()){film.currentTime=0;roll()}};
 film.onplay=film.onpause=show;film.ontimeupdate=scene;
 track.addEventListener('play',()=>{follow();show()});// "Pause music" in Settings stops the film with its song.
 track.addEventListener('pause',()=>{if(here()&&!musicWanted&&!track.ended)film.pause();show()});
 document.addEventListener('arrived',arrive);
 document.addEventListener('visibilitychange',()=>{
  air();
  if(document.hidden){resume=!film.paused;film.pause()}else if(resume&&here()){resume=false;roll()}
 });
 thread();show();
 // The player asks for the song after the one that has just ended. The three follow each other for as long as the visitor stays.
 return {here,song,next(){if(!here()||!sung())return '';over();return carols[(carols.indexOf(musicName)+1)%carols.length]}};
})();
