'use strict';
// The Post Office looks ahead. Through December it counts the days to New Year, and from 1 to 6 January the surprise it promised opens there.
(()=>{
 const spot=$('#newYear');let shown;
 function look(){
  const now=new Date(),month=now.getMonth(),day=now.getDate(),left=32-day,open=month===0&&day<7,
   words=open?'Open your New Year surprise':month!==11?'':left===1?'Wait for a New Year surprise · Opens tomorrow':'Wait for a New Year surprise · '+left+' days to go';
  if(words===shown)return;
  shown=words;spot.hidden=!words;spot.textContent=open?'':words;
  if(open){const b=document.createElement('button');b.className='button';b.textContent=words;b.onclick=celebrate;spot.append(b)}
 }
 document.addEventListener('arrived',look);look();

 // Fireworks over the village. Each tap, and the button, sends up one more.
 const colours=['255,219,130','255,120,110','255,255,255','140,225,180','160,200,255'];
 function celebrate(){
  dialog('<canvas id="rockets" aria-hidden="true"></canvas><h2>Happy New Year '+new Date().getFullYear()+'</h2><p>May it be kind to you and to everyone you love.</p><div class="actions"><button class="button" id="rocket">Light a firework</button></div>','newYear');
  musicStart();sound();paint('square');
  const sky=$('#rockets'),pen=sky.getContext('2d'),ratio=Math.min(2,devicePixelRatio||1),w=sky.clientWidth,h=sky.clientHeight,shells=[];sky.width=w*ratio;sky.height=h*ratio;pen.scale(ratio,ratio);
  let turn=0,next=0;
  function light(x=w*(.16+Math.random()*.68),y=h*(.16+Math.random()*.3),at=performance.now()){
   const rgb=colours[turn++%colours.length],size=Math.min(w,h)*(.24+Math.random()*.12);
   shells.push({x,y,at,rgb,size,sparks:Array.from({length:54},(_,i)=>({a:i/54*2*Math.PI+Math.random()*.1,r:.55+Math.random()*.45}))})
  }
  function draw(shell,t){
   const {x,y,rgb,size}=shell,rise=.7;
   if(t<rise){const u=t/rise,top=h-(h-y)*(1-(1-u)**2);pen.fillStyle='rgba('+rgb+',.95)';pen.fillRect(x-1.5,top,3,20*(1-u)+4);return}
   const u=(t-rise)/1.9,out=1-(1-u)**3,fade=(1-u)**1.3;
   pen.lineCap='round';pen.beginPath();
   for(const s of shell.sparks){const far=out*size*s.r,near=far*(.72+.2*u),fall=u*u*size*.34;pen.moveTo(x+Math.cos(s.a)*near,y+Math.sin(s.a)*near+fall*.8);pen.lineTo(x+Math.cos(s.a)*far,y+Math.sin(s.a)*far+fall)}
   // A wide soft stroke under a fine bright one makes the sparks glow.
   pen.lineWidth=7;pen.strokeStyle='rgba('+rgb+','+fade*.22+')';pen.stroke();pen.lineWidth=2.4;pen.strokeStyle='rgba('+rgb+','+fade+')';pen.stroke()
  }
  function frame(now){
   if(!sky.isConnected)return;
   if(now>next){light();next=now+650+Math.random()*500}
   while(shells.length&&now-shells[0].at>2600)shells.shift();
   pen.clearRect(0,0,w,h);for(const s of shells)draw(s,Math.max(0,now-s.at)/1000);
   requestAnimationFrame(frame)
  }
  // With less motion the sky holds still, and each new firework simply appears.
  const still=()=>{pen.clearRect(0,0,w,h);for(const s of shells)draw(s,1.25)};
  if(reduced){light(w*.3,h*.34);light(w*.68,h*.27);still()}else requestAnimationFrame(frame);
  const more=(x,y)=>{sound(1.2);light(x,y);if(reduced){if(shells.length>4)shells.shift();still()}};
  sky.onclick=e=>{const r=sky.getBoundingClientRect();more(e.clientX-r.left,e.clientY-r.top)};$('#rocket').onclick=()=>more()
 }
})()
