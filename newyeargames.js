'use strict';
// The pages of the New Year village after the beach: the tree, the giant wheel, the lanterns, the Pappanji and the last page. newyear.js holds the frame around them.
(()=>{
 const {lit,light,acts,ring,some,dots,fit,sprite,glowing,photo,wheel,sky,MIDNIGHT}=newYear.kit;

 // ---- The rain tree at Veli Ground in Fort Kochi, with its thousands of lights: the ice blue of the photos, most of them blue, some paler, a few deep or almost green.
 const tree=(()=>{
  const tints=[['66,122,222','146,192,255'],['66,122,222','146,192,255'],['84,146,238','176,214,255'],['62,92,214','122,152,252'],['120,176,248','232,244,255'],['58,156,170','150,226,226'],['54,176,226','176,240,255']].map(c=>glowing(...c)),golden=glowing('255,190,96','255,250,230');
  const star=(g,x,y,r,turn=0,points=6,deep=.56)=>{g.beginPath();for(let i=0;i<points*2;i++){const a=turn-Math.PI/2+i*Math.PI/points,q=i%2?r*deep:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()};
  // One that stands on `foot`, `high` to its top and `wide` to each side, for a canvas of w by h with k dots to a pixel.
  function grow(w,h,k,{cx,foot,high,wide,small}){
   const rnd=dots(1889),t={w,h,k,cx,foot,high,wide,small,dabs:[],strings:[],stars:[],on:0},{dabs,strings,stars}=t,pick=(a,b)=>a+(b-a)*rnd();
   const edge=[[-1,.12],[-.9,.36],[-.79,.56],[-.6,.74],[-.38,.92],[-.18,.985],[0,1],[.23,.97],[.42,.86],[.56,.78],[.7,.73],[.82,.55],[.92,.3],[1,.1]];
   const crown=u=>{const i=clamp(edge.findIndex(e=>e[0]>=u),1,edge.length-1),[a,p]=edge[i-1],[b,q]=edge[i],t=clamp((u-a)/(b-a)),c=t*t*(3-2*t);return high*Math.max(0,p+(q-p)*c)*(1+.018*Math.sin(u*31)+.014*Math.sin(u*73+1)+.01*Math.sin(u*151))};
   const string=(pts,tint)=>{const s={pts:[],lit:false};for(const [x,y] of pts)if(x>-6&&x<w+6){const d={x,y,tint:tint??rnd()**1.5*6|0,r:pick(.85,1.45)*(small?1:1.18),lit:false,p:rnd()*6.3};s.pts.push(d);dabs.push(d)}if(s.pts.length)strings.push(s)};
   const many=Math.round(clamp(wide*high/150,260,900)),step=small?3.4:4.2,mostly=()=>{let u;do u=(rnd()*2-1)*.985;while(Math.abs(u*wide+cx-w/2)>w/2+20);return u};
   const hang=(u,up,long,lean,bend)=>{const pts=[],phase=rnd()*6;long=Math.min(up-2,long);for(let d=0;d<long;d+=step*pick(.7,1.3))pts.push([cx+u*wide+lean*d+Math.sin(d*.05+phase)*2.6+bend*(d/long)**2+pick(-1,1),foot-up+d]);string(pts)};
   // Strings that hang down through the branches everywhere.
   for(let i=0;i<many;i++){const u=mostly();hang(u,crown(u)*(i%5?pick(.1,1):pick(.86,1)),high*pick(.1,.34),pick(-.16,.16)+u*.2,pick(-7,7))}
   // Long ones that spread from one branch like the ribs of a fan.
   for(let i=0;i<many/34;i++){const u=mostly()*.94,up=crown(u)*pick(.62,.97),n=pick(5,10)|0;for(let j=0;j<n;j++)hang(u+pick(-.008,.008),up,high*pick(.4,.86),(j/(n-1)-.5)*pick(.5,.75)+u*.22,pick(-5,5))}
   // Others lie over the top of the crown and run along it, closer together near its edge.
   for(let i=0;i<many*.5;i++){
    const from=mostly(),to=Math.min(.99,from+pick(.05,.2)),deep=1-pick(0,.62)**1.7,sag=high*pick(.004,.035),n=Math.max(4,(to-from)*wide/step),pts=[];
    for(let j=0;j<=n;j++){const t=j/n,u=from+(to-from)*t;pts.push([cx+u*wide,foot-crown(u)*deep+Math.sin(t*Math.PI)*sag+Math.sin(t*9+i)*2.4+pick(-1.2,1.2)])}string(pts)
   }
   // The trunk and its great branches, wrapped closely in lights.
   const limbs=[[[.02,0],[.03,.12],[-.1,.2],[-.34,.25],[-.62,.24]],[[0,0],[-.01,.14],[-.12,.27],[-.24,.36],[-.3,.47]],[[.04,0],[.05,.16],[.08,.3],[.05,.42],[.12,.54]],[[.07,0],[.08,.13],[.2,.24],[.33,.33],[.4,.46]],[[.08,0],[.1,.1],[.25,.18],[.45,.22],[.64,.31]]];t.limbs=limbs;
   t.along=(b,q)=>{const n=b.length-1,i=Math.min(n-1,q*n|0),v=q*n-i,s=v*v*(3-2*v);return [cx+(b[i][0]+(b[i+1][0]-b[i][0])*s)*high,foot-(b[i][1]+(b[i+1][1]-b[i][1])*s)*high]};
   for(const b of limbs)for(let i=0;i<(small?5:7);i++){const off=(i/(small?4:6)-.5)*high,pts=[],n=high*.72/(step*.62);for(let j=0;j<=n;j++){const q=j/n,[x,y]=t.along(b,q),thick=.13*(1-q)**1.4+.035;pts.push([x+off*thick*(b[4][0]*b[4][0]>.2&&q>.4?.4:1)+pick(-.6,.6),y+off*thick*(q>.4?.8:0)+pick(-.6,.6)])}string(pts,6)}
   for(let i=0;i<(small?20:34);i++){const u=mostly()*.88;stars.push({x:cx+u*wide,y:foot-crown(u)*pick(.1,.84),r:pick(3.6,6.2)*(small?1:1.4),lit:false,turn:pick(-.2,.2),points:rnd()<.6?5:6,shade:['#ffc58a','#fff0d6','#ff9d72'][rnd()*3|0]})}
   t.top=[cx,foot-crown(0)-(small?30:40)];
   // What is there before a light is on: the crown against the sky.
   t.dark=sprite(Math.round(w*k),Math.round(h*k),g=>{
    g.setTransform(k,0,0,k,0,0);const leaf=g.createLinearGradient(0,foot-high,0,foot);leaf.addColorStop(0,'#071426');leaf.addColorStop(1,'#040b18');g.fillStyle=leaf;
    for(let i=0;i<460;i++){const u=rnd()*2-1,up=crown(u);g.beginPath();g.ellipse(cx+u*wide,foot-up*Math.sqrt(rnd())*.97,pick(6,15)*(small?1:1.3),pick(4,9),0,0,7);g.fill()}
    g.beginPath();g.moveTo(cx-wide,foot);for(let u=-1;u<=1;u+=.02)g.lineTo(cx+u*wide,foot-crown(u)*.96);g.lineTo(cx+wide,foot);g.fill();
    g.strokeStyle='#0c1c30';g.lineCap='round';for(const b of limbs)for(let j=0;j<24;j++){g.lineWidth=high*(.15*(1-j/24)**1.4+.03);g.beginPath();g.moveTo(...t.along(b,j/24));g.lineTo(...t.along(b,(j+1)/24));g.stroke()}
    for(const d of dabs){g.fillStyle='#7f9bd6';g.globalAlpha=.24;g.fillRect(d.x-.5,d.y-.5,1,1)}g.globalAlpha=1;
    g.strokeStyle='#4a5588';g.lineWidth=1.1;for(const s of stars){star(g,s.x,s.y,s.r,s.turn,s.points,.5);g.stroke()}star(g,...t.top,small?21:26);g.lineWidth=2;g.stroke();
    g.beginPath();g.moveTo(t.top[0],t.top[1]+18);g.lineTo(t.top[0],foot-high*.9);g.stroke()
   });
   t.lamps=sprite(t.dark.width,t.dark.height,g=>g.setTransform(k,0,0,k,0,0));t.pen=t.lamps.getContext('2d');t.pen.globalCompositeOperation='lighter';return t
  }
  function glow(t,d){if(d.lit)return;d.lit=true;t.on++;const g=t.pen,r=d.r*1.9;g.globalAlpha=.4+.6*Math.abs(Math.sin(d.p));g.drawImage(tints[d.tint],d.x-r,d.y-r,r*2,r*2);g.globalAlpha=1}
  function shine(t,s){if(s.lit)return;s.lit=true;const g=t.pen;g.globalCompositeOperation='source-over';g.globalAlpha=.5;g.fillStyle='#050d18';g.beginPath();g.arc(s.x,s.y,s.r*1.15,0,7);g.fill();g.globalCompositeOperation='lighter';g.globalAlpha=.36;g.drawImage(golden,s.x-s.r*2.6,s.y-s.r*2.6,s.r*5.2,s.r*5.2);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.strokeStyle=s.shade;g.lineJoin='round';g.lineWidth=1.25;star(g,s.x,s.y,s.r,s.turn,s.points,.5);g.stroke();g.lineWidth=.8;star(g,s.x,s.y,s.r*.45,s.turn,s.points,.5);g.stroke();g.globalCompositeOperation='lighter'}
  // The star on top: two gold outlines, a small one inside, and pink ones on its tips.
  function crownStar(g,t,size=1,now=0){
   const [x,y]=t.top,r=(t.small?20:25)*size,halo=r*(3.5+.25*Math.sin(now/500));g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.42;g.drawImage(golden,x-halo,y-halo,halo*2,halo*2);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.lineJoin='round';star(g,x,y,r);g.fillStyle='#4a2508';g.fill();
   for(const [q,c,l] of [[1,'#ffc06a',2.6],[.74,'#ffe0a6',1.8],[.4,'#ffc06a',1.6]]){g.strokeStyle=c;g.lineWidth=l;star(g,x,y,r*q);g.stroke()}
   g.strokeStyle='#ff5fb4';g.lineWidth=1.5;for(const i of [0,1,2,4,5]){const a=-Math.PI/2+i*Math.PI/3;star(g,x+Math.cos(a)*r*1.24,y+Math.sin(a)*r*1.24,r*.21,0,5,.5);g.stroke()}g.restore()
  }
  // The light it throws on the air around it.
  function aura(g,t,part){const l=g.createRadialGradient(t.cx,t.foot-t.high*.3,0,t.cx,t.foot-t.high*.3,t.wide*1.25);l.addColorStop(0,'rgba(60,130,230,'+.3*part+')');l.addColorStop(.6,'rgba(50,110,220,'+.12*part+')');l.addColorStop(1,'rgba(50,110,220,0)');g.fillStyle=l;g.fillRect(0,0,t.w,t.h)}
  // All of it in one picture, every light on.
  function whole(...at){const t=grow(...at);for(const s of t.strings)s.pts.forEach(d=>glow(t,d));for(const s of t.stars)shine(t,s);return sprite(t.dark.width,t.dark.height,g=>{g.setTransform(t.k,0,0,t.k,0,0);aura(g,t,1);g.setTransform(1,0,0,1,0,0);g.drawImage(t.dark,0,0);g.globalCompositeOperation='lighter';g.drawImage(t.lamps,0,0);g.setTransform(t.k,0,0,t.k,0,0);crownStar(g,t)})}
  return {grow,glow,shine,crownStar,aura,whole,spark:tints[4]}
 })();
 // The people in front of it, from their shoulders up, in two rows: `big` is the height of the picture in the nearer one. Below them the ground is dark.
 async function people(g,w,h,ground,big){
  const crowd=await photo('crowd'),wide=crowd.naturalWidth/crowd.naturalHeight;g.fillStyle='#02040d';
  for(const [size,up,from] of [[.62,.36,.2],[1,.1,.55]]){const H=big*size,W=H*wide,y=ground-H*up;for(let x=-W*from;x<w;x+=W-1)g.drawImage(crowd,x,y,W,H);g.fillRect(0,y+H-1,w,h)}
 }

 // A finger along the dark branches of the tree switches the lights on, string by string. With the last one the fireworks go up, and the crowd cheers.
 (()=>{
  const canvas=$('#rain'),pad=$('#boughs'),note=$('#rainNote'),again=$('#rainAgain');
  let near=26,pen,w=0,h=0,k=1,t,crowd=null,waiting=[],done=lit.has('mela'),starry=0,running=0,slice=0,down=null,asked=0;
  function size(){
   w=canvas.clientWidth;h=canvas.clientHeight;if(!w)return;
   pen=fit(canvas);k=canvas.width/w;
   // As wide and low as the real one. On a phone its sides leave the picture, as they do for everyone who films it.
   const tall=h>w,tale=$('.tale',canvas.parentNode),under=tale.getBoundingClientRect().bottom-canvas.getBoundingClientRect().top,foot=Math.max(h*(tall?.66:.79),tall?under+w*.54+70:0),high=tall?Math.min(w*.62,h*.36):Math.min(h*.47,w*.3,foot-under-(h<600?56:86)),wide=tall?w*.62:high*1.5,cx=w/2;near=Math.max(26,high*.115);
   t=tree.grow(w,h,k,{cx,foot,high,wide,small:tall||h<600});waiting=[];
   const ask=++asked;people(sprite(canvas.width,canvas.height,g=>{g.setTransform(k,0,0,k,0,0);crowd=g.canvas}).getContext('2d'),w,h,foot+4,tall?clamp(h*.17,110,170):clamp(h*.2,90,190)).then(()=>{if(ask===asked)paintTree(performance.now())},()=>{});
   Object.assign(pad.style,{top:foot-high*1.08+'px',height:high*1.08+'px',left:Math.max(0,cx-wide)+'px',width:Math.min(w,wide*2)+'px'});
   starry=0;if(done){for(const s of t.strings){s.lit=true;s.pts.forEach(d=>tree.glow(t,d))}for(const s of t.stars)tree.shine(t,s);starry=1}
   // A few strings are lit from the start, to show what the others will do.
   else for(const s of t.strings)if(s.pts.some(d=>Math.hypot(d.x-(cx-wide*.42),d.y-(foot-high*.36))<(tall?20:30))){s.lit=s.given=true;s.pts.forEach(d=>tree.glow(t,d))}
   say();paintTree(performance.now())
  }
  const part=()=>t?Math.min(1,t.strings.filter(s=>s.lit&&!s.given).length/t.strings.length/.86):0;
  const murmur=()=>newYear.kit.crowd.murmur(done?.4:.14+.2*part());
  // A string takes light where it was touched, and it runs on along the string.
  function touch(x,y,reach=near){
   const now=performance.now();let some=false;
   for(const s of t.strings){
    if(s.lit)continue;const i=s.pts.findIndex(d=>Math.hypot(d.x-x,d.y-y)<reach);if(i<0)continue;
    s.lit=some=true;s.pts.forEach((d,j)=>reduced?tree.glow(t,d):waiting.push([now+Math.abs(j-i)*15,d]))
   }
   for(const s of t.stars)if(!s.lit&&Math.hypot(s.x-x,s.y-y)<reach*1.5)tree.shine(t,s);
   if(some){say();murmur();if(!done&&part()>=1)finish();run()}
  }
  function finish(){
   done=true;const now=performance.now();
   for(const s of t.strings)if(!s.lit){s.lit=true;s.pts.forEach(d=>waiting.push([now+300+(1-(d.y/h))*900,d]))}
   setTimeout(()=>{if(done){for(const s of t.stars)tree.shine(t,s);starry=performance.now();say();run();light('mela');feast()}},reduced?0:1500);say()
  }
  // The feast over the tree, for those who are still there.
  function feast(){if(newYear.at()!=='mela')return;murmur();newYear.kit.crowd.cheer();sky.light(w*.24,h*.2,.3);sky.show(16)}
  function say(){
   again.hidden=!(done&&starry);const p=Math.min(99,Math.round(part()*100));
   note.textContent=done?'Every light is on. Tap the sky for more fireworks.':p?p+'% lit. Keep going.':'Run your finger over the dark branches.';
   pad.style.touchAction=done?'auto':'none';pad.disabled=done
  }
  function paintTree(now){
   if(!pen||!t)return;
   for(let i=waiting.length;i--;)if(waiting[i][0]<=now){tree.glow(t,waiting[i][1]);waiting.splice(i,1)}
   const share=t.on/t.dabs.length;pen.setTransform(k,0,0,k,0,0);pen.globalCompositeOperation='source-over';pen.clearRect(0,0,w,h);
   // The night is darker as long as the tree is.
   if(share<1){pen.fillStyle='rgba(1,3,16,'+.66*(1-share)+')';pen.fillRect(0,0,w,h)}
   if(t.on)tree.aura(pen,t,share);
   pen.setTransform(1,0,0,1,0,0);pen.drawImage(t.dark,0,0);pen.globalCompositeOperation='lighter';pen.drawImage(t.lamps,0,0);pen.setTransform(k,0,0,k,0,0);
   if(!reduced&&t.on)for(let i=0;i<170;i++){const d=t.dabs[(i*197+(now/420|0)*353)%t.dabs.length];if(d.lit){const r=d.r*3.4;pen.globalAlpha=.8*Math.abs(Math.sin(now/420*Math.PI+0.01));pen.drawImage(tree.spark,d.x-r,d.y-r,r*2,r*2)}}
   pen.globalAlpha=1;if(starry)tree.crownStar(pen,t,starry===1||reduced?1:Math.min(1,(now-starry)/500),reduced?0:now);
   pen.globalCompositeOperation='source-over';if(crowd){pen.setTransform(1,0,0,1,0,0);pen.drawImage(crowd,0,0)}
  }
  const shown=()=>eve&&newYear.at()==='mela'&&!document.hidden;
  function frame(now){running=0;if(!shown())return;paintTree(now);run()}
  function run(){if(running)return;if(reduced)return paintTree(performance.now());running=requestAnimationFrame(frame)}
  // From one place of the finger to the next, so that a quick stroke leaves no gaps.
  const at=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  pad.onpointerdown=e=>{down=at(e);pad.setPointerCapture(e.pointerId);touch(...down)};
  pad.onpointermove=e=>{if(!down)return;const [x,y]=at(e),n=Math.ceil(Math.hypot(x-down[0],y-down[1])/18);for(let i=1;i<=n;i++)touch(down[0]+(x-down[0])*i/n,down[1]+(y-down[1])*i/n);down=[x,y]};
  pad.onlostpointercapture=()=>down=null;
  pad.onclick=e=>{if(e.detail)return;const r=pad.getBoundingClientRect(),c=canvas.getBoundingClientRect();for(let y=0;y<=1;y+=.1)touch(r.left-c.left+r.width*(slice+.5)/8,r.top-c.top+r.height*y,r.width/14);slice=(slice+1)%8};
  canvas.parentNode.addEventListener('click',e=>{if(done&&!e.target.closest('button,a'))sky.light(e.clientX,Math.min(e.clientY,innerHeight*.4))});
  again.onclick=()=>{done=false;size();murmur();run()};
  acts.mela={size,come(){newYear.kit.ground();if(!w)size();murmur();if(done&&starry)sky.show(5);run()},leave(){newYear.kit.crowd.hush()}}
 })();

 // ---- The giant wheel, with the song and the voices of the crowd and no other sound. A swipe or a push sets it turning, and its bulbs come on as it goes round. It slows down by itself, like a heavy thing.
 newYear.wheel=(()=>{
  const canvas=$('#ride'),note=$('#wheelNote'),push=$('#push'),ROUND=Math.PI*2,NEED=ROUND*1.6;
  let pen,w=0,h=0,u=1,x=0,y=0,turn=.1,speed=0,far=0,level=lit.has('wheel')?1:0,sway=0,swing=0,drag=null,running=0,last=0,said='';
  function size(){
   w=canvas.clientWidth;h=canvas.clientHeight;if(!w)return;pen=fit(canvas);
   const wide=w>h,tale=$('.tale',canvas.parentNode),top=wide?h*(h<600?.03:.075):tale.offsetTop+tale.offsetHeight+h*.02,foot=wide?h*.93:$('.deeds',canvas.parentNode).offsetTop-14,room=wide?w*.52:w*1.02;
   u=Math.min(room/22.8,(foot-top)/24.8);x=wide?w*.69:w/2;y=top+(foot-top-24.8*u)*(wide?1:.55)+10.4*u;draw(performance.now())
  }
  function draw(now){
   if(!pen||u<=0||!wheel.ready())return;pen.clearRect(0,0,w,h);
   const ground=y+14.1*u,g=pen.createRadialGradient(x,ground,0,x,ground,13*u);
   // Its light on the wet sand.
   g.addColorStop(0,'rgba(255,176,92,'+(.1+.34*level)+')');g.addColorStop(1,'rgba(255,140,60,0)');pen.save();pen.translate(0,ground);pen.scale(1,.2);pen.translate(0,-ground);pen.fillStyle=g;pen.fillRect(x-13*u,ground-13*u,26*u,26*u);pen.restore();
   wheel.paint(pen,x,y,u,turn,level,sway,now)
  }
  function say(){
   const text=level>=1?'Every light is on. Keep it turning.':level?Math.floor(level*100)+'% lit. Push it again.':'Swipe to spin it. The lights come on as it turns.';if(text!==said){said=text;note.textContent=text}
  }
  function gone(by){
   turn+=by;if(level>=1)return;far+=Math.abs(by);level=Math.min(1,far/NEED);   if(level>=1){newYear.kit.crowd.cheer();sky.light(w*.3,undefined,0);sky.light(w*.75,undefined,0);light('wheel')}say()
  }
  function frame(now){
   running=0;if(!eve||document.hidden||newYear.at()!=='wheel')return;
   const dt=Math.min(.05,(now-last)/1000);last=now;const before=speed;
   if(!drag){speed*=Math.exp(-dt*.32);if(level>=1&&Math.abs(speed)<.14)speed=speed<0?-.14:.14;if(Math.abs(speed)>.003)gone(speed*dt);else speed=0}
   // The cabins lag behind, then swing back.
   swing+=(-(speed-before)*5.2-sway*7-swing*1.6)*dt;sway=clamp(sway+swing*dt,-.5,.5);
   draw(now);if(drag||speed||Math.abs(sway)>.002||Math.abs(swing)>.002||level>0)go()
  }
  const go=()=>{if(!running&&!reduced){last=performance.now();running=requestAnimationFrame(frame)}};
  const at=e=>{const r=canvas.getBoundingClientRect();return Math.atan2(e.clientY-r.top-y,e.clientX-r.left-x)};
  canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-x,e.clientY-r.top-y)>12.5*u)return;drag={a:at(e),t:e.timeStamp};speed=0;canvas.setPointerCapture(e.pointerId);go()};
  canvas.onpointermove=e=>{
   if(!drag)return;const a=at(e),by=((a-drag.a+Math.PI*3)%ROUND)-Math.PI,dt=Math.max(4,e.timeStamp-drag.t)/1000;drag={a,t:e.timeStamp};
   const now=clamp(by/dt,-3.4,3.4);swing-=(now-speed)*.12;speed=speed*.6+now*.4;gone(by);if(reduced)draw(1)
  };
  canvas.onlostpointercapture=()=>{drag=null;if(reduced)speed=0;else go()};
  push.onclick=()=>{
   if(reduced){gone(ROUND*.45);draw(1);return}
   speed=clamp(speed+(speed<0?-1.5:1.5),-3.2,3.2);swing-=.35;go()
  };
  acts.wheel={size,leave(){newYear.kit.crowd.hush()},come(){newYear.kit.crowd.murmur(.3);if(lit.has('wheel'))level=1;wheel.load().then(()=>{size();go()},()=>{});say()}};
  return {ready:()=>wheel.ready()&&!!w,turn:()=>turn,lights:()=>level,centre:()=>({x,y,r:10*u})}
 })();

 // ---- The world clock: the Earth as the sun lights it at this moment, always turning, and twenty places in the order in which
 // midnight reaches them. A tap on one opens it: its picture, a pencil sketch that turns into the photo, its time by the second, its special and live videos from there.
 newYear.world=(()=>{
  const list=[
   ['Kiritimati','Kiribati','Pacific/Kiritimati',1.87,-157.4,'The first midnight on Earth, on an island in the middle of the Pacific.'],
   ['Auckland','New Zealand','Pacific/Auckland',-36.85,174.76,'The first big city. Fireworks burst from the Sky Tower.'],
   ['Sydney','Australia','Australia/Sydney',-33.87,151.21,'Fireworks pour off the Harbour Bridge beside the Opera House.'],
   ['Tokyo','Japan','Asia/Tokyo',35.68,139.69,'108 temple bells ring to let the old year go.'],
   ['Singapore','','Asia/Singapore',1.35,103.82,'The whole of Marina Bay turns to the sky at twelve.'],
   ['Bangkok','Thailand','Asia/Bangkok',13.75,100.5,'Fireworks rise from boats on the Chao Phraya, the river of kings.'],
   ['Kerala','India','Asia/Kolkata',9.97,76.24,'Fort Kochi burns the Pappanji, the old year made of straw.'],
   ['Dubai','UAE','Asia/Dubai',25.2,55.27,'Fireworks climb the Burj Khalifa, the tallest tower in the world.'],
   ['Doha','Qatar','Asia/Qatar',25.29,51.53,'Lights and fireworks run along Lusail Boulevard.'],
   ['Istanbul','Türkiye','Europe/Istanbul',41.01,28.98,'Two continents see the same fireworks over the Bosphorus.'],
   ['Cape Town','South Africa','Africa/Johannesburg',-33.92,18.42,'A summer midnight at the Waterfront, below Table Mountain.'],
   ['Berlin','Germany','Europe/Berlin',52.52,13.4,'Rockets rise from every street around the Brandenburg Gate.'],
   ['Paris','France','Europe/Paris',48.86,2.35,'The countdown shines on the Arc de Triomphe, over the Champs-Élysées.'],
   ['Madrid','Spain','Europe/Madrid',40.42,-3.7,'Twelve grapes, one with every bell on the Puerta del Sol.'],
   ['London','United Kingdom','Europe/London',51.5,-.12,'Big Ben strikes twelve and the sky over the Thames answers.'],
   ['Rio de Janeiro','Brazil','America/Sao_Paulo',-22.9,-43.2,'Seven waves to jump for luck, all in white, at Copacabana.'],
   ['New York City','USA','America/New_York',40.71,-74,'The Times Square ball has come down at midnight since 1907.'],
   ['Toronto','Canada','America/Toronto',43.65,-79.38,'The CN Tower lights up over the frozen edge of the lake.'],
   ['Las Vegas','USA','America/Los_Angeles',36.17,-115.14,'Rockets from the rooftops all along the Strip.'],
   ['Honolulu','Hawaii','Pacific/Honolulu',21.3,-157.86,'One of the last midnights, with fireworks over Waikiki.']
  ].map(([name,land,zone,lat,lon,special])=>({name,land,zone,special,picture:({'Rio de Janeiro':'rio','New York City':'newyork'})[name]??name.toLowerCase().replace(' ',''),lat:lat*Math.PI/180,lon:lon*Math.PI/180}));
  // The clock on the wall of a zone, and the moment when it strikes midnight.
  const wall=(zone,t)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(t).map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)};
  for(const p of list){const utc=Date.UTC(2027,0,1);p.at=utc-(wall(p.zone,new Date(utc-36e5*12))-(utc-36e5*12))}
  const hour=(t,zone)=>new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit',hour12:true}).format(t).replace(/\s/g,'\u00a0'),day=(t,zone)=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'long',day:'numeric',month:'long'}).format(t).replace(',','');
  const span=ms=>{const min=Math.ceil(ms/6e4),d=Math.floor(min/1440);return d?d+(d===1?' day':' days'):[Math.floor(min/60)+' h',min%60+' min'].filter(x=>x[0]!=='0').join(' ')};
  const strip=$('#cities'),box=$('#globe'),canvas=$('canvas',box),note=$('#worldNote'),at=(p,kind)=>'assets/newyear/places/'+kind+'-'+p.picture+'.webp';
  strip.innerHTML=list.map((p,i)=>'<button class="city" tabindex="'+(i?-1:0)+'"><img src="'+at(p,'at')+'" width="240" height="160" alt="" loading="lazy" decoding="async"><b>'+p.name+'</b><span></span></button>').join('');
  box.insertAdjacentHTML('beforeend',list.map(p=>'<button class="pin" data-city="'+p.name+'" tabindex="-1" aria-label="'+p.name+'"></button>').join(''));
  const cards=$$('.city',strip),pins=$$('.pin',box);let here=-1,view=[1.33,.17],goal=null,running=0,w=0,gl=null,uniform,made=false,beat=0,last=0;
  const midnight=(p,now)=>{const left=p.at-now;return left<=0?'2027 is already here':p.at===+MIDNIGHT?'Same midnight as yours, in '+span(left):'New Year in '+span(left)+', at '+hour(p.at)+' your time'+(new Date(p.at)>=MIDNIGHT?', 1\u00a0Jan':'')};
  function words(){
   const now=Date.now();
   list.forEach((p,i)=>{const t=hour(now,p.zone),e=$('span',cards[i]);if(e.textContent!==t)e.textContent=t;for(const c of [cards[i],pins[i]])c.classList.toggle('new',p.at<=now)});
   if(here>=0&&$('#placeTime')){const p=list[here];$('#placeTime').textContent=new Intl.DateTimeFormat('en-US',{timeZone:p.zone,hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}).format(now).replace(/\s/g,'\u00a0');$('#placeDay').textContent=day(now,p.zone);const text=midnight(p,now);if($('#placeThen').textContent!==text)$('#placeThen').textContent=text}
   const n=list.filter(p=>p.at<=now).length,text=n===list.length?'It is 2027 everywhere.':n?'2027 has reached '+n+' of '+list.length+' places.':'Kiritimati sees 2027 first, in '+span(list[0].at-now)+'.';if(note.textContent!==text)note.textContent=text
  }
  // Where the sun stands above the Earth: latitude and longitude, in radians.
  function sun(t=Date.now()){
   const r=Math.PI/180,n=t/864e5-10957.5,g=(357.528+.9856003*n)*r,l=(280.46+.9856474*n+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r;
   return [Math.asin(Math.sin(e)*Math.sin(l)),Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))-(280.46061837+360.98564736629*n)*r]
  }
  const point=(lat,lon)=>[Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const FRAGMENT=`precision highp float;uniform sampler2D day,night;uniform float size;uniform vec3 sun;uniform vec2 view;
void main(){
 vec2 p=(gl_FragCoord.xy*2.-size)/size*1.14;float r=length(p),cl=cos(view.y),sl=sin(view.y),co=cos(view.x),so=sin(view.x);
 vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));if(r>1.)n=vec3(p/r,0.);
 vec3 q=vec3(n.x,n.y*cl+n.z*sl,n.z*cl-n.y*sl),e=vec3(q.x*co+q.z*so,q.y,q.z*co-q.x*so);
 float l=dot(e,sun),lit=smoothstep(-.35,.6,l),soft=2.4/size;
 float halo=.62*exp(-max(r-1.,0.)*17.)*(.22+.78*lit)*smoothstep(1.14,1.05,r);vec4 air=vec4(vec3(.36,.6,1.)*halo,halo);
 vec2 uv=vec2(atan(e.x,e.z)/6.28318531+.5,.5-asin(clamp(e.y,-1.,1.))/3.14159265);
 vec3 d=texture2D(day,uv).rgb,k=texture2D(night,uv).rgb;float f=smoothstep(-.09,.17,l),sea=smoothstep(.02,.1,d.b-d.r);
 vec3 to=vec3(so*cl,sl,co*cl),half_=normalize(sun+to);
 vec3 c=mix(k+vec3(.012,.026,.075)*(.4+.6*n.z),d*(.12+1.35*pow(max(l,0.),.62)),f)+vec3(1.,.42,.12)*exp(-l*l*150.)*.05*(.3+d.r*2.)+vec3(1.,.86,.66)*pow(max(dot(e,half_),0.),90.)*sea*.3*f*smoothstep(.0,.35,l);
 c+=vec3(.26,.52,1.)*pow(1.-n.z,2.6)*(.16+.7*lit);
 float in_=1.-smoothstep(1.-soft,1.+soft,r);gl_FragColor=mix(air,vec4(c,1.),in_);
}`;
  async function make(){
   if(made)return;made=true;
   try{
    gl=canvas.getContext('webgl',{premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)throw new Error('no WebGL');
    const [d,k]=await Promise.all([photo('earth-day'),photo('earth-night')]),part=(kind,text)=>{const s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s},line=gl.createProgram();
    gl.attachShader(line,part(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(line,part(gl.FRAGMENT_SHADER,FRAGMENT));gl.linkProgram(line);gl.useProgram(line);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(line,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(line,'a'),2,gl.FLOAT,false,0,0);
    [d,k].forEach((picture,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,picture);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)});
    uniform=Object.fromEntries(['day','night','size','sun','view'].map(n=>[n,gl.getUniformLocation(line,n)]));gl.uniform1i(uniform.day,0);gl.uniform1i(uniform.night,1);box.classList.add('drawn');draw()
   }catch{
    // Without the globe the cities still tell the time.
    gl=uniform=null;box.classList.remove('drawn');if(!canvas.isConnected)return;setTimeout(()=>made=false,4000)
   }
  }
  // The phone took the picture away while the page was in the background: make it again.
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();uniform=null;box.classList.remove('drawn')});canvas.addEventListener('webglcontextrestored',()=>{made=false;make()});
  function size(){w=box.clientWidth;if(!w)return;const n=Math.round(w*Math.min(2,devicePixelRatio||1));if(canvas.width!==n)canvas.width=canvas.height=n;draw()}
  function draw(){
   const [lon,lat]=view,co=Math.cos(lat),si=Math.sin(lat),R=w/2/1.14;
   if(uniform){gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(uniform.size,canvas.width);gl.uniform2f(uniform.view,lon,lat);gl.uniform3f(uniform.sun,...point(...sun()));gl.drawArrays(gl.TRIANGLES,0,3)}
   list.forEach((p,i)=>{const [x,y,z]=point(p.lat,p.lon-lon),b=y*co-z*si,c=z*co+y*si;pins[i].style.transform='translate('+(w/2+x*R).toFixed(1)+'px,'+(w/2-b*R).toFixed(1)+'px)';pins[i].classList.toggle('far',c<.12)})
  }
  // Once around in a little more than a minute, eastwards like the real one. To a chosen place it turns at once.
  function frame(now){
   running=0;if(newYear.at()!=='world'||document.hidden)return;const dt=Math.min(80,now-last);if(dt<24)return spin();last=now;
   if(goal){const x=goal[0]-view[0],y=goal[1]-view[1],k=1-Math.exp(-dt/130);if(Math.abs(x)+Math.abs(y)<.004)goal=null;else view=[view[0]+x*k,view[1]+y*k]}
   else if(!drag&&!pop.open)view=[view[0]-dt*.000088,view[1]+(.17-view[1])*Math.min(1,dt*.0004)];
   draw();spin()
  }
  const spin=()=>{if(!running&&!reduced)running=requestAnimationFrame(frame)};
  const focus=i=>{cards.forEach((c,j)=>c.tabIndex=j===i?0:-1);cards[i].focus({preventScroll:true});cards[i].scrollIntoView({block:'nearest',inline:'center',behavior:reduced?'instant':'smooth'})};
  // A place opens over the page. The arrows beside its name go on to the next midnight and back.
  function open(name){
   const n=list.length,i=typeof name==='string'?list.findIndex(p=>p.name===name):(name+n)%n;if(i<0)return;const p=list[here=i],first=!pop.open||!pop.classList.contains('cityView');
   let by=(p.lon-view[0])%(Math.PI*2);if(by>Math.PI)by-=Math.PI*2;if(by<-Math.PI)by+=Math.PI*2;goal=[view[0]+by,p.lat*.6];if(reduced){view=goal;goal=null;draw()}
   const kept=!first&&document.activeElement?.id;
   dialog('<span class="view" style="--sketch:url('+at(p,'sk')+')"><img src="'+at(p,'cal')+'" width="1240" height="992" alt="" decoding="async"></span><button id="backPlace" class="turn" aria-label="'+list[(i+n-1)%n].name+'">'+ARROW+'</button><button id="onPlace" class="turn" aria-label="'+list[(i+1)%n].name+'">'+ARROW+'</button><h2>'+p.name+(p.land?'<small>'+p.land+'</small>':'')+'</h2><p class="now"><b id="placeTime"></b><span id="placeDay"></span></p><p id="placeThen"></p><p class="special">'+p.special+'</p><a id="live" class="button" target="_blank" rel="noopener noreferrer">See live videos</a><p class="small">From '+p.name+', on YouTube</p>','cityView');
   // Around midnight the videos of its New Year, on other days what its cameras show now. Nobody films in Kiritimati all day.
   const near=Math.abs(p.at-Date.now())<432e5,quiet=p.name==='Kiritimati'&&!near;if(quiet)$('#live').textContent='See videos';
   $('#live').href='https://www.youtube.com/results?'+new URLSearchParams({search_query:p.name+(p.land&&p.land!==p.name?' '+p.land:'')+(near?' New Year 2027 live':quiet?' island':' live camera'),...quiet?{}:{sp:'EgJAAQ=='}});
   // Emaar, who built the Burj Khalifa, count down and show the fireworks live on a page of their own.
   if(p.name==='Dubai'&&Date.now()<Date.UTC(2027,0,1,2)){$('#live').textContent='Watch live from Burj Khalifa';$('#live').href='https://mydubainewyear.emaar.com/';$('.small',pop).textContent='Emaar’s official page. Live from '+new Date(Date.UTC(2026,11,31,17)).toLocaleString('en-GB',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true}).replace(/\s([ap]m)/i,(_,m)=>'\u00a0'+m.toUpperCase()).replace(' at ',', ')+' your time'}
   $('#backPlace').onclick=()=>open(here-1);$('#onPlace').onclick=()=>open(here+1);words();if(kept&&$('#'+kept))$('#'+kept).focus();
   if(first){const after=()=>{if(pop.open)return;pop.removeEventListener('close',after);const k=here;here=-1;if(newYear.at()==='world')focus(k)};pop.addEventListener('close',after)}
  }
  const ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg>';
  pop.addEventListener('keydown',e=>{const by={ArrowRight:1,ArrowLeft:-1}[e.key];if(by&&pop.classList.contains('cityView')&&here>=0){e.preventDefault();open(here+by)}});
  // A swipe over the picture does the same.
  let from=null;modal.addEventListener('pointerdown',e=>from=pop.classList.contains('cityView')?[e.clientX,e.clientY]:null);modal.addEventListener('pointerup',e=>{if(!from)return;const x=e.clientX-from[0],y=e.clientY-from[1];from=null;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.6)open(here+(x<0?1:-1))});
  cards.forEach((c,i)=>c.onclick=()=>open(i));pins.forEach((c,i)=>c.onclick=()=>open(i));
  strip.onkeydown=e=>{const i=cards.indexOf(document.activeElement),by={ArrowRight:1,ArrowLeft:-1}[e.key];if(by&&i>=0){e.preventDefault();focus((i+by+list.length)%list.length)}};
  // The finger turns it, from a place as well: only a tap opens that.
  let drag=null;const loose=()=>drag=null;box.onpointerdown=e=>{goal=null;drag={x:e.clientX,from:view[0]}};box.onlostpointercapture=box.onpointerup=box.onpointercancel=loose;
  box.onpointermove=e=>{if(!drag||!e.buttons||!drag.moved&&Math.abs(e.clientX-drag.x)<6)return;if(!drag.moved){drag.moved=true;box.setPointerCapture(e.pointerId)}view[0]=drag.from-(e.clientX-drag.x)/(w/2.4);draw()};
  acts.world={size,come(){
   words();if(!come.once){come.once=true;
    // It opens on the side where midnight comes next in the last hours of the year, before that on the visitor's own.
    const now=Date.now(),mine=list.findIndex(p=>p.at===+MIDNIGHT);let first=list.findIndex(p=>p.at>now);if(first<0||now<list[0].at-432e5)first=mine<0?6:mine;view=[list[first].lon+.35,.17];const c=cards[first];if(strip.scrollWidth>strip.clientWidth)strip.scrollLeft=c.offsetLeft-(strip.clientWidth-c.offsetWidth)/2}
   size();make();spin();clearInterval(beat);beat=setInterval(()=>{words();if(reduced&&new Date().getSeconds()%20===0)draw()},1000)
  },leave(){clearInterval(beat)}};const come={};
  return {open,turn:()=>view[0],order:()=>list.map(p=>p.name),ready:()=>!!uniform,sunlit:name=>{const p=list.find(p=>p.name===name);return dot(point(p.lat,p.lon),point(...sun()))>0},picture:()=>{const c=document.createElement('canvas');c.width=c.height=canvas.width;c.getContext('2d').drawImage(canvas,0,0);return c}}
 })();

 // ---- The Pappanji, the old man of straw who stands for the year that ends. He burns from the feet up, with every note that was pinned on him,
 // on the beach of Fort Kochi, with fireworks behind him. There are two of him, and they take turns.
 (()=>{
  const canvas=$('#effigy'),body=$('#straw'),note=$('#fireNote'),slips=$('#slips'),own=$('#own'),feed=$('#feed'),undo=$('#unpin'),page=canvas.parentNode;
  const W=300,H=416,CW=450,CH=624,spark=glowing('255,150,50','255,240,190'),ember=glowing('255,90,30','255,190,90');
  // Where notes hold on each of them: not on his face, not on the board, and on his beard only when the rest is full.
  const men=[{name:'pappanji-robe',bones:'bones-robe',body:[52,132,250,346],face:[84,0,186,112],beard:[108,112,186,192]},{name:'pappanji',bones:'bones',body:[8,122,292,350],face:[84,0,208,110],beard:[112,108,190,196]}];
  let who=0,pinned=[],pen,w=0,h=0,k=1,figure,bones,spots=[],fell=0,man,cinder,when,order,shape,state='whole',burnt=0,lasted=0,scorched=9,fuel=0,flames=[],running=0,last=0,box={x:0,y:0,s:1,c:0},behind=null,before=null,scene='',asked=0,next=0,popped=0;
  function changed(){dress();say();draw()}
  function write(){
   const text=own.value.trim().replace(/\s+/g,' ');own.value='';if(!text||pinned.some(t=>t.toLowerCase()===text.toLowerCase()))return;
   pinned.push(text);sound(1.1);popped=performance.now();changed();if(!reduced)go()
  }
  undo.onclick=()=>{pinned.pop();changed();if(!pinned.length)own.focus({preventScroll:true})};
  own.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();write()}};$('#pin').onclick=()=>{write();own.focus({preventScroll:true})};
  // Places for notes, each one as far as it can be from those before.
  function place(){
   const {body:[x0,y0,x1,y1],face,beard}=men[who],rnd=dots(77),pic=sprite(W,H,g=>g.drawImage(figure,0,0,W,H)).getContext('2d').getImageData(0,0,W,H).data,on=(x,y)=>pic[(Math.round(y)*W+Math.round(x))*4+3]>200,inside=([a,b,c,d],x,y,m=0)=>x>a-m&&x<c+m&&y>b-m&&y<d+m;
   spots=[];for(let n=0;n<64;n++){let best=null,far=-1;for(let i=0;i<60;i++){const x=x0+rnd()*(x1-x0),y=y0+rnd()*(y1-y0);if(!on(x,y)||!on(x-11,y)||!on(x+11,y)||inside(face,x,y,14)||n<14&&inside(beard,x,y,6))continue;const d=Math.min(1e4,...spots.map(p=>(p[0]-x)**2+((p[1]-y)*1.5)**2));if(d>far){far=d;best=[x,y,rnd()*.36-.18]}}if(best)spots.push(best)}
  }
  // His picture, with the notes pinned on it. The more there are, the smaller they get.
  function dress(){
   if(!figure)return;const q=2.6,size=clamp(1.16-pinned.length*.045,.5,1);
   man=sprite(W*q,H*q,g=>{
    g.scale(q,q);g.drawImage(figure,0,0,W,H);
    pinned.forEach((text,i)=>{
     const [x,y,t]=spots[i%spots.length],turn=Math.floor(i/spots.length);g.save();g.translate(x+turn*7%19,y+turn*5%13);g.rotate(t);g.scale(size,size);g.shadowColor='#0007';g.shadowBlur=7;g.shadowOffsetY=3;g.fillStyle=['#fff3c4','#ffd9cf','#d9f0e6','#dfe6ff'][i%4];g.fillRect(-37,-20,74,42);g.shadowColor='transparent';g.fillStyle='#d0392e';g.beginPath();g.arc(0,-16,3.4,0,7);g.fill();
     g.fillStyle='#2b1a3a';g.textAlign='center';g.textBaseline='middle';const gaps=[...text].map((c,i)=>c===' '?i:-1).filter(i=>i>0),cut=text.length>9&&gaps.length?gaps.sort((a,b)=>Math.abs(a-text.length/2)-Math.abs(b-text.length/2))[0]:-1,lines=cut>0?[text.slice(0,cut),text.slice(cut+1)]:[text];lines.forEach((l,j)=>{g.font='700 13px Yomogi';const wide=g.measureText(l).width;if(wide>66)g.font='700 '+13*66/wide+'px Yomogi';g.fillText(l,0,3+(j-(lines.length-1)/2)*14)});g.restore()
    })
   })
  }
  // The fire eats that picture.
  function fuse(){
   const rnd=dots(2026);
   // When each point burns: from the bottom to the top, in ragged tongues.
   cinder=sprite(CW,CH,g=>g.drawImage(man,0,0,CW,CH));shape=cinder.getContext('2d',{willReadFrequently:true}).getImageData(0,0,CW,CH);when=new Float32Array(CW*CH);
   const grid=Array.from({length:3},(_,o)=>{const n=8<<o;return {n,v:Float32Array.from({length:(n+2)*(n*2+2)},()=>rnd())}}),smooth=(o,x,y)=>{const {n,v}=grid[o],a=x/CW*n,b=y/CW*n,i=a|0,j=b|0,u=a-i,t=b-j,s=n+2;return (v[j*s+i]*(1-u)+v[j*s+i+1]*u)*(1-t)+(v[(j+1)*s+i]*(1-u)+v[(j+1)*s+i+1]*u)*t};
   order=[];for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const i=y*CW+x;when[i]=(1-y/CH)*.72+(smooth(0,x,y)*.55+smooth(1,x,y)*.3+smooth(2,x,y)*.15)*.42;if(shape.data[i*4+3]>120&&(x+y)%5===0)order.push(i)}
   order.sort((a,b)=>when[a]-when[b])
  }
  function size(){
   w=canvas.clientWidth;h=canvas.clientHeight;if(!w)return;pen=fit(canvas);k=canvas.width/w;
   // He stands between the words above and the notes below. On wide screens all that is beside him.
   const away=slips.hidden;slips.hidden=false;const beside=w>h&&h<=600,wide=w>h&&!beside,tale=$('.tale',page),foot=beside?h*.86:wide?h*.85:slips.offsetTop-10,head=beside?h*.24:wide?h*.1:tale.offsetTop+(h>w?tale.offsetHeight+10:h*.15);slips.hidden=away;
   const s=Math.min((foot-head)/(H-14),w*1.02/W),c=wide?w*.69:w/2;box={s,c,x:c-W*s/2,y:foot-H*s};Object.assign(body.style,{left:box.x+'px',top:box.y+'px',width:W*s+'px',height:H*s+'px'});
   // On a phone the view comes nearer when the fire is lit, into the room that the field for notes leaves.
   const room=h>w?clamp(feed.parentNode.offsetTop-14-foot,0,90):0;page.style.setProperty('--foot',foot+'px');page.style.setProperty('--drop',room+'px');page.style.setProperty('--near',1+room/(foot-head));
   // Behind him the beach of Fort Kochi: the nets with their lamps, the sea, the port on the other side. Before him the crowd.
   const tall=h>w,ask=++asked,name=tall?'fort-tall':'fort',shore=tall?.52:.71;
   photo(name).then(p=>{if(ask!==asked)return;scene=name;behind=sprite(canvas.width,canvas.height,g=>{
    g.setTransform(k,0,0,k,0,0);const a=p.naturalWidth/p.naturalHeight,D=Math.min(w*(tall?1.12:1.3),Math.max(w*1.02,(foot-head)*.62*a/shore)),T=D/a,x=-(D-w)*(tall?.5:.3),y=foot-(foot-head)*.085-T*shore;
    const air=g.createRadialGradient(w*.5,y+T*shore*.82,0,w*.5,y+T*shore*.82,D*.6);air.addColorStop(0,'rgba(214,128,88,.34)');air.addColorStop(.5,'rgba(120,84,130,.16)');air.addColorStop(1,'rgba(60,60,140,0)');g.fillStyle=air;g.fillRect(0,0,w,h);
    g.fillStyle='#130c12';g.fillRect(0,y+T-2,w,h);g.drawImage(p,x,y,D,T);
    if(wide){const l=g.createLinearGradient(0,0,w*.48,0);l.addColorStop(0,'rgba(4,8,34,.62)');l.addColorStop(.6,'rgba(4,8,34,.4)');l.addColorStop(1,'rgba(4,8,34,0)');g.fillStyle=l;g.fillRect(0,0,w*.48,h)}
   });draw()},()=>{});
   people(sprite(canvas.width,canvas.height,g=>{g.setTransform(k,0,0,k,0,0);g.beginPath();g.rect(0,0,w,h);g.clip();if(ask===asked)before=g.canvas}).getContext('2d'),w,h,foot+(foot-head)*.045,clamp((foot-head)*.24,64,130)).then(()=>{if(ask===asked)draw()},()=>{});
   draw()
  }
  // What is left of him: gone, glowing at the edge, black behind it.
  // The edge of the fire creeps on by about a dot at a time; it need not be drawn anew more often.
  function scorch(){
   if(burnt>=scorched&&burnt-scorched<.0022)return;scorched=burnt;
   const out=new ImageData(new Uint8ClampedArray(shape.data),CW,CH),d=out.data;
   for(let i=0;i<when.length;i++){
    const j=i*4;if(!d[j+3])continue;const t=when[i]-burnt;
    if(t<0)d[j+3]=0;else if(t<.018){d[j]=255;d[j+1]=236-t*6000;d[j+2]=150-t*7000}else if(t<.05){const u=(t-.018)/.032;d[j]=255-u*215;d[j+1]=110-u*92;d[j+2]=24}else if(t<.17){const u=.2+(t-.05)/.12*.8;d[j]*=u;d[j+1]*=u*.96;d[j+2]*=u*.92}
   }
   cinder.getContext('2d').putImageData(out,0,0)
  }
  // The light of the fire on the sand, fading out on every side.
  function gleam(g,hot){const {c,y,s}=box;g.save();g.translate(c,y+H*s*.965+26*s);g.scale(1,.3);const l=g.createRadialGradient(0,0,0,0,0,W*s*1.3);l.addColorStop(0,'rgba(255,130,40,'+.3*hot+')');l.addColorStop(1,'rgba(255,100,30,0)');g.fillStyle=l;g.fillRect(-w,-h*4,w*3,h*8);g.restore()}
  function draw(){
   if(!pen)return;const {x,y,s}=box,ground=y+H*s*.965;pen.setTransform(k,0,0,k,0,0);pen.globalCompositeOperation='source-over';pen.globalAlpha=1;pen.clearRect(0,0,w,h);if(behind)pen.drawImage(behind,0,0,w,h);
   if(!man){if(before)pen.drawImage(before,0,0,w,h);return}
   const hot=state==='burning'?Math.min(1,.45+burnt):0;
   pen.fillStyle='#0207186b';pen.beginPath();pen.ellipse(box.c,ground-3,W*s*.46,10*s+3,0,0,7);pen.fill();
   if(hot){const g=pen.createRadialGradient(box.c,ground-90*s,0,box.c,ground-90*s,W*s*1.5);g.addColorStop(0,'rgba(255,140,50,'+.42*hot+')');g.addColorStop(1,'rgba(255,100,30,0)');pen.fillStyle=g;pen.fillRect(0,0,w,h)}
   if(state==='gone'){pen.fillStyle='#17121b';pen.beginPath();pen.ellipse(box.c,ground-7*s,W*s*.36,15*s,0,Math.PI,0);pen.ellipse(box.c,ground-7*s,W*s*.36,7*s,0,0,Math.PI);pen.fill();pen.globalCompositeOperation='lighter';const rnd=dots(5);for(let i=0;i<26;i++){const r=(5+rnd()*13)*s;pen.globalAlpha=.3+rnd()*.5;pen.drawImage(ember,box.c+(rnd()-.5)*W*s*.6-r,ground-(6+rnd()*11)*s-r,r*2,r*2)}pen.globalAlpha=1}
   else if(state==='whole'){const q=clamp((performance.now()-popped)/200),u=reduced?1:1+.02*Math.sin(q*Math.PI);pen.drawImage(man,x-W*s*(u-1)/2,y-H*s*(u-1),W*s*u,H*s*u)}
   else{
    // Where the cloth is gone, the bamboo that held him up still glows.
    const line=H*(1-(burnt-.2)/.72);if(bones&&line<H){pen.save();pen.beginPath();pen.rect(x,y+Math.max(0,line)*s,W*s,H*s);pen.clip();pen.drawImage(bones,x,y,W*s,H*s);pen.restore()}
    scorch();pen.drawImage(cinder,x,y,W*s,H*s)
   }
   if(state==='gone'&&bones&&fell<1){const u=fell**2.2;pen.save();pen.translate(x+W*s/2,ground);pen.rotate(u*.42);pen.scale(1,1-u*.9);pen.globalAlpha=Math.min(1,(1-fell)*3);pen.drawImage(bones,-W*s/2,-H*s*.965,W*s,H*s);pen.restore()}
   if(before){pen.drawImage(before,0,0,w,h);if(hot){pen.globalCompositeOperation='lighter';gleam(pen,hot)}}
   pen.globalCompositeOperation='lighter';
   for(const f of flames){const u=f.age/f.life,r=f.r*s*(f.dust?1:1-u*.7);pen.globalAlpha=(f.dust?1-u:Math.min(1,u*7)*(1-u)**.8*.62);pen.drawImage(u<.4||f.dust?spark:ember,f.x-r,f.y-r*1.25,r*2,r*2.5)}
   pen.globalAlpha=1;pen.globalCompositeOperation='source-over'
  }
  function front(){const at=order[Math.min(order.length-1,Math.max(0,from()+Math.random()*order.length*.05|0))];return [box.x+(at%CW)*W/CW*box.s,box.y+(at/CW|0)*H/CH*box.s]}
  function from(){let a=0,b=order.length;while(a<b){const m=a+b>>1;when[order[m]]<burnt?a=m+1:b=m}return a}
  function frame(now){
   running=0;const dt=clamp((now-last)/1000,0,.12);last=now;if(!eve||document.hidden||newYear.at()!=='pappanji')return;
   if(state==='burning'){
    const gain=Math.min(fuel,dt*.09);fuel-=gain;burnt+=dt*.026+gain;lasted+=dt;if(gain&&fuel<=0)hear();
    for(let i=0;i<(burnt>=1?2:gain?15:7);i++){const [x,y]=front();flames.push({x:x+some(-7,7),y,vx:some(-9,9),vy:some(-120,-50)*(.7+box.s*.4),r:some(13,30),age:0,life:some(.4,.95)})}
    if(Math.random()<.5){const [x,y]=front();flames.push({dust:true,x,y,vx:some(-34,34),vy:some(-210,-90),r:some(1.8,4),age:0,life:some(.8,1.8)})}
    if(now>next){next=now+some(600,1200);sky.light(w*some(.08,.92),h*some(.1,.34),.32)}
    if(burnt>1.16)gone()
   }else if(state==='gone'&&fell<1){fell=Math.min(1,fell+dt/1.5);for(let i=0;i<3;i++)flames.push({dust:true,x:box.c+some(-.34,.34)*W*box.s,y:box.y+H*box.s*some(.55,.96),vx:some(-60,60),vy:some(-190,-40),r:some(1.8,4),age:0,life:some(.7,1.6)})}else if(state==='gone'&&Math.random()<.16)flames.push({dust:true,x:box.c+some(-.3,.3)*W*box.s,y:box.y+H*box.s-8,vx:some(-14,14),vy:some(-90,-30),r:some(1.6,3.2),age:0,life:some(.8,1.8)});
   for(const f of flames){f.age+=dt;f.x+=(f.vx+Math.sin(now/130+f.r)*10)*dt;f.y+=f.vy*dt}flames=flames.filter(f=>f.age<f.life);
   draw();if(state!=='whole'||flames.length||now-popped<260)go(now)
  }
  // `since`: the frame before, so that the time drawing takes is counted too.
  const go=since=>{if(!running&&!reduced){last=since||performance.now();running=requestAnimationFrame(frame)}};
  const count=n=>n+(n===1?' note':' notes');
  function say(){
   const n=pinned.length;note.textContent=state==='gone'?(n?'2026 is ash, and so '+(n>1?'are your '+count(n)+'.':'is your note.'):'2026 is ash. Make room for the new year.'):state==='burning'?'Tap him to feed the fire.':n?count(n)+' pinned. '+(n>1?'They burn':'It burns')+' with him.':'Pin on him what should go with 2026.';
   feed.textContent=state==='gone'?'Build the next one':state==='burning'?'Feed the fire':'Light the fire';slips.hidden=state!=='whole';undo.hidden=state!=='whole'||!n;page.classList.toggle('near',state!=='whole');body.hidden=state!=='burning';
   if(newYear.at?.()==='pappanji')hear()
  }
  // The crowd, the fireworks over the town, and the fire, which roars when it is fed.
  function hear(){
   const {crowd,far,fire}=newYear.kit,hot=state==='burning';crowd.murmur(hot?.6:state==='gone'?.5:.42);far(hot?.42:.22);fire.murmur(hot?fuel>0?1:.6:state==='gone'?.2:0)
  }
  // He comes with a cheer and a sky full of fireworks.
  function welcome(){newYear.kit.crowd.cheer(.8);if(reduced)newYear.kit.blast(5);else sky.show(5)}
  // Every tap makes him burn faster for a moment, and one more goes up.
  function stoke(){fuel=Math.min(.2,fuel+.045);hear();if(reduced)ring('boom',.4);else sky.light(w*some(.1,.9),h*some(.08,.3),.4);if(reduced){burnt+=.15;draw();if(burnt>1.1)gone()}}
  function gone(){state='gone';fell=reduced?1:0;burnt=0;fuel=0;say();if(reduced)draw();sky.show(14);if(reduced)newYear.kit.blast(8);newYear.kit.crowd.cheer(1);light('pappanji')}
  function dressed(){
   const {name,bones:frame}=men[who],now=who;return Promise.all([photo(name),photo(frame).catch(()=>null)]).then(([a,b])=>{if(now!==who)return;figure=a;bones=b;place();dress();draw()},()=>{})
  }
  function again(){who=(who+1)%men.length;figure=man=null;pinned=[];state='whole';flames=[];say();draw();dressed()}
  feed.onclick=()=>{if(state==='gone')return again();if(!man)return;write();if(state==='whole'){fuse();state='burning';burnt=.02;fuel=.03;lasted=0;scorched=9;next=performance.now()+400;say();ring('boom',.6,.8);go();if(reduced)draw();return}stoke()};
  body.onclick=()=>{if(state==='burning')stoke()};
  newYear.pappanji={gleam,fire:()=>[burnt,lasted],pinned:()=>pinned,who:()=>man?men[who].name:'',behind:()=>behind?scene:'',stands:()=>({left:box.x,right:box.x+W*box.s,top:box.y+14*box.s,bottom:box.y+H*box.s})};
  acts.pappanji={size,come(){newYear.kit.ground();if(!w)size();if(!figure)dressed();document.fonts.load('700 13px Yomogi').then(()=>{if(state==='whole'){dress();draw()}}).catch(()=>{});say();if(state==='whole')welcome();else go()},leave(){newYear.kit.crowd.hush()}};say()
 })();

 // ---- A lantern on its way. The view draws back: it gets smaller with the wish on it, those sent before it come into sight at its sides, and all of them drift up
 // to their places in the sky, among balloons and fireworks. The page comes back after some seconds, or at a tap; the lanterns fly on behind it.
 const flight=(()=>{
  const canvas=$('#soaring'),page=canvas.parentNode,view=$('#eve'),TINTS=[['255,214,120','214,138,28'],['250,250,255','150,160,205'],['92,140,255','22,40,140'],['255,120,104','160,28,40']];
  const glow=glowing('255,150,60','255,214,150'),ease=q=>(q=clamp(q),q<.5?4*q**3:1-(2-2*q)**3/2),mix=(a,b,q)=>a+(b-a)*q;
  let pen,w=0,h=0,crew=[],balls=[],from=0,back=0,last=0,running=0,landed=null,lamp=null,skins=null,shots=[];
  // The paper of the lantern on the page, lit, with the wish as it stood there.
  async function paper(text,wide,font){
   const [dull,bright]=await Promise.all([photo('lantern'),photo('lantern-lit')]),q=Math.min(2,720/wide,(devicePixelRatio||1)*1.2),H=wide*950/840;
   return sprite(Math.round(wide*q),Math.round(H*q),g=>{
    g.scale(q,q);g.drawImage(dull,0,0,wide,H);g.drawImage(bright,0,0,wide,H);g.font='700 '+font+'px Yomogi, cursive';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2c0f04';
    const room=wide*.66-8,lines=[''];
    for(const word of text.split(' ')){const line=lines.at(-1),more=line?line+' '+word:word;if(g.measureText(more).width<=room){lines[lines.length-1]=more;continue}if(line)lines.push('');for(const c of word){if(g.measureText(lines.at(-1)+c).width>room)lines.push('');lines[lines.length-1]+=c}}
    lines.slice(0,6).forEach((l,i)=>g.fillText(l,wide/2,H*.27+6+font*1.24*(i+.5)))
   })
  }
  // Four balloons, lit from the upper left, with the light of the lanterns at the lower right.
  const make=()=>TINTS.map(([light,dark])=>sprite(180,220,g=>{
   const body=new Path2D('M90 8C136 8 166 44 166 92C166 142 124 186 90 200C56 186 14 142 14 92C14 44 44 8 90 8Z'),skin=g.createRadialGradient(62,56,6,92,96,118);
   skin.addColorStop(0,'rgba(255,255,255,.96)');skin.addColorStop(.16,'rgba('+light+',.96)');skin.addColorStop(.62,'rgba('+light+',.9)');skin.addColorStop(1,'rgba('+dark+',.94)');g.fillStyle=skin;g.fill(body);
   g.save();g.clip(body);const low=g.createRadialGradient(138,168,4,138,168,70);low.addColorStop(0,'rgba(255,190,110,.5)');low.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=low;g.fillRect(0,0,180,220);
   g.translate(58,50);g.rotate(-.6);const shine=g.createRadialGradient(0,0,0,0,0,20);shine.addColorStop(0,'rgba(255,255,255,.9)');shine.addColorStop(1,'rgba(255,255,255,0)');g.scale(.62,1.25);g.fillStyle=shine;g.fillRect(-24,-24,48,48);g.restore();
   g.fillStyle='rgba('+dark+',1)';g.beginPath();g.moveTo(90,197);g.lineTo(82,212);g.quadraticCurveTo(90,208,98,212);g.closePath();g.fill()
  }));
  function balloon(b,now){
   const wide=b.wide,H=wide*220/180,x=b.x*w+Math.sin(now/1000*b.pace+b.p)*wide*.16,lean=Math.cos(now/1000*b.pace+b.p)*.07;
   pen.save();pen.translate(x,b.y);pen.rotate(lean);pen.globalAlpha=b.dim;pen.strokeStyle='rgba(235,230,215,.5)';pen.lineWidth=Math.max(.8,wide*.014);pen.beginPath();pen.moveTo(0,H*.46);pen.bezierCurveTo(wide*.12,H*.75,-wide*.14,H*1.02,wide*(.04-lean),H*1.36);pen.stroke();pen.drawImage(skins[b.tint],-wide/2,-H/2,wide,H);pen.restore()
  }
  // Where each lantern is after `t` seconds: first the view draws back until all are seen, then they leave for their places, which the sky keeps (newyear.js).
  function stand(l,i,t){
   const n=crew.length,mine=i===n-1,least=Math.min(w,h*.62),hold=Math.min(least*[.3,.28,.25][n-1],lamp.wide*.48),near=ease(t/2.9),start=n<3?2.7:4.6,far=ease((t-start)/(back+1.6-start));
   const size=lamp.wide*(hold/lamp.wide)**near,spread=size/hold,side=i%2?1:-1,gap=Math.min(w*.31,h*.42),X=w*mix(lamp.x/w,.5,near)+(mine?0:side*gap*spread),Y=mix(lamp.y,h*(n===3?.47:.45),near)-h*.011*t*near+(mine?0:(i?-.1:.075)*h*spread);
   const home=sky.place(l.sky),q=far,sway=Math.sin(t*.8+i*2.1)*near;
   l.x=mix(X,home.x,q)+sway*size*.1;l.y=mix(Y,home.y,q);l.wide=size*(mine?1:.88)*(home.wide/(size*(mine?1:.88)))**q;l.lean=Math.sin(t*.8+i*2.1+.9)*.055*near;l.home=q>=1
  }
  function lantern(l,now,shade){
   const {x,y,wide}=l,H=wide*950/840,r=wide*1.05,quiver=.36+.05*Math.sin(now/90+l.x)+.04*Math.sin(now/37);
   pen.save();pen.translate(x,y);pen.rotate(l.lean);pen.globalCompositeOperation='lighter';pen.globalAlpha=quiver*shade;pen.drawImage(glow,-r,H*.3-r,r*2,r*2);pen.globalCompositeOperation='source-over';pen.globalAlpha=shade;pen.drawImage(l.paper,-wide/2,-H/2,wide,H);
   pen.globalCompositeOperation='lighter';pen.globalAlpha=(quiver+.35)*shade;const f=wide*.17;pen.drawImage(glow,-f,H*.43-f,f*2,f*2);pen.restore()
  }
  function frame(now){
   running=0;if(!crew.length&&!balls.length)return clear();
   const t=(now-from)/1000,dt=Math.min(.06,(now-last)/1000);last=now;pen.clearRect(0,0,w,h);
   for(const b of balls)b.y-=b.speed*dt;balls=balls.filter(b=>b.y>-b.wide*2);for(const b of balls)if(!b.front)balloon(b,now);
   if(crew.length){crew.forEach((l,i)=>stand(l,i,t));for(const l of crew)lantern(l,now,1);if(crew.every(l=>l.home)){for(const l of crew)l.sky.away=false;crew=[]}}
   for(const b of balls)if(b.front)balloon(b,now);
   while(shots.length&&t>shots[0][0])shots.shift()[1]();
   if(landed&&t>back)land();
   running=requestAnimationFrame(frame)
  }
  const clear=()=>{pen?.clearRect(0,0,w,h);view.classList.remove('farther')};
  // The page is back.
  function land(){if(!landed)return;const then=landed;landed=null;page.classList.remove('aloft');then()}
  // Whoever leaves the page finds the lanterns in their places.
  function stop(){cancelAnimationFrame(running);running=0;for(const l of crew)l.sky.away=false;crew=[];balls=[];shots=[];view.classList.remove('closer');clear();land()}
  async function go(all,box,font,then){
   stop();landed=then;
   const papers=await Promise.all(all.map(l=>paper(l.text,box.width,font))).catch(()=>null);
   if(!papers||newYear.at()!=='promise'||!eve){view.classList.remove('closer');landed=then;return land()}
   w=canvas.clientWidth;h=canvas.clientHeight;pen=fit(canvas);skins??=make();const room=canvas.getBoundingClientRect(),n=all.length,many=n===3?15:7,least=Math.min(w,h*.7);
   lamp={x:box.x-room.x+box.width/2,y:box.y-room.y+box.height/2,wide:box.width};crew=all.map((l,i)=>({sky:l.sky,paper:papers[i]}));for(const l of crew)l.sky.away=true;back=n<3?5.2:9.8;
   // They come up from below, the nearer the larger and the faster, most of them at the sides.
   balls=Array.from({length:many},(_,i)=>{const d=some(.55,1),q=(i*.618+.13)%1,x=q<.5?.03+q*.62:.66+(q-.5)*.62;return {x,front:d>.93,dim:.72+.26*d,wide:least*.17*d,speed:h*.17*d,y:h*(1.12+(i%5)*.13+Math.random()*.1)+h*.17*d*1.1,p:Math.random()*6.3,pace:some(.6,1.1),tint:i%4}}).sort((a,b)=>a.wide-b.wide);
   shots=n<3?[1.5,2.4,3.5].map((at,i)=>[at,()=>sky.light(w*[.2,.8,.32][i]+some(-20,20),h*some(.12,.24),.3)]):[[1.6,()=>{sky.show(7);newYear.kit.crowd.cheer(.6)}]];
   crew.forEach((l,i)=>stand(l,i,0));view.classList.remove('closer');view.classList.add('farther');from=last=performance.now();running=requestAnimationFrame(frame)
  }
  canvas.onclick=()=>{if(crew.length)land()};
  return {go,stop,ready:()=>{photo('lantern').catch(()=>{});photo('lantern-lit').catch(()=>{})},seen:()=>crew.map(l=>{const H=l.wide*950/840;return {left:l.x-l.wide/2,right:l.x+l.wide/2,top:l.y-H/2,bottom:l.y+H/2}}),balloons:()=>balls.length}
 })();
 newYear.flight=flight;

 // ---- Wishes for the year go up on three paper lanterns, and into the visitor's own calendar. They never leave this device in any other way.
 (()=>{
  const vow=$('#vow'),lamp=$('#lamp'),note=$('#lampNote'),panel=$('#remind'),row=$('#ideas'),keep=$('#keep'),which=$('#which'),kindle=$('#kindle'),SOME=3,SET=3;
  const ideas=['Peace for everyone','Good health at home','See a new place','More time with friends','A job I love','Learn to swim','Less phone, more people','Say yes more often','Love that stays'];
  let wishes=storage.read('wishes',[]).slice(-40),from=0,busy=false,sent=0,won=false,aloft=[];
  function suggest(){
   row.innerHTML=Array.from({length:SOME},(_,i)=>'<button>'+ideas[(from+i)%ideas.length]+'</button>').join('');
   $$('button',row).forEach(b=>b.onclick=()=>{vow.value=b.textContent;lamp.classList.add('written')})
  }
  vow.oninput=()=>lamp.classList.toggle('written',!!vow.value.trim());
  const two=n=>String(n).padStart(2,'0'),stamp=(d,time)=>d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())+'T'+time;
  // From the first of January, or from tomorrow if the year has begun, at nine in the morning until the year is over.
  function plan(){
   const now=new Date(),first=now<MIDNIGHT?new Date(MIDNIGHT):new Date(now.getFullYear(),now.getMonth(),now.getDate()+1),often=$('[name=often]:checked').value;
   return {text:wishes[+which.value]??wishes.at(-1)??'',from:stamp(first,'090000'),to:stamp(first,'091500'),rule:'RRULE:FREQ='+often+';UNTIL='+first.getFullYear()+'1231T235959'}
  }
  function link(){const {text,from,to,rule}=plan();$('#google').href='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text,dates:from+'/'+to,recur:rule+'Z',ctz:Intl.DateTimeFormat().resolvedOptions().timeZone,details:'My wish for 2027.'})}
  function show(open=false){
   const n=wishes.length,all=sent===SET;panel.hidden=!open;for(const e of [row,lamp])e.hidden=open||all;kindle.hidden=open;keep.hidden=open||!n;keep.textContent='Remind me';
   kindle.textContent=all?'Fly three more':'Light the lantern';$('#another').textContent=all?'Back':'Fly the next lantern';
   note.textContent=open?'Pick a wish and when to be reminded.':['You have three lanterns. Write your own wish on each.','Your first lantern is up. Two are left.','Two lanterns are up. One is left.','All three are up there with your wishes.'][sent];
   if(open){which.replaceChildren(...wishes.map((t,i)=>new Option(t,i)).reverse());link()}
  }
  keep.onclick=()=>{show(true);which.focus({preventScroll:true})};which.onchange=link;$$('[name=often]').forEach(r=>r.onchange=link);
  $('#ics').onclick=()=>{
   const {text,from,to,rule}=plan(),plain=text.replace(/[\\;,]/g,c=>'\\'+c).replace(/\s+/g,' ');
   downloadFile(new File([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SoulX//New Year Village//EN','BEGIN:VEVENT','UID:'+crypto.getRandomValues(new Uint32Array(2)).join('')+'@soulxvillage','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+from,'DTEND:'+to,rule,'SUMMARY:'+plain,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+plain,'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')],'My-2027-wish.ics',{type:'text/calendar'}));
   notice('Open the saved file to add the reminder.')
  };
  kindle.onclick=()=>{
   if(sent===SET){sent=0;aloft=[];show();vow.focus({preventScroll:true});return}
   const text=vow.value.trim().replace(/\s+/g,' ');if(busy)return;if(!text){note.textContent='Write your wish first.';vow.focus();return}
   vow.blur();wishes.push(text);wishes=wishes.slice(-40);storage.write('wishes',wishes);sound(.7);from=(from+SOME)%ideas.length;
   // The first one lights the figure. There is time to write the others; after the third the way leads on.
   const next=()=>{vow.value='';lamp.classList.remove('written');sent++;won||=!lit.has('promise');suggest();show();light('promise',14000);if(sent===SET&&won){won=false;newYear.kit.onwards(5200)}};
   if(reduced)return void setTimeout(()=>{sky.fly();next();if(sent===SET)sky.show(6)}); // after the tap itself, which would call off the way on
   // The flame catches, the paper glows, and it leaves; the next one is waiting when the page comes back.
   busy=true;lamp.classList.add('burning');lamp.parentNode.classList.add('aloft');$('#eve').classList.add('closer');ring('fire',.5);
   setTimeout(()=>{
    const box=lamp.getBoundingClientRect(),font=parseFloat(getComputedStyle(vow).fontSize);aloft.push({text,sky:sky.fly(.5,.2,true)});
    flight.go(aloft,box,font,()=>{busy=false;lamp.classList.remove('burning');next();lamp.animate([{opacity:0,transform:'translateY(9%) scale(.92)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'});if(document.activeElement===document.body&&newYear.at()==='promise')(lamp.hidden?kindle:vow).focus({preventScroll:true})});
    lamp.classList.remove('burning')
   },1150)
  };
  $('#another').onclick=()=>{show();(sent===SET?keep:vow).focus({preventScroll:true})};
  // Those of earlier visits are still in the sky.
  let hung=false;acts.promise={come(){if(!hung){hung=true;for(let i=0;i<Math.min(12,wishes.length);i++)sky.fly(0,0,true)}flight.ready();show()},leave(){panel.hidden=true;flight.stop()}};suggest();show()
 })();

 // ---- The last page: three things to take along. The first is a surprise until all four figures are lit: nothing before says that it is a calendar. Until then its button leads to the next figure.
 // Its maker and that of the recap video are fetched when they are asked for.
 const maker=(button,file)=>{button.onclick=async()=>{button.setAttribute('aria-busy',true);try{(await import('./'+file+'.js')).open(button)}catch{notice('This did not open. Check your connection and tap again.')}button.removeAttribute('aria-busy')}};
 const gift=$('#makeCalendar');maker(gift,'calendar');maker($('#makeRecap'),'recap');const unwrapGift=gift.onclick;gift.onclick=()=>lit.size===4?unwrapGift():newYear.go(newYear.kit.dark());
 $('#makeYear').onclick=()=>makeCard();
 function unwrapped(open){
  const picture=$('img',gift),file='assets/newyear/keep-'+(open?'calendar':'surprise')+'.webp';if(picture.getAttribute('src')!==file)picture.src=file;gift.classList.toggle('locked',!open);
  $('b',gift).textContent=open?'Make your calendar':'A surprise for you';$('small',gift).textContent=open?'Your gift for lighting 2027':lit.size===4?'Opening…':'Light all four figures to open it: '+lit.size+' of 4'
 }
 let opening=0;
 acts.greet={leave(){clearTimeout(opening)},come(){
  const open=lit.size===4,first=open&&!storage.read('giftOpen',false);unwrapped(open&&!first);if(!first)return;
  // The first time it is opened before the visitor's eyes.
  clearTimeout(opening);opening=setTimeout(()=>{
   storage.write('giftOpen',true);const box=$('i',gift);if(reduced)return unwrapped(true);sound(1.1);
   box.animate([{transform:'none'},{transform:'rotate(-5deg)',offset:.2},{transform:'rotate(5deg)',offset:.4},{transform:'rotate(-4deg)',offset:.6},{transform:'scale(.8)',opacity:0}],{duration:760,easing:'ease-in'}).onfinish=()=>{unwrapped(true);box.animate([{transform:'scale(.7)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.6},{transform:'none'}],{duration:620,easing:'cubic-bezier(.2,.8,.3,1)'});sky.show(4)}
  },900)
 }};

 newYear.start()
})();
