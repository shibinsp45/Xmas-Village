'use strict';
// Cards and links store the position of a colour here, so new ones go at the end.
const styles=[
 {label:'Santa',bg:'#fffaf0',ink:'#681426',accent:'#b51a30',picture:'santa'},
 {label:'Pine',bg:'#073d31',ink:'#fff6de',accent:'#f8d180',picture:'tree',dark:true},
 {label:'Snow',bg:'#e4eef7',ink:'#1b3455',accent:'#b22033',picture:'snowman'},
 {label:'Gold',bg:'#ffe4a2',ink:'#5c261a',accent:'#8d4818',picture:'deer'},
 {label:'Ruby',bg:'#8d1427',ink:'#fff3da',accent:'#ffd37c',picture:'snowman',dark:true},
 {label:'Night',bg:'#14235a',ink:'#fff6de',accent:'#ffd37c',picture:'deer',dark:true},
 {label:'Rose',bg:'#fbdfe3',ink:'#7a1733',accent:'#b3224a',picture:'santa'},
 {label:'New Year',bg:'#15245c',ink:'#fff6de',accent:'#ffd37c',dark:true}
];
// The last one is the card of the New Year village. It has its own words, song and cover, and no choice of colour.
const YEAR=7,ofYear=data=>data.theme===YEAR;
// The songs a card can sing once it is open. Links store the position here, so new ones go at the end; the first is sung without a choice.
const cardSongs=['wish','kannum','gabriyelinte','jingle','halls','tannenbaum','joy','silent','midnight','auld'],yearCards=yearSongs.map(s=>s[0]),songsOf=theme=>theme===YEAR?yearCards:cardSongs,songOf=(id,theme)=>songsOf(theme).includes(id)?id:songsOf(theme)[0];
const songChoice=theme=>$('#song').innerHTML=songsOf(theme).map(id=>'<option value="'+id+'">'+(theme===YEAR?yearSongs:songs).find(s=>s[0]===id)[1]+'</option>').join('');songChoice(0);
const palette=[0,4,6,1,2,5,3];
const colour=n=>Number.isInteger(n)&&styles[n]?n:0;
const media={};
// Phones lose pictures on the way. Each is asked for three times; a card opens without its picture rather than not at all.
async function bring(name,tries=3){
 const img=new Image();img.src=art(name)+(tries<3?'?'+tries:'');
 try{await img.decode();return img}catch{
  if(tries===1)return Object.assign(document.createElement('canvas'),{width:1,height:1});
  await rest(800);return bring(name,tries-1)
 }
}
const allImages=firstView.then(()=>Promise.all(['santa','tree','deer','snowman','forest','bell'].map(async n=>{media[n]=await bring(n)})));
// A lost font leaves plainer lettering, never an unopened card.
const ready=Promise.all([allImages,...['96px Waterfall','700 17px Fraunces','700 48px Urbanist','62px "Zen Loop"','44px Yomogi'].map(f=>document.fonts.load(f).catch(()=>{}))]);
let theme=0;
const userCard=()=>({to:$('#to').value.trim(),from:$('#from').value.trim(),message:$('#message').value.trim()||(eve?suggestedYear:'Wishing you a very merry Christmas and a happy New Year!'),theme:eve?YEAR:theme,song:$('#song').value,...(eve?{photo:cardPicture}:{})});
// The six pictures of the New Year card, small, under its preview.
let cardPicture=0;
$('.scenes').insertAdjacentHTML('beforeend',cardPictures.map((name,i)=>'<label><input type="radio" name="scene" value="'+i+'" aria-label="'+name+'"><i style="--n:'+i+'"></i></label>').join(''));
const showScene=()=>{$('.scenes b').textContent=cardPictures[cardPicture];$$('.scenes input').forEach((e,i)=>e.checked=i===cardPicture)};showScene();
$('.scenes').onchange=e=>{cardPicture=pictureNo(e.target.value);showScene();storeCard();prepare()};
// Each village has a card of its own in the maker, and keeps it.
const suggested=$('#message').defaultValue,suggestedYear='May 2027 bring you good health, good people and good news.';
let maker;
function dressMaker(){
 if(maker===eve)return;maker=eve;
 const mine=storage.read(eve?'yearCard':'card',null),other=eve&&!mine?storage.read('card',null):null;
 $('#to').value=mine?.to||'';$('#from').value=mine?.from||other?.from||'';$('#message').value=mine?.message??(eve?suggestedYear:suggested);songChoice(eve?YEAR:0);$('#song').value=songOf(mine?.song,eve?YEAR:0);
 if(mine&&!eve)theme=mine.theme===3&&!goldOpened||mine.theme===YEAR?0:colour(mine.theme);
 if(eve)cardPicture=pictureNo(mine?.photo);showScene();
 $('#make h2').textContent=eve?'Your New Year card':'Your Christmas card';$('#make label:has(#message)').firstChild.textContent=eve?'Your New Year wish':'Your Christmas wish';
 $('#order').textContent=eve?'They hear fireworks as it opens, then this song.':'They hear a Christmas greeting while they scratch, then this song.';
 $('#artwork').setAttribute('aria-label',(eve?'New Year':'Christmas')+' card preview');$('#make .colours').hidden=eve;$('#make .scenes').hidden=!eve;$('#film').hidden=eve;progressText()
}
dressMaker();
function wrap(g,text,max){
 let lines=[],s='';
 for(let word of text.split(/\s+/u)){
  if(g.measureText(s+' '+word).width>max&&s){lines.push(s);s=''}
  if(g.measureText(word).width>max){
   for(let letter of Array.from(word)){if(g.measureText(s+letter).width>max){lines.push(s);s=''}s+=letter}
  }else s+=(s?' ':'')+word
 }
 if(s)lines.push(s);return lines
}
function design(canvas,data){
 if(ofYear(data))return designYear(canvas,data);
 const g=canvas.getContext('2d'),style=styles[data.theme]||styles[0];
 g.fillStyle=style.bg;g.fillRect(0,0,1080,1350);g.textAlign='center';g.textBaseline='middle';
 g.save();g.globalAlpha=style.dark?.11:.48;g.drawImage(media.forest,-550,706,2180,700);g.restore();
 let gradient=g.createLinearGradient(0,700,0,1110);gradient.addColorStop(0,style.bg);gradient.addColorStop(1,style.bg+'00');g.fillStyle=gradient;g.fillRect(0,680,1080,480);
 g.strokeStyle=style.accent;g.lineWidth=3;g.strokeRect(28,28,1024,1294);g.lineWidth=1;g.strokeRect(38,38,1004,1274);
 const write=(txt,y,font,color,max=932,stroke=0)=>{
  g.font=font;g.fillStyle=color;g.fillText(txt,540,y,max);if(stroke){g.strokeStyle=color;g.lineWidth=stroke;g.strokeText(txt,540,y,max)}
 };
 for(let i=0;i<66;i++){
  const x=59+(i*263)%968,y=65+(i*153)%1200;
  if(y<953&&Math.abs(x-540)<410)continue;
  g.font=(i%2?'22':'40')+'px Georgia';g.fillStyle=style.accent+'9a';g.fillText('✦',x,y)
 }
 write(data.to?'Dear '+data.to+',':'With love',108,'bold 46px Yomogi',style.ink,900);
 write('Merry',239,'230px Waterfall',style.ink,940,3);
 write('Christmas',427,'800 144px Urbanist',style.ink);
 write('& Happy New Year 2027',566,'bold 68px "Zen Loop"',style.accent,920,1);
 let sz=45,lines;
 do{g.font='550 '+sz+'px Urbanist';lines=wrap(g,data.message,875);if(lines.length<=4)break;sz-=2}while(sz>27);
 const lineH=sz*1.25;
 lines.forEach((s,i)=>write(s,723+lineH*(i-(lines.length-1)/2),'550 '+sz+'px Urbanist',style.ink,894));
 write(data.from?'From '+data.from:'From Santa',884,'bold 47px Yomogi',style.accent,830);
 const img=media[style.picture],h=300,w=h*img.width/img.height;
 g.drawImage(img,540-w/2,933,w,h);
 write('@buildwithsoulx',1272,'700 31px Urbanist',style.ink,340);
}
function drawCard(){const data=userCard();(ofYear(data)?ready.then(()=>letterReady(data)):ready).then(()=>design($('#artwork'),userCard()))}
// The row of card colours in the card maker and the invitation. Gold opens when a friend joins.
function colourPicker(panel,current,choose){
 const unlocked=gold||goldOpened,row=$('.themes',panel),name=$('b',panel);
 name.textContent=styles[current].label;
 row.replaceChildren(...palette.filter(i=>i!==3||unlocked||friends).map(i=>{
  const style=styles[i],locked=i===3&&!unlocked,b=document.createElement('button');
  b.type='button';b.title=style.label;b.style.cssText='--card:'+style.bg+';--line:'+style.accent+';--mark:'+style.ink;
  b.setAttribute('aria-label',locked?'Gold, locked. It opens when a friend opens your card':style.label);b.setAttribute('aria-pressed',String(i===current));
  b.innerHTML='<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(locked?'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5Z':'m5 12.5 4.6 4.6L19 7.5')+'"/></svg></i>';b.classList.toggle('locked',locked);
  b.onclick=()=>{
   if(locked)return notice('Gold opens when a friend opens your card.');
   for(const other of row.children)other.setAttribute('aria-pressed',String(other===b));
   name.textContent=style.label;choose(i)
  };
  return b
 }))
}
function refreshThemes(){
 colourPicker($('#make .colours'),theme,i=>{theme=i;storeCard();prepare()})
}
// The link is made ready while the card is written, so that it is there before the first tap.
let soon=0;
function prepare(){clearTimeout(soon);soon=setTimeout(()=>{if($('#from').value.trim())keepCard(shareData(userCard()).card)},700)}
function storeCard(){storage.write(eve?'yearCard':'card',userCard());drawCard()}
// Once something is written the card is kept, so its link is ready before the first tap.
$$('#make>.maker :is(input,textarea)').forEach(el=>{el.oninput=storeCard;el.onchange=prepare});
// The song is heard as soon as it is chosen, unless music is turned off.
$('#song').onchange=()=>{storeCard();if(musicWanted)playMusic($('#song').value)};
// What the friend will hear, in the same order: the greeting, then the song. It can be heard with the music off too, which is off again when the card is left.
let listening=false;
const listen=$('#listen'),playing=()=>listening&&(!track.paused||track.ended);
function showListening(){$('span',listen).textContent=playing()?'Stop':'Listen';$('use',listen).setAttribute('href',playing()?'#i-stop':'#i-play')}
function hush(){
 if(onlyListening){onlyListening=musicWanted=false;storage.write('playMusic',false);track.pause();radioUI()}
 listening=false;showListening()
}
listen.onclick=()=>{
 if(playing()){hush();track.pause();return}
 onlyListening||=!musicWanted;musicWanted=listening=true;newGreeting(eve);singAfter($('#song').value);showListening()
};
for(const kind of ['play','pause'])track.addEventListener(kind,showListening);
document.addEventListener('earned',refreshThemes);refreshThemes();
// The New Year card needs a picture and a handwriting of its own; it is drawn when its maker is opened.
if(!ofYear(userCard()))drawCard();
const onPhone=()=>matchMedia('(pointer:coarse)').matches;
// Made without waiting, because phones only open their menu straight after a tap.
function imageFile(canvas,name,type,quality){
 const address=canvas.toDataURL(type,quality),bytes=Uint8Array.from(atob(address.split(',')[1]),c=>c.charCodeAt(0));
 return {address,file:new File([bytes],name,{type})}
}
function downloadFile(file){
 const a=document.createElement('a'),url=URL.createObjectURL(file);a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
// The phone's own menu. True once it has been used or closed.
async function phoneMenu(file){
 try{await navigator.share({files:[file]});return true}catch(err){return err.name==='AbortError'}
}
// A computer downloads the picture. An iPhone opens its menu, which has Save Image. Other phones choose, because their menus often cannot save.
async function downloadCanvas(canvas,name){
 const {address,file}=imageFile(canvas,name,'image/png'),menu=!!navigator.canShare?.({files:[file]});
 if(!onPhone())return downloadFile(file);
 const apple=/iP(hone|ad|od)/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
 if(menu&&apple&&await phoneMenu(file))return;
 dialogOver('<h2>Save image</h2><img id="savePicture" alt="Your picture"><div class="actions"><button class="button" id="saveNow">Download</button>'+(menu?'<button class="textBtn" id="saveMore">More options</button>':'')+'</div><p class="small">Or press and hold the picture.</p>','save');
 $('#savePicture').src=address;$('#saveNow').onclick=()=>{downloadFile(file);notice('Saving to your downloads.')};
 if(menu)$('#saveMore').onclick=()=>phoneMenu(file)
}
const fileName=data=>ofYear(data)?'New-Year-wish':'Christmas-wish';
$('#download').onclick=()=>downloadCanvas($('#artwork'),fileName(userCard())+'.png');
// The gold cover, the same on every card that is waiting to be scratched.
function goldCover(g,from=''){
 const sheen=g.createLinearGradient(0,30,540,645);
 ['#8f4a13','#ffdc7c','#fff0b9','#d6a044','#ffe9a1','#be7124'].forEach((color,i)=>sheen.addColorStop(i/5,color));
 g.fillStyle=sheen;g.fillRect(0,0,540,675);
 for(let i=0;i<18500;i++){g.fillStyle=i%2?'#fff4':'#7a42251f';g.fillRect(Math.random()*540,Math.random()*675,1.4,1.5)}
 g.strokeStyle='#fff9';g.lineWidth=3;g.strokeRect(14,14,512,647);
 g.fillStyle='#691526';g.textAlign='center';g.drawImage(media.bell,162,93,216,208);
 g.font='99px Waterfall';g.fillText('For you',270,394);g.font='bold 32px Urbanist';g.fillText('Scratch to reveal',270,487);
 g.font='bold 23px Yomogi';g.fillText(from?'From '+from:'A Christmas wish',270,555,458);
}
// 'preview' is the visitor's own card, 'gift' comes from Santa and 'receive' from a friend, with the friend's code.
async function unwrap(data,mode,code=''){
 await ready;
 const year=ofYear(data),kind=year?'New Year':'Christmas',joy=year?'Happy New Year':'Merry Christmas';
 if(year){await Promise.all([letterReady(data),envelopeReady()]);dialog(letterPage(),'mail')}
 else dialog('<div class="reveal"><canvas id="revealArt" width="1080" height="1350" aria-label="Your '+kind+' card"></canvas><canvas id="foil" tabindex="0" role="button" aria-label="Reveal your '+kind+' card" width="540" height="675"></canvas></div><p class="revealNote" aria-live="polite"></p><div class="actions"><button id="instant" class="textBtn">Reveal without scratching</button></div>','card');
 const artwork=$('#revealArt'),cover=$(year?'#letter':'#foil'),note=$('.revealNote');
 // However a friend's card is closed, the visit goes on from there.
 if(mode==='receive')backTo=explore;
 design(artwork,data);artwork.setAttribute('aria-label',joy+(year?' 2027':'')+(data.to?' '+data.to:'')+'. '+data.message+(data.from||!year?' From '+(data.from||'Santa'):''));
 let done=false,sung=false;const sing=()=>{if(!sung){sung=true;singAfter(songOf(data.song,data.theme))}};
 // A computer allows sound with the first press, a phone when the finger is lifted.
 newGreeting(year);for(const kind of ['pointerdown','pointerup','touchend','click','keydown'])cover.addEventListener(kind,greet);
 function reveal(){
  if(done)return;done=true;sing();
  if(mode==='gift'){
   // Santa's card is for the visitor, so their own card starts with their name as the sender.
   if(!data.last){opened=true;storage.write('unboxed',true);$('#from').value||=data.to}
   else{goldOpened=true;storage.write('goldUnboxed',true);theme=3}
   storeCard();progressText()
  }
  if(mode==='receive')thankSender(code);
  if(!year){cover.classList.add('gone');cover.tabIndex=-1;cover.setAttribute('aria-hidden','true');sound();burst(artwork)}
  note.textContent=mode==='preview'?'Your card is ready to send.':joy+(data.to?', '+data.to:'')+'!';
  const row=$('.actions',modal);row.innerHTML='<button id="continue" class="button"></button><button id="saveReceived" class="textBtn">Save image</button>';
  const main=$('#continue'),more=(label,go)=>{const b=document.createElement('button');b.className='textBtn';b.textContent=label;b.onclick=go;row.append(b)};
  $('#saveReceived').onclick=()=>downloadCanvas(artwork,fileName(data)+'.png');
  if(mode==='preview'){main.textContent='Share my card';main.onclick=()=>{if($('#from').value.trim())return shareDialog(data);closePop();myCard()}}
  if(mode==='gift'){main.textContent='Make my own card';main.onclick=makeCard;more('Share card',()=>shareDialog(data))}
  if(mode==='receive'){main.textContent=!eve&&carolAhead()?'Hear the carol':'Explore the village';main.onclick=explore;more('Make your own card',()=>{backTo=null;makeCard()})}
  if(mode==='preview')more('Edit',closePop);
  main.focus({preventScroll:true})
 }
 if(year){
  const to=data.to||'you',by=data.from||'a friend',letter=openLetter({breaks:sing,opened:reveal});$('.address b').textContent=to;$('.address small').textContent='from '+by;
  note.textContent=mode==='preview'?'This is how '+(data.to||'your friend')+' gets it.':(data.to?data.to+', a':'A')+' letter from '+by;$('#instant').onclick=letter.atOnce;cover.focus({preventScroll:true});return
 }
 const foil=cover,g=foil.getContext('2d',{willReadFrequently:true});let prev=null;goldCover(g,data.from);
 $('#instant').onclick=reveal;
 function rub(e){
  const r=foil.getBoundingClientRect(),x=(e.clientX-r.left)*540/r.width,y=(e.clientY-r.top)*675/r.height;
  g.globalCompositeOperation='destination-out';g.lineCap='round';g.lineWidth=80;g.strokeStyle='black';g.beginPath();g.moveTo(prev?.x??x-.1,prev?.y??y);g.lineTo(x,y);g.stroke();prev={x,y};
 }
 let moved=0,byMouse=false,stroke=0;
 function check(){
  if(done)return;
  const bits=g.getImageData(0,0,540,675).data;let scratches=0,total=0;
  for(let j=5;j<675;j+=10)for(let i=5;i<540;i+=10){total++;if(bits[4*(j*540+i)+3]<80)scratches++}
  if(scratches/total>.32)reveal();else note.textContent='Keep scratching… '+Math.round(scratches/total/.32*100)+'%'
 }
 foil.onpointerdown=e=>{byMouse=e.pointerType==='mouse';stroke=0;foil.setPointerCapture(e.pointerId);rub(e)};
 foil.onpointermove=e=>{if(prev&&!done){rub(e);stroke++;if(++moved%6===0)check()}};
 foil.onlostpointercapture=()=>{prev=null;check()};
 // A plain mouse click, a key press or a screen reader opens the whole card at once.
 foil.onclick=e=>{if(e.detail===0||byMouse&&stroke<3)reveal()};
 foil.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();reveal()}}
}
$('#preview').onclick=()=>{hush();unwrap(userCard(),'preview')};
const icons={
 'WhatsApp':'<path d="M20 11.6a8 8 0 0 1-11.9 7L4 20l1.2-4.2A8 8 0 1 1 20 11.6Z"/><path d="M8.5 8.5c.7 3.4 3.1 5.7 6.6 6.6l1-1.8-2-1-1.1 1.1-2.6-2.6 1-1-1-2Z"/>',
 'Facebook':'<path fill="currentColor" stroke="none" d="M14 22v-9h3l.5-3.6H14V7q0-2 2-2h2V2h-3.3q-5 0-5 5v2.4H7V13h2.7v9Z"/>',
 'X':'<path d="M3 3h5l13 18h-5ZM21 3l-7.4 8.3M3 21l7.5-8.4"/>',
 'Instagram':'<rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/>',
 'Copy link':'<path d="M10 7l3-3a5 5 0 017 7l-3 3m-3 3-3 3a5 5 0 01-7-7l3-3m1 6 8-8"/>',
 'Share':'<path d="M12 3v12M7 8l5-5 5 5M5 12H3v9h18v-9h-2"/>'
};
const pressed=text=>btoa(Array.from(new TextEncoder().encode(text),b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''),unpressed=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)));
// Links sent before 25 December 2026 hold plain JSON.
const decode=s=>JSON.parse(unpressed(s));
// A whole card in as few letters as it takes: colour, song and code, then the names and the wish, one to a line. The wording the page suggests is left out.
const wordingOf=theme=>theme===YEAR?suggestedYear:suggested;
const cardInLink=({theme,song,photo,to,from,message},code='')=>''+theme+songsOf(theme).indexOf(songOf(song,theme))+(theme===YEAR&&photo||'')+code+'.'+pressed([to,from,message===wordingOf(theme)?'':message].join('\n'));
function cardFromLink(text){
 const [,theme,song,photo,code='',rest]=text.match(/^(\d)(\d)(\d?)([A-Z0-9]{6})?\.([\w-]+)$/),[to,name,...wish]=unpressed(rest).split('\n');
 if(!name||!styles[theme]||!songsOf(+theme)[song])throw Error();
 return {to,name,wish:wish.join('\n')||wordingOf(+theme),theme:+theme,song:songsOf(+theme)[song],photo:pictureNo(photo),code}
}
// Short links. Each card is kept once under its own random name, so writing the next one never changes a card already sent.
const kept=new Map(storage.read('sent',[]));
const sending=new Map();
const newName=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
// A shared tree is kept the same way: its decorations stand in place of the wish, under a colour that no card has. It carries no code.
const TREE=9;
function keepCard(card){
 const same=JSON.stringify(card),tree=card.theme===TREE;
 if(kept.has(same))return kept.get(same);
 let entry=sending.get(same);if(!entry)sending.set(same,entry={id:newName()});
 // The code of whoever sends it goes along, see thankSender in trail.js.
 return entry.reply??=(tree||invitation?Promise.resolve():api().catch(()=>{})).then(()=>office('send',{id:entry.id,card:invitation&&!tree?{...card,code:invitation.code}:card})).then(ok=>{
  if(!ok)return '';
  kept.set(same,entry.id);sending.delete(same);storage.write('sent',[...kept].slice(-40));return entry.id
 }).catch(()=>'').finally(()=>entry.reply=null)
}
const inside=address=>new URL(address,location.origin+location.pathname).href;
// The short link, at once if the card is kept. Otherwise the post office is asked, for ten seconds again and again if the connection stumbles, and a request that is under way gets half a minute: the first one of a visit can be slow.
// Only if it is closed or out of reach for all that time does the link hold the whole card itself, so that no card is lost.
const tune=d=>{const n=Math.max(0,songsOf(d.card.theme).indexOf(d.song));return n||d.photo?''+n:''};
function linkOf(details){
 if(!details.card)return details.url;
 const short=id=>id?inside((details.card.theme===TREE?'t/?':details.card.theme===YEAR?'n/?':'w/?')+id+(tune(details)+(details.photo||'')||'')):details.url,id=keepCard(details.card);
 if(typeof id==='string')return short(id);
 return (async()=>{
  const begun=Date.now(),late=rest(30000).then(()=>'');
  let got=await Promise.race([id,late]);
  while(!got&&friends&&Date.now()-begun<10000){await rest(600);got=await Promise.race([keepCard(details.card),late])}
  return short(got)
 })()
}
// A card on its way out. While the post office cannot be reached, its link holds the whole card.
function shareData(data){
 return {get url(){const url=new URL(location.pathname,location.origin);url.hash='c='+cardInLink(data,invitation?.code);return url.href},card:{name:data.from||(ofYear(data)?'A friend':'Santa'),to:data.to,wish:data.message,theme:data.theme},song:songOf(data.song,data.theme),...(ofYear(data)?{photo:pictureNo(data.photo)}:{}),image:()=>picture(data),...(ofYear(data)?{title:'A New Year wish',text:'I sent you a New Year letter. Break the seal and open it!'}:{title:'A Christmas wish',text:'I made a Christmas card for you. Unwrap it here!'})}
}
// The visitor's own card needs a sender's name before it goes.
function myCard(){
 const from=$('#from');if(from.value.trim())return shareData(userCard());
 from.focus();notice('Add your name, so they know who it is from.');return null
}
// Phones copy only straight after a tap, so the clipboard is given a link that may still be on its way.
async function copyText(text){
 try{await navigator.clipboard.write([new ClipboardItem({'text/plain':Promise.resolve(text).then(t=>new Blob([t],{type:'text/plain'}))})])}
 catch{await navigator.clipboard.writeText(await text)}
}
const onItsWay=link=>{if(typeof link!=='string')notice('Getting your link…')};
async function copyLink(details,message='Link copied!'){
 const link=linkOf(details);onItsWay(link);
 try{await copyText(link);notice(message)}catch{
  const panel=pop.open?modal:$('.editor');$('.manual',panel)?.remove();let label=document.createElement('label');label.className='manual';label.textContent='Select and copy your link';let input=document.createElement('input');input.readOnly=true;input.value=await link;label.append(input);panel.append(label);input.focus();input.select()
 }
}
function picture(data){const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;design(canvas,data);return canvas}
// Instagram takes pictures, not links. A phone hands it the picture; a computer saves the picture. Both copy the link.
async function toInstagram(details){
 const {file}=imageFile(details.image(),details.card&&ofYear(details.card)?'New-Year-wish.jpg':'Christmas-wish.jpg','image/jpeg',.93);
 if(onPhone()&&navigator.canShare?.({files:[file]})){
  copyText(linkOf(details)).catch(()=>{});
  try{await navigator.share({files:[file]});notice('Link copied too. Add it to your story as a link sticker.');return}catch(err){if(err.name==='AbortError')return}
 }
 downloadFile(file);
 await copyLink(details,'Picture saved and link copied. Now post them on Instagram.')
}
async function share(details,service){
 if(!details)return;
 if(service==='Instagram')return toInstagram(details);
 const text=encodeURIComponent(details.text),link=linkOf(details);
 const page={WhatsApp:u=>'https://wa.me/?text='+text+'%20'+u,Facebook:u=>'https://www.facebook.com/sharer/sharer.php?u='+u,X:u=>'https://twitter.com/intent/tweet?text='+text+'&url='+u}[service];
 if(page){
  if(typeof link==='string')return window.open(page(encodeURIComponent(link)),'_blank','noopener,noreferrer');
  // Browsers allow a new tab only straight after a tap, so open it now and send it on when the link arrives.
  const tab=window.open('','_blank');if(!tab)return copyLink(details);
  try{tab.document.title=tab.document.body.textContent='Getting your link…'}catch{}
  tab.opener=null;tab.location.replace(page(encodeURIComponent(await link)));return
 }
 if(service==='Share'&&navigator.share){
  onItsWay(link);
  try{await navigator.share({title:details.title,text:details.text,url:await link});return}catch(e){if(e.name==='AbortError')return;if(e.name==='NotAllowedError')return notice('Your link is ready. Tap again to send it.')}
 }
 await copyLink(details)
}
function shareButtons(row,details){
 row.replaceChildren();
 for(let [name,icon] of Object.entries(icons)){
  if(name==='Share'&&!navigator.share)continue;
  let b=document.createElement('button');b.setAttribute('aria-label',name);b.title=name;
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>';
  b.onclick=()=>share(details(),name);row.append(b)
 }
}
function shareDialog(data){
 dialog((ofYear(data)?'':'<img src="assets/bell.webp" alt="">')+'<h2>Send your card</h2><p>'+(ofYear(data)?'They’ll break the seal to read it.':'They’ll scratch a gold cover to read it.')+' Anyone with the link can read your card.</p><button class="button" id="shareMain">'+(navigator.share?'Share link':'Copy card link')+'</button><div class="socials"></div>');
 const details=()=>shareData(data);keepCard(details().card);
 $('#shareMain').onclick=()=>share(details(),'Share');shareButtons($('.socials',modal),details)
}
$('#shareCard').textContent=navigator.share?'Share my card':'Copy my card’s link';
$('#shareCard').onclick=()=>share(myCard(),'Share');
shareButtons($('#sendCard'),myCard);
$('#film').onclick=()=>dialog('<video src="assets/SoulX-Christmas.mp4" autoplay muted playsinline loop controls aria-label="Merry Xmas from SoulX, with Luke 2:11: For there is born to you today, in David’s city, a Savior, who is Christ the Lord."></video><a class="button" href="assets/SoulX-Christmas.mp4" download>Save video</a>','film');
function readLink(){
 const result=location.hash.match(/^#(c|card|invite)=([\w.-]{1,4096})$/);if(!result)return;
 const clean=(s,limit)=>typeof s==='string'?s.slice(0,limit):'';
 try{
  if(result[1]==='c'){const card=cardFromLink(result[2]);return openWish(card,card.code)}
  let item=decode(result[2]);
  if(result[1]==='invite'){
   notice((clean(item.name,30)||'A friend')+' invited you to the village!');
   if(!$('#to').value&&item.name){$('#to').value=clean(item.name,30);drawCard()}
  }else if(typeof item.message==='string'&&item.message){
   openWish({to:item.to,name:item.from,wish:item.message,theme:item.theme,song:item.song},/^[A-Z0-9]{6}$/.test(item.code)?item.code:'')
  }else throw Error()
 }catch{notice('We couldn’t read this link. You can still play!')}
}
// Once the whole page is there, because a card may lead to the New Year village.
addEventListener('DOMContentLoaded',readLink);addEventListener('hashchange',readLink);
