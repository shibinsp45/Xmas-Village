'use strict';
// The New Year card. It comes as a letter: a box in the night, an envelope with the friend's name, a seal to break, and in it a picture card. cards.js makes it, sends it and says what follows.
// Links store the position of a picture here, so new ones go at the end.
const cardPictures=['2027','Dubai','Sydney','London','Toronto','Lanterns'],pictureNo=n=>cardPictures[+n]?+n:0,snaps={};
const snap=n=>snaps[n=pictureNo(n)]??={done:null,comes:(async()=>{const i=new Image();for(let left=3;left--;)try{i.src='assets/newyear/letter/'+(n+1)+'.webp'+(left<2?'?'+left:'');await i.decode();return snaps[n].done=i}catch{await rest(700)}})()};
const letterReady=data=>Promise.all([snap(data.photo).comes,document.fonts.load('60px "Caveat Brush"').catch(()=>{})]);
// The envelope and all its parts have to be there before the box is opened; a slow connection is given eight seconds.
let parts27;const envelopeReady=()=>parts27??=Promise.race([rest(8000),Promise.all(['box','front','inside','open','pocket','flap','seal'].map(n=>{const i=new Image();i.src='assets/newyear/letter/'+n+'.webp';return i.decode().catch(()=>{})}))]);
// The card itself: a picture with a white frame, written on by hand.
function designYear(canvas,data){
 const g=canvas.getContext('2d'),W=1080,H=1350,x=60,y=60,w=960,h=780,ink='#17235f',paper=g.createLinearGradient(0,0,W,H);
 paper.addColorStop(0,'#fffefa');paper.addColorStop(1,'#f3ecdd');g.fillStyle=paper;g.fillRect(0,0,W,H);
 g.fillStyle='#101a58';g.fillRect(x,y,w,h);const img=snap(data.photo).done;if(img)g.drawImage(img,0,0,960,780,x,y,w,h);
 g.strokeStyle='#0000002e';g.lineWidth=3;g.strokeRect(x+1.5,y+1.5,w-3,h-3);dateMark(g,x+w-34,y+h-34);
 g.textAlign='center';g.textBaseline='middle';
 const line=(text,at,size,colour,max=930,least=34)=>{do g.font=size+'px "Caveat Brush",Yomogi';while(g.measureText(text).width>max&&(size-=2)>least);g.fillStyle=colour;g.fillText(text,W/2,at,max)};
 line('Happy New Year'+(data.to?', '+data.to:''),913,92,ink);
 let size=60,lines;do{g.font=size+'px "Caveat Brush",Yomogi';lines=wrap(g,data.message,930);if(lines.length*size*1.13<=226)break;size-=2}while(size>30);
 g.fillStyle=ink;lines.forEach((s,i)=>g.fillText(s,W/2,1090+size*1.13*(i-(lines.length-1)/2),930));
 line('From '+(data.from||'a friend'),1238,58,'#8a5410',860);g.font='600 27px Urbanist';g.fillStyle='#5b6490';g.fillText('@buildwithsoulx',W/2,1306,400)
}
// The day in the corner, as old cameras printed it.
function dateMark(g,right,low){
 const s=17,forms={1:[[1,0,1,2]],2:[[0,0,1,0],[1,0,1,1],[0,1,1,1],[0,1,0,2],[0,2,1,2]],7:[[0,0,1,0],[1,0,1,2]],"'":[[1,0,1,.45]]};
 g.save();g.translate(right-9*s*1.62,low-2*s);g.transform(1,0,-.08,1,0,0);g.strokeStyle='#ffb04e';g.shadowColor='#ff5a14';g.shadowBlur=14;g.lineWidth=5;g.lineCap='round';
 for(const pass of [0,1]){let at=0;for(const c of "1 1 '27"){g.beginPath();for(const [a,b,c2,d] of forms[c]||[]){const n=.12;g.moveTo(at+a*s+(a===c2?0:n*s),b*s+(b===d?0:n*s));g.lineTo(at+c2*s-(a===c2?0:n*s),d*s-(b===d?0:n*s))}g.stroke();at+=c===' '?s*.9:s*1.62}}
 g.restore()
}
const letterPage=()=>'<div class="post27" data-step="box"><canvas class="lights" aria-hidden="true"></canvas><img class="box" src="assets/newyear/letter/box.webp" alt=""><i class="glow"></i>'+
 '<div class="env front"><img src="assets/newyear/letter/front.webp" alt=""><p class="address"><span>To</span><b></b><small></small></p></div>'+
 '<div class="env back">'+['inside','open'].map(n=>'<img class="'+n+'" src="assets/newyear/letter/'+n+'.webp" alt="">').join('')+'<canvas id="revealArt" role="img" width="1080" height="1350"></canvas>'+['pocket','flap'].map(n=>'<img class="'+n+'" src="assets/newyear/letter/'+n+'.webp" alt="">').join('')+'<i class="seal"><img src="assets/newyear/letter/seal.webp" alt=""></i></div>'+
 '<button id="letter"><span>Open the letter box</span></button></div><p class="revealNote" role="status"></p><div class="actions"><button id="instant" class="textBtn">Open it at once</button></div>';
