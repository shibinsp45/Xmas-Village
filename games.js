'use strict';
const $=(sel,root=document)=>root.querySelector(sel);
const $$=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(n,min));
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const storage={read(k,d){try{return JSON.parse(localStorage.getItem('soulx26-'+k))??d}catch{return d}},
 write(k,v){try{localStorage.setItem('soulx26-'+k,JSON.stringify(v))}catch{}}};
const rest=ms=>new Promise(r=>setTimeout(r,ms));
// The style sheets draw the scenes, icons and decorations by name (--square, --rooms and so on). A browser never asks again
// for a picture a style sheet has lost, and phones lose them on the way, so each is fetched here until it comes.
const scenery={};
const paint=name=>scenery[name]??=(async()=>{
 const root=document.documentElement;
 for(let n=root.dataset.lost===name?1:0,wait=800;;n++,wait=Math.min(wait*1.8,15000)){
  const img=new Image();img.src=art(name)+(n?'?'+n:'');
  try{await img.decode();root.style.setProperty('--'+name,'url("'+img.src+'")');return}catch{await rest(wait)}
 }
})();
// The square first, then the icons and the rooms of the first round, then the rest. A visitor here to read a card waits for none of them.
const inTurn=names=>location.search||location.hash?Promise.resolve():Promise.race([Promise.all(names.map(paint)),rest(9000)]);
// While the New Year village is open, the pictures of the Christmas village wait until someone goes there.
const firstView=eve?inTurn([beachPicture()]):inTurn([squarePicture()]).then(()=>inTurn(['things','rooms']));
const scenes=()=>['things','rooms','market','night','ornaments','forest'].forEach(paint);
firstView.then(()=>{if(!eve)scenes()});
// The same for the pictures of the tree, which are files of their own (tree.js).
let toChristmas;const christmasView=eve?new Promise(ok=>toChristmas=ok):firstView;
const pop=$('#pop'),modal=$('#modal');
let toastId;
function notice(msg){
 const el=$('#toast');(pop.open?pop:document.body).append(el);const high=eve&&innerWidth<700&&newYear.at()==='beach';el.classList.toggle('high',high);el.style.maxWidth=eve&&!pop.open&&!high?Math.min(330,($('#eveNext').getBoundingClientRect().left||innerWidth)-26)+'px':'';el.textContent=msg;el.classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>el.classList.remove('show'),2200)
}
// What to open again when a dialog on top of another is closed.
let backTo=null;
function dialog(content,style=''){
 backTo=null; toggleSettings(false);
 pop.className=style;modal.innerHTML=content;if(!pop.open)pop.showModal();pop.scrollTop=0
}
function closePop(){pop.close()}
$('.close').onclick=closePop;pop.onclick=e=>{if(e.target===pop&&e.clientX!==0){let r=pop.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)closePop()}};
pop.addEventListener('close',()=>{if(!pop.open){modal.replaceChildren();document.body.append($('#toast'));const back=backTo;backTo=null;back?.()}});
// A dialog over another. Closing it brings the first one back just as it was.
function dialogOver(content,style){
 const held=pop.open&&{nodes:[...modal.childNodes],style:pop.className,top:pop.scrollTop,back:backTo};
 dialog(content,style);
 if(held)backTo=()=>{pop.className=held.style;modal.replaceChildren(...held.nodes);pop.showModal();pop.scrollTop=held.top;backTo=held.back}
}
function burst(node){
 if(reduced)return;
 const rect=node.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
 for(let i=0;i<22;i++){
  const el=document.createElement('div');el.className='spark';el.innerHTML='<svg><use href="#i-star"/></svg>';(pop.open?pop:document.body).append(el);
  const a=i*2*Math.PI/22,r=50+Math.random()*105;
  const at=(n,f,s)=>'translate('+(x-8+Math.cos(a)*n*r)+'px,'+(y-8+Math.sin(a)*n*r+f)+'px) scale('+s+') rotate('+(n*320)+'deg)';
  const anim=el.animate([{transform:at(0,0,0)},{transform:at(.71,-45,1),offset:.36},{transform:at(1,45,.24),opacity:0}],{duration:830+Math.random()*380,easing:'ease-out'});anim.onfinish=()=>el.remove()
 }
}
/* Settings hold the music and sound effects. */
const settings=$('#settings'),settingsButton=$('#settingsButton');
function toggleSettings(open){settings.hidden=!open;settingsButton.setAttribute('aria-expanded',String(open))}
settingsButton.onclick=()=>toggleSettings(settings.hidden);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#settings,#settingsButton'))toggleSettings(false)});
$('header').addEventListener('keydown',e=>{
 if(e.key!=='Escape'||settings.hidden)return;
 e.stopPropagation();toggleSettings(false);settingsButton.focus()
});
/* Christmas songs. Music begins only with a visitor action; where the browser wants another touch first, it waits for that one (see trail.js). */
const songs=[['kannum','Kannum Kannum Kathirunnu'],['gabriyelinte','Gabriyelinte'],['jingle','Jingle Bells'],['wish','We Wish You a Merry Christmas'],['halls','Deck the Halls'],['tannenbaum','O Christmas Tree'],['joy','Joy to the World'],['silent','Silent Night'],['midnight','Midnight in the Pines'],['auld','Auld Lang Syne']];
// The New Year village has six songs of its own. Who made them stands in music/CREDITS.md. With 'pages' the visit begins with the song of its first page, see newyear.js.
const yearSongs=[['sky','A Sky Full of Stars'],['recap','2026 Recap'],['kochin','Vasco da Gama Kochin'],['fairy','Little Fairy'],['city','Midnight City'],['flower','Flower Aesthetic']],ofTheYear=id=>id==='skyshow'||yearSongs.some(s=>s[0]===id);
let yearSong=storage.read('yearSong','pages');if(!yearSongs.some(([id])=>id===yearSong))yearSong='pages';
function songList(year){
 $('#songs').innerHTML=(year?[['pages','The song of each page'],...yearSongs]:songs).map(([id,name])=>'<button data-track="'+id+'">'+name+'</button>').join('');
 $$('[data-track]').forEach(b=>b.onclick=()=>{const id=b.dataset.track;if(!year){storage.write('chosenSong',id);return playMusic(id)}storage.write('yearSong',yearSong=id);playMusic(newYear.tune())});radioUI()
}
// ---- The music player: two of the browser's players behind one name. While one song plays the next is fetched as a whole. Only when it really sounds
// does the old one fade out under it, so a slow connection is never heard as silence; and what does not arrive leaves the old song playing.
// An iPhone plays every file at full volume, whatever the page asks. There the file itself is made softer: each of its blocks carries its own loudness, in steps of 1.5 decibels.
function softer(bytes,steps){
 const d=new Uint8Array(bytes.slice(0)),RATE=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],HZ=[44100,48000,32000];
 let i=d[0]===73&&d[1]===68&&d[2]===51?10+((d[6]&127)<<21|(d[7]&127)<<14|(d[8]&127)<<7|d[9]&127):0;
 while(steps&&i+40<d.length){
  const rate=RATE[d[i+2]>>4],hz=HZ[d[i+2]>>2&3];if(d[i]!==255||d[i+1]!==251||!rate||!hz){i++;continue}
  const mono=d[i+3]>>6===3,many=mono?2:4,first=(i+4)*8+(mono?18:20)+21;
  for(let n=0;n<many;n++){const at=first+n*59,b=at>>3,s=8-(at&7),two=d[b]<<8|d[b+1],gain=two>>s&255,now=Math.max(0,gain-steps),out=two&~(255<<s)|now<<s;d[b]=out>>8;d[b+1]=out&255}
  i+=Math.floor(144000*rate/hz)+(d[i+2]>>1&1)
 }
 return d
}
const phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=500;
const track=(()=>{
 const it=new EventTarget(),name=new WeakMap(),asked=new Map(),here=new Map(),FADE=1500;
 // There `melt` (newyear.js) plays the end of the old song once more, fading.
 const soft=(()=>{const a=new Audio();a.volume=.5;return a.volume===.5})();
 let now=new Audio(),next=new Audio(),loud=.44,turn=0,waiting=false,holding=false,turning=0,fading=0,done=()=>{},faded=Promise.resolve(),whole=true,opened=soft;
 now.preload=next.preload='none';
 // The voice and the cheer that greet with a card stay as loud as they always were.
 const speaks=src=>/greeting|hello/.test(src),level=player=>phone&&speaks(name.get(player)||'')?Math.min(1,loud*1.6):loud;
 const wrap=b=>URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));
 const take=src=>asked.get(src)||asked.set(src,fetch(src).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>here.set(src,soft?{url:wrap(b)}:{bytes:b,steps:-1})).catch(e=>{asked.delete(src);throw e})).get(src);
 // The address of a fetched song, as loud as it should be.
 function at(src){
  const song=here.get(src);if(!song||soft)return song?.url;
  const steps=speaks(src)?0:loud?Math.round(-20*Math.log10(loud)/1.505):99;
  if(song.steps!==steps){if(song.url&&![now.src,next.src].includes(song.url))URL.revokeObjectURL(song.url);song.url=wrap(softer(song.bytes,steps));song.steps=steps}
  return song.url
 }
 const lay=(player,src)=>{name.set(player,src);player.muted=!soft&&!loud;player.src=whole&&at(src)||src};
 const settle=()=>{clearInterval(fading);fading=0;next.pause();now.volume=level(now);done()};
 // Where nothing is heard yet there is no gap to hide: the song begins at once.
 function straight(src){
  const ask=++turn;waiting=holding=false;settle();
  if(!soft&&whole&&!here.has(src)&&!speaks(src))return hold(src,ask);
  lay(now,src);return now.play().then(()=>true)
 }
 // An iPhone waits until the song is here and made softer. The tap opens the player with something silent, because it opens nothing later.
 async function hold(src,ask){
  holding=true;name.set(now,src);now.muted=true;now.src='assets/star.mp3';
  try{await now.play()}catch(e){if(ask===turn)holding=false;throw e}
  if(ask===turn)tell('play');
  await take(src).catch(()=>{});if(ask!==turn)return false;
  holding=false;lay(now,src);await now.play();return true
 }
 function turned(){
  if(soft){if(!fading)now.volume=level(now);return}
  const src=name.get(now);clearTimeout(turning);if(!src||holding)return;now.muted=!loud;if(!loud)return;
  turning=setTimeout(()=>{
   const same=name.get(now),url=here.has(same)&&at(same);if(!url||now.src===url||holding)return;
   const t=now.currentTime,on=!now.paused;now.src=url;now.currentTime=t;now.addEventListener('loadedmetadata',()=>{if(Math.abs(now.currentTime-t)>1)now.currentTime=t},{once:true});if(on)now.play().catch(()=>{})
  },180)
 }
 async function change(src){
  if(holding||now.paused||now.ended||!name.has(now))return straight(src);
  const ask=++turn;waiting=true;let end;
  try{[,end]=await Promise.all([whole&&take(src),!soft&&it.melt?.(name.get(now)),faded])}catch{if(ask===turn)waiting=false;return false}
  if(ask!==turn)return false;
  lay(next,src);next.volume=0;
  try{await next.play()}catch(e){if(ask!==turn)return false;if(e.name==='NotSupportedError')whole=false;return straight(src)}
  if(ask!==turn){next.pause();return false}
  waiting=false;const old=now;[now,next]=[next,now];
  if(soft){
   const from=performance.now(),step=()=>{const q=Math.min(1,(performance.now()-from)/FADE);now.volume=level(now)*Math.sin(Math.min(1,q*1.6)*Math.PI/2);old.volume=level(old)*Math.cos(q*Math.PI/2);if(q===1)settle()};
   faded=new Promise(ok=>done=ok);fading=setInterval(step,40);step()
  }else{end?.(old.currentTime);old.pause()}
  tell('play');tell('playing');return true
 }
 const tell=kind=>{it['on'+kind]?.();it.dispatchEvent(new Event(kind))},again=()=>{now.currentTime=0;now.play().catch(()=>{})};
 for(const p of [now,next])for(const kind of ['play','playing','pause','ended','timeupdate'])p.addEventListener(kind,()=>{if(p===now&&!holding)kind==='ended'&&waiting?again():tell(kind)});
 const show={src:[()=>name.get(now)||'',src=>{turn++;waiting=holding=false;settle();lay(now,src)}],volume:[()=>loud,v=>{loud=v;turned()}],currentTime:[()=>holding?0:now.currentTime,v=>{now.currentTime=v}],paused:[()=>!holding&&now.paused],ended:[()=>!holding&&now.ended],duration:[()=>now.duration],waiting:[()=>waiting]};
 for(const [key,[get,set]] of Object.entries(show))Object.defineProperty(it,key,{get,set});
 return Object.assign(it,{change,again,play(){const src=name.get(now);return !soft&&src&&!here.has(src)&&!speaks(src)?straight(src):now.play()},pause(){turn++;waiting=holding=false;settle();now.pause()},file:src=>take(src).then(()=>at(src)),ready:src=>here.has(src),
  // A phone starts only a player that a tap has opened. The first tap opens the second one too.
  open(){if(opened)return;opened=true;next.muted=true;next.src='assets/star.mp3';next.play().then(()=>{if(!name.has(next))next.pause()},()=>{})}})
})(),chime=new Audio('assets/star.mp3');
// The village opens with this one, or with the song the visitor chose in Settings. Whoever comes to the carol first hears the first carol (carol.js).
const WELCOME='wish';
let musicName=storage.read('chosenSong',WELCOME),musicWanted=storage.read('playMusic',true),musicStarted=false;
if(!songs.some(([id])=>id===musicName))musicName=WELCOME;
// On a phone the songs begin softly, under everything else; Settings makes them louder.
track.volume=clamp(storage.read('volume',phone?.28:.44));$('#volume').value=track.volume*100;
$('#fx').checked=storage.read('effects',true);
for(const kind of ['touchend','click','keydown'])addEventListener(kind,()=>{if(musicWanted)track.open()},{passive:true,capture:true});
const addressOf=song=>'assets/'+(song==='auld'||ofTheYear(song)?'newyear/':'')+song+'.mp3';
// No chimes in the New Year village: there it is a firework.
function sound(rate=1){if(!$('#fx').checked)return;if(eve)return void newYear.kit?.ring('boom',.45,.6+rate/2);let bell=chime.cloneNode();bell.volume=.35;bell.playbackRate=rate;bell.preservesPitch=false;bell.play().catch(()=>{})}
$('#fx').onchange=()=>{storage.write('effects',$('#fx').checked);sound()};
function radioUI(){
 settingsButton.classList.toggle('on',!track.paused);
 settingsButton.setAttribute('aria-label',track.paused?'Settings':'Settings, music playing');
 $('#pause').textContent=track.paused?'Play music':'Pause music';
 const on=musicName==='skyshow'?'sky':musicName;$$('[data-track]').forEach(b=>{const id=b.dataset.track,mine=id===($('[data-track=pages]')&&yearSong==='pages'?'pages':on);b.classList.toggle('selected',mine);b.classList.toggle('onAir',id===on&&!mine);b.setAttribute('aria-pressed',String(mine))})
}
// A card greets whoever scratches it: a voice first, then the song its sender chose. Both come from this one player, because a phone lets only a player that a tap has started go on by itself.
let speaking=false,spoken=false,sings='',voice='greeting';
// A New Year card has fireworks and a cheer in place of the voice.
function newGreeting(year=false){if(speaking)track.pause();speaking=spoken=false;sings='';voice=year?'newyear/hello':'greeting'}
// True while someone who keeps the music off listens to their card, see #listen in cards.js.
let onlyListening=false;
// Asked for with every touch of the cover until it is heard.
function greet(){
 if(!musicWanted||spoken)return;
 if(track.waiting)return;
 const begins=speaking?track.play():track.change('assets/'+voice+'.mp3');
 speaking=musicStarted=true;begins.then(ok=>{if(ok!==false)spoken=true},()=>{})
}
function singAfter(song){
 if(!musicWanted)return;
 greet();if(!speaking)return playMusic(song);
 sings=musicName=song;track.file(addressOf(song)).catch(()=>{});radioUI()
}
// `anew`: from its beginning, also when it is the song that plays. Tells whether it is heard.
function playMusic(song=musicName,anew=false){
 speaking=false;musicStarted=true;musicWanted=true;musicName=song;storage.write('playMusic',!onlyListening);
 const file=addressOf(song),heard=anew||track.waiting||track.src!==file?track.change(file):track.play();radioUI();return heard.then(ok=>ok!==false,()=>false)
}
const after=list=>list[(list.findIndex(([id])=>id===musicName)+1)%list.length][0],following=()=>eve?yearSong==='pages'?newYear.tune():after(yearSongs):after(songs);
// The next song is fetched during the last seconds of this one. The songs of the New Year village flow into each other; those of Christmas end first. The carols follow their films.
track.ontimeupdate=()=>{
 const left=track.duration-track.currentTime;if(!(left<10)||speaking||track.waiting||musicName==='skyshow'||!eve&&carol.here())return;
 const song=following();track.file(addressOf(song)).then(()=>{if(eve&&musicWanted&&!track.waiting&&!track.paused&&track.duration-track.currentTime<1.8)playMusic(song,true)},()=>{})
};
track.onplay=track.onpause=radioUI;track.onended=()=>{
 if(!speaking){const song=!eve&&carol.next?.()||following();if(!track.ready(addressOf(song)))track.again();return void playMusic(song,true)}
 speaking=false;radioUI();if(sings||!pop.open)playMusic(sings||musicName)
};
$('#pause').onclick=()=>{onlyListening=false;if(track.paused)playMusic();else{musicWanted=false;storage.write('playMusic',false);track.pause()}};
$('#volume').oninput=e=>{track.volume=+e.target.value/100;storage.write('volume',track.volume)};
songList(false);
document.addEventListener('visibilitychange',()=>{if(document.hidden)track.pause();else if(musicStarted&&musicWanted)playMusic()});
function clock(){
 const t=new Date(),left=(eve?new Date(2027,0,1):new Date(2026,11,25))-t;
 let n=Math.ceil(left/1000);
 $('#until').textContent=n>0?(eve?'New Year in':'Christmas in'):eve?'Happy New Year 2027!':festive()?'Merry Christmas!':'Happy holidays!';
 $('#clock').textContent=n>0?(n>=86400?Math.floor(n/86400)+'d ':'')+[Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(' : '):''
 // At midnight the village changes its look for Christmas, and back again after 31 December. Someone in the middle of a round, a song or a card is left in peace.
 if(!eve&&xmas!==festive()&&at===0&&!pop.open&&book.hidden&&game.hidden&&settings.hidden&&track.paused)location.reload()
}
// The square, wide or tall as the screen is held. The Christmas village is always by night.
const square=()=>{if(!eve)paint(squarePicture())};
square();upright.addEventListener('change',square);

let seed=431;const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
const snow=$('#snow'),ctx=snow.getContext('2d');
let flakes=[],prev=0,snowfall=1;
// Near flakes are large, soft and fast; far ones are small and slow. trail.js thins the fall away from the square.
const puff=document.createElement('canvas');puff.width=puff.height=32;
{const g=puff.getContext('2d'),soft=g.createRadialGradient(16,16,0,16,16,16);soft.addColorStop(0,'#fff');soft.addColorStop(.45,'#ffffffb8');soft.addColorStop(1,'#fff0');g.fillStyle=soft;g.fillRect(0,0,32,32)}
function resizeSnow(){
 const scale=Math.min(devicePixelRatio,1.5);snow.width=innerWidth*scale;snow.height=innerHeight*scale;ctx.setTransform(scale,0,0,scale,0,0);
 flakes=Array.from({length:Math.min(430,Math.ceil(innerWidth*innerHeight/2900)+90)},()=>{const near=rnd()**2.4;return {x:rnd()*innerWidth,y:rnd()*innerHeight,near,s:.7+near*3.9,a:.4+rnd()*.5-near*.12}})
}
function drawSnow(t){
 if(t-prev>31&&!eve&&!document.body.classList.contains('indoors')){
  let dt=Math.min(54,t-prev);prev=t;ctx.clearRect(0,0,innerWidth,innerHeight);ctx.fillStyle='#fffcf6';
  const wind=Math.sin(t*.00023)*.022+Math.sin(t*.00071)*.013,falling=Math.ceil(flakes.length*snowfall);
  for(let i=0;i<falling;i++){
   const f=flakes[i];
   f.y+=dt*(.019+.062*f.near);f.x+=dt*(wind*(.5+2*f.near)+Math.sin(f.a*39+t*.0008)*.009);
   if(f.y>innerHeight+10)f.y=-10;if(f.x>innerWidth+10)f.x=-10;else if(f.x<-10)f.x=innerWidth+10;
   ctx.globalAlpha=f.a;
   if(f.near>.3){const r=f.s*1.9;ctx.drawImage(puff,f.x-r,f.y-r,r*2,r*2)}
   else{ctx.beginPath();ctx.arc(f.x,f.y,f.s,0,Math.PI*2);ctx.fill()}
  }
 }
 requestAnimationFrame(drawSnow)
}
resizeSnow();addEventListener('resize',resizeSnow);if(!reduced)requestAnimationFrame(drawSnow);
const houses=['Holly House','Frost Cottage','Pine Lodge','The Toymaker','Gingerbread Inn','Mint Chalet','Starling Hall','The Bakery'];
const gifts=['a velvet stocking','a pair of skates','a wooden train','a toy telescope','a tin of cookies','a knitted scarf','a rocking horse','a little brass bell'];
let won=new Set(storage.read('delivered',[]).filter(i=>houses[i]));
let perfect=new Set(storage.read('bullseyes',[]).filter(i=>won.has(i)));
let gold=false;
let scene,phase='menu',selected=-1,round=0,run=0,playerSpeed=storage.read('slow',false)?0.55:1;
clock();setInterval(clock,1000);
let aiming={t:0,period:2300,position:0,center:0,width:0};
const intro=$('#journey'),game=$('#game'),book=$('#make'),helpButtons=$$('[data-help]');
function updateScore(){
 $('#delivered').textContent=won.size+' / 8';$('#perfect').textContent=perfect.size;
 $$('.marker').forEach((b,i)=>{let complete=won.has(i);b.disabled=complete;b.classList.toggle('complete',complete);b.innerHTML='<i><b>'+(complete?'✓':i+1)+'</b></i>';b.setAttribute('aria-label',(complete?'✓, delivered to ':i+1+', fly to ')+houses[i])});
 
}
function progress(){
 const completed=won.size===8,onward=allFound()?'Go to the Post Office':'Find the next gift';
 dialog((completed?'<img class="banner" src="assets/sleigh.webp" alt="">':'')+'<h2>'+(completed?'Every house is glowing!':'Delivery log')+'</h2><p>'+won.size+' of 8 presents delivered · '+perfect.size+' perfect drops</p>'+
 (completed?'<p class="gift-note">All eight families have their presents.</p>':'<div class="log">'+houses.map((house,i)=>'<button data-stop="'+i+'" '+(won.has(i)?'class="done" disabled':'')+'><span>'+(i+1)+'. '+house+'</span><span>'+(perfect.has(i)?'★ Perfect':won.has(i)?'Delivered':'Fly here')+'</span></button>').join('')+'</div>')+
 '<div class="actions">'+(completed?'<button class="button" id="postNow">'+onward+'</button>':'<button class="button" id="flyOn">Keep flying</button><button class="textBtn" id="postNow">'+onward+'</button>')+'</div>'+(won.size?'<button id="again" class="textBtn">Play again</button>':''));
 $$('[data-stop]').forEach(b=>b.onclick=()=>{closePop();if(game.hidden)startGame();else if(!book.hidden)leaveBook();if(phase!=='map')toMap();choose(+b.dataset.stop)});
 $('#postNow').onclick=()=>travel(nextGift());
 if($('#flyOn'))$('#flyOn').onclick=()=>{closePop();if(game.hidden)startGame()};
 if($('#again'))$('#again').onclick=()=>{if(!completed){dialog('<h2>Start a new flight?</h2><p>Your deliveries will reset. Your saved Christmas card stays on this device.</p><div class="actions"><button class="button" id="confirmReset">Play again</button><button class="textBtn" id="keep">Cancel</button></div>');$('#keep').onclick=progress;$('#confirmReset').onclick=resetGame}else resetGame()}
}
function resetGame(){
 closePop();won.clear();perfect.clear();storage.write('delivered',[]);storage.write('bullseyes',[]);updateScore();if(game.hidden)startGame();else{leaveBook();scene.reset();toMap()}scene.reset()
}
function help(){
 dialog('<img src="assets/sleigh.webp" class="banner" alt=""><h2>How to play</h2><ol><li><b>Choose a rooftop.</b> Tap a number to fly there. Drag the park to turn it, or use the zoom controls.</li><li><b>Time your drop.</b> Tap Drop gift when the pointer is in the green. Land in the gold for a perfect star.</li><li><b>Light the windows.</b> Missed one? Try again. Fill all eight homes to earn the sleigh gift.</li></ol><label class="assist"><input type="checkbox" id="slow" '+(playerSpeed<1?'checked':'')+'> Slow down the pointer</label><button class="button" id="gotIt">'+(game.hidden?'Play now':'Back to the sleigh')+'</button>');
 $('#slow').onchange=e=>{playerSpeed=e.target.checked?.55:1;storage.write('slow',playerSpeed<1)};
 $('#gotIt').onclick=()=>{closePop();if(game.hidden)startGame()}
}
helpButtons.forEach(b=>b.onclick=help);$('#score').onclick=progress;
// The page of the makers holds one of them at a time: the card, the calendar or the recap video.
function makeCard(){dressMaker();drawCard();if(friends&&!invitation)api().catch(()=>{});openBook('card')}
function openBook(desk){if(pop.open)closePop();book.dataset.desk=desk;book.hidden=false;intro.inert=true;game.inert=true;document.body.classList.add('writing');book.scrollTop=0;if(scene)scene.pause(true)}
function leaveBook(){hush();book.hidden=true;intro.inert=!game.hidden;game.inert=false;document.body.classList.remove('writing');if(scene&&!game.hidden)scene.pause(false);document.dispatchEvent(new Event('deskleft'))}
function home(){
 if(pop.open)closePop();if(!book.hidden){leaveBook();return}if(game.hidden){eve?newYear.go('beach'):travel(0);return}
 run++;game.hidden=true;intro.inert=false;document.body.classList.remove('playing');phase='menu';if(scene)scene.pause(true)
}
$('#home').onclick=home;$('#exit').onclick=home;
const pins=houses.map((name,i)=>{const b=document.createElement('button');b.className='marker';b.title=name;b.onclick=()=>choose(i);$('#markers').append(b);return b});
function startGame(){
 if(!book.hidden)leaveBook();
 intro.inert=true;game.hidden=false;document.body.classList.add('playing');
 if(musicWanted&&track.paused)playMusic();
 if(!scene){
  try{scene=window.createVillage($('#viewport'),pins,won,choose,reduced)}catch(err){console.error('3D unavailable',err);scene=flatVillage()}
  scene.daylight?.(false);
 }
 scene.pause(false);scene.resize();toMap()
}
function toMap(){
 $('#cancel').disabled=false;
 ++run;phase='map';selected=-1;game.classList.remove('flying');$('#aim').hidden=true;$('#instructions').hidden=false;
 $('#instructions strong').textContent=won.size===8?'All presents delivered!':'Pick a rooftop';
 $('#instructions span').textContent=won.size===8?'Tap your score to see your rewards.':won.size?(8-won.size)+(won.size===7?' home':' homes')+' left to fill':'Fill all 8 homes to earn a gift';
 scene.map();updateScore()
}
function later(time,job){const token=run;setTimeout(()=>{if(run===token)job()},time)}
function choose(i){
 if(phase!=='map'||won.has(i)||!houses[i])return;
 sound(.9);selected=i;phase='flying';game.classList.add('flying');$('#instructions').hidden=true;
 $('#aim').hidden=false;$('#houseLabel').textContent=houses[i];$('#tip').textContent='Flying in with '+gifts[i]+'…';
 $('#drop').disabled=true;$('#needle').style.left='0%';const size=.39-.013*won.size;
 aiming={position:0,t:0,center:.34+((i*23+won.size*13)%32)/100,width:size,period:3940-won.size*120};
 $('.zone').style.left=(aiming.center-size/2)*100+'%';$('.zone').style.width=size*100+'%';
 scene.fly(i,aiming.center);
 later(reduced?80:1100,()=>{phase='aim';$('#tip').textContent='Drop on green. Gold earns a star.';$('#drop').disabled=false;aiming.t=performance.now();round++;tickAim(aiming.t,round)})
}
function tickAim(now,sequence){
 if(phase!=='aim'||sequence!==round)return;
 let dt=clamp(now-aiming.t,0,55);aiming.t=now;
 if(!pop.open&&!document.hidden&&book.hidden){
  aiming.position=(aiming.position+dt*playerSpeed*2/aiming.period)%2;
  const angle=aiming.position*Math.PI;
  aiming.x=.5-.5*Math.cos(angle);
  $('#needle').style.left=(aiming.x*100)+'%';scene.aim(angle)
 }
 requestAnimationFrame(t=>tickAim(t,sequence))
}
// Straight on to the next dark home. The cross on the way leads to the map, to choose another.
function flyOn(from){
 const next=houses.map((_,n)=>(from+1+n)%houses.length).find(n=>!won.has(n));
 ++run;phase='map';choose(next)
}
function drop(){
 if(phase!=='aim')return;
 const i=selected,error=(aiming.x-aiming.center)/aiming.width,win=Math.abs(error)<=.5,best=Math.abs(error)<=.17;
 phase='falling';$('#drop').disabled=true;$('#cancel').disabled=true;
 $('#tip').textContent=win?'Down the chimney…':'A little wide…';scene.drop(error,win);
 later(reduced?60:700,()=>{
  $('#cancel').disabled=false;
  if(win){
   won.add(i);if(best)perfect.add(i);storage.write('delivered',[...won]);storage.write('bullseyes',[...perfect]);updateScore();
   scene.light(i);sound(best?1.2:1);burst($('#houseLabel'));
   $('#tip').textContent=best?'★ Perfect drop!':'Delivered to '+houses[i]+'!';
   const full=won.size===8,earned=full&&!collected.has(4);if(full)winGift(4);
   later(1050,()=>{
    if(!full&&!pop.open&&book.hidden)return flyOn(i);
    toMap();if(full&&!pop.open&&book.hidden)earned?flightSuccess():progress()
   })
  }else{
   $('#tip').textContent='In the snow! Try the green zone.';aiming.period=Math.min(6000,aiming.period+450);phase='aim';$('#drop').disabled=false;
   aiming.t=performance.now();round++;tickAim(aiming.t,round)
  }
 })
}
$('#drop').onclick=drop;$('#cancel').onclick=toMap;
$('#zoomPlus').onclick=()=>scene.zoom(1.18);$('#zoomMinus').onclick=()=>scene.zoom(1/1.18);$('#recenter').onclick=()=>scene.center();
addEventListener('resize',()=>{if(scene&&!game.hidden)scene.resize()});
addEventListener('keydown',e=>{
 if(pop.open||e.target.matches('input,textarea'))return;
 if(e.key==='Escape'&&!settings.hidden){toggleSettings(false);return}
 if(e.key==='Escape'&&!book.hidden){leaveBook();return}
 if(game.hidden||!book.hidden)return;
 if(e.key==='Escape'){if(phase==='map')home();else if(phase!=='falling')toMap()}
 if(e.target.matches('button,a'))return;
 if(e.code==='Space'){e.preventDefault();drop()}
 if(phase==='map'&&/^[1-8]$/.test(e.key))choose(Number(e.key)-1)
});
function flatVillage(){
 const view=$('#viewport');view.replaceChildren();view.classList.add('fallback');
 const buildings=houses.map((h,i)=>{let img=new Image();img.src='assets/'+['cabin','lodge','bakery'][i%3]+'.svg';view.append(img);return img});
 const s=new Image();s.id='littleSleigh';s.src=art('sleigh');view.append(s);
 let angle=0,scale=1,dragX=null,stop=-1,left=.5,top=.49;
 function glide(x,y){
  const dx=(x-left)*view.clientWidth,dy=(y-top)*view.clientHeight;
  const sign=dx<0?-1:1;
  s.getAnimations().forEach(a=>a.cancel());
  s.style.left=x*100+'%';s.style.top=y*100+'%';
  s.style.transform='scaleX('+sign+')';
  if(!reduced&&Math.hypot(dx,dy)>1){
   const pose=(u,bank)=>'translate('+(-dx*(1-u))+'px,'+(-dy*(1-u)-Math.sin(Math.PI*u)*view.clientHeight*.105)+'px) scaleX('+sign+') rotate('+bank+'deg)';
   s.animate({transform:[pose(0,0),pose(.25,-10),pose(.5,-4),pose(.75,5),pose(1,0)]},{duration:890,easing:'ease-in-out'})
  }
  left=x;top=y
 }
 function travelTo(i){
  stop=i;
  if(i<0)return glide(.5,.49);
  const x=parseFloat(buildings[i].style.left)/view.clientWidth;
  const y=(parseFloat(buildings[i].style.top)-52)/view.clientHeight;
  glide(clamp(x,.21,.79),clamp(y,.23,.64))
 }
 function layout(){
  let W=view.clientWidth,H=view.clientHeight;
  buildings.forEach((img,i)=>{
   let x=W*(.5+Math.sin(i*Math.PI/4+angle)*.355*scale),y=H*(.54-Math.cos(i*Math.PI/4+angle)*.26*scale);
   img.style.left=x+'px';img.style.top=y+'px';img.classList.toggle('lit',won.has(i));
   pins[i].style.transform='translate('+(x-24)+'px,'+(y-43)+'px)'
  })
 }
 view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);dragX=e.clientX};
 view.onpointermove=e=>{if(dragX!=null&&phase==='map'){angle+=(e.clientX-dragX)*.006;dragX=e.clientX;layout()}};
 view.onlostpointercapture=()=>dragX=null;
 return {resize(){layout();travelTo(stop)},reset:layout,light:layout,zoom:k=>{scale=clamp(scale*k,.7,1.13);layout()},center(){angle=0;scale=1;layout()},map(){layout();travelTo(-1)},fly:travelTo,drop(){sound()},aim(){},pause(){}}
}
updateScore()