// Fireworks behind the letter: one now and then, and many when the card is out.
function letterSky(canvas){
 const w=canvas.clientWidth,h=canvas.clientHeight,k=Math.min(2,devicePixelRatio||1),g=canvas.getContext('2d'),tones=[['255,206,110','255,246,224'],['255,128,116','255,206,110'],['150,196,255','255,246,224'],['255,156,200','255,246,224'],['255,206,110','255,206,110']];
 canvas.width=w*k;canvas.height=h*k;g.scale(k,k);g.lineCap='round';g.globalCompositeOperation='lighter';
 let shells=[],next=0,until=0,turn=0,loud=false;
 const shell=(now,x,y,big)=>({at:now,x,y,r:w*big,tone:tones[turn++%tones.length],sparks:Array.from({length:110},(_,i)=>{const a=i/110*6.283+Math.random()*.1,r=(.05+.95*Math.random())**.55;return [Math.cos(a)*r,Math.sin(a)*r,.7+Math.random()*.4]})});
 function draw(s,t){
  const [a,b]=s.tone,rise=.55;
  if(t<rise){const u=t/rise,y=h*.8+(s.y-h*.8)*(1-(1-u)**2);g.strokeStyle='rgba('+a+','+.8*(1-u*.4)+')';g.lineWidth=2;g.beginPath();g.moveTo(s.x,y);g.lineTo(s.x,y+22*(1-u)+4);g.stroke();return}
  if(!s.heard){s.heard=true;if(loud)newYear.kit?.ring('boom',.3,.8+Math.random()*.35)}
  const e=t-rise,out=t=>1-Math.exp(-t*2.8),fall=t=>s.r*.13*t*t,l=g.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r*1.4);
  if(e<.6){l.addColorStop(0,'rgba('+a+','+.4*(1-e/.6)+')');l.addColorStop(1,'rgba('+a+',0)');g.fillStyle=l;g.fillRect(s.x-s.r*1.4,s.y-s.r*1.4,s.r*2.8,s.r*2.8)}
  s.sparks.forEach(([dx,dy,life],i)=>{const age=e/(1.9*life);if(age>=1)return;const back=Math.max(0,e-.3);g.strokeStyle='rgba('+(i%2?a:b)+','+Math.min(1,1.25*(1-age)**.7).toFixed(3)+')';g.lineWidth=w*.0046*(1-age*.5);g.beginPath();g.moveTo(s.x+dx*s.r*out(back),s.y+dy*s.r*out(back)+fall(back));g.lineTo(s.x+dx*s.r*out(e),s.y+dy*s.r*out(e)+fall(e));g.stroke()})
 }
 const place=now=>shell(now,w*(turn%2?.06+Math.random()*.26:.68+Math.random()*.26),h*(.07+Math.random()*.27),.22+Math.random()*.15);
 // With less motion three of them stand still.
 if(reduced){for(const [x,y,r] of [[.2,.2,.24],[.82,.14,.2],[.86,.42,.13]])draw({...shell(0,w*x,h*y,r),heard:true},1.05);return {show(){}}}
 (function frame(now){
  if(!canvas.isConnected)return;requestAnimationFrame(frame);if(document.hidden)return;
  if(now>next){shells.push(place(now));next=now+(now<until?190+Math.random()*260:850+Math.random()*900)}
  if(now>until)loud=false;shells=shells.filter(s=>now-s.at<2700);g.clearRect(0,0,w,h);for(const s of shells)draw(s,(now-s.at)/1000)
 })(performance.now());
 return {show(seconds){until=performance.now()+seconds*1000;next=0;loud=true}}
}
// Two taps: one on the box, one on the seal. A tap while it moves takes it to the next of them. `breaks` is told inside the second tap, `opened` when the card is out.
function openLetter({breaks,opened}){
 const stage=$('.post27'),button=$('#letter'),front=$('.front',stage),back=$('.back',stage),card=$('#revealArt'),part=n=>$('.'+n,back),sky=letterSky($('.lights',stage)),going=new Set();
 let over=false;const there=()=>stage.isConnected&&!over,step=name=>stage.dataset.step=name;
 // One movement. It ends where its last picture says, also when it is hurried or left out.
 async function move(el,frames,ms,easing='cubic-bezier(.3,.7,.2,1)'){
  if(!there())return;frames=[].concat(frames);
  if(!reduced){const a=el.animate(frames,{duration:ms,easing,fill:'forwards'});going.add(a);try{await a.finished}catch{}going.delete(a);if(!there())return;Object.assign(el.style,frames.at(-1));a.cancel()}else Object.assign(el.style,frames.at(-1))
 }
 const dim=()=>{for(const s of ['.box','.glow'])move($(s,stage),[{opacity:1},{opacity:.32}],700)};
 const wait=ms=>move(stage,[{}],ms),turned=(a,rest='')=>'perspective(1100px) '+a+rest;
 async function out(){
  step('out');await wait(320);if(!there())return;front.style.visibility='visible';step('front');
  dim();
  await move(front,[{transform:'translateY(-16%) scale(.235,.02)'},{transform:'translateY(-22%) scale(.25,.25) rotate(-3deg)',offset:.3},{transform:'translateY(4%) scale(1.03) rotate(-2deg)',offset:.82},{transform:'none'}],1050);
  await wait(1500);
  await move(front,[{transform:turned('rotateY(0deg)')},{transform:turned('rotateY(90deg)')}],260,'ease-in');if(!there())return;front.style.visibility='hidden';back.style.visibility='visible';
  await move(back,[{transform:turned('rotateY(-90deg)')},{transform:'none'}],340,'ease-out');if(!there())return;
  step('seal');$('span',button).textContent='Break the seal'
 }
 async function apart(){
  step('open');sound();const seal=part('seal'),halves=[0,1].map(i=>{const h=seal.cloneNode(true);h.className='seal half'+i;back.append(h);return h});seal.remove();
  await Promise.all(halves.map((h,i)=>move(h,[{transform:'none',opacity:1},{transform:'translate('+(i?26:-26)+'%,-8%) rotate('+(i?16:-16)+'deg)',opacity:1,offset:.45},{transform:'translate('+(i?70:-70)+'%,95%) rotate('+(i?58:-58)+'deg)',opacity:0}],620,'ease-in')));
  await move(part('flap'),[{transform:turned('rotateX(0deg)')},{transform:turned('rotateX(90deg)')}],230,'ease-in');if(!there())return;part('flap').style.visibility='hidden';part('open').style.visibility='visible';card.style.visibility='visible';
  await move(part('open'),[{transform:turned('rotateX(-90deg)')},{transform:'none'}],280,'ease-out');if(!there())return;
  sky.show(6);move(back,[{transform:'none'},{transform:'translateY(57%)'}],800);
  await move(card,[{transform:'translateY(31.7%) scale(.62)',clipPath:'inset(0 0 42% 0)'},{clipPath:'inset(0 0 0% 0)',offset:.75},{transform:'translateY(-27.5%) scale(.62)',clipPath:'inset(0 0 0% 0)'}],820);if(!there())return;
  card.style.clipPath='none';card.style.zIndex=3;move(back,[{transform:'translateY(57%)'},{transform:'none'}],700);await move(card,[{transform:'translateY(-27.5%) scale(.62)'},{transform:'rotate(-1.2deg)'}],760,'cubic-bezier(.3,.9,.3,1)');finish()
 }
 function finish(){
  if(!there())return;over=true;for(const a of [...going])a.cancel();step('card');button.remove();for(const s of ['.box','.glow'])$(s,stage).style.opacity=.32;front.style.visibility='hidden';
  for(const [n,v] of [['open','visible'],['flap','hidden']])part(n).style.visibility=v;for(const s of $$('.seal',back))s.remove();back.style.visibility=card.style.visibility='visible';back.style.transform='none';Object.assign(card.style,{zIndex:3,clipPath:'none',transform:'rotate(-1.2deg)'});opened()
 }
 button.onclick=()=>{const at=stage.dataset.step;if(at==='box')return out();if(at==='seal'){breaks();return apart()}for(const a of [...going])a.finish()};
 return {atOnce(){breaks();const first=stage.dataset.step!=='open';finish();if(first)sky.show(5)}}
}
