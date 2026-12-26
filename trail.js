'use strict';
if(!xmas)$('#carol').remove(); // the Christmas section, see carol.js
const chapters=$$('.chapter'),santa=$('#santa'),collection=$('#collection'),advance=$('#next');
// Where each chapter sits on the trail, and the gift numbers in the order they are met. A gift keeps its number when chapters move.
const stops=Object.fromEntries([...chapters].map((c,i)=>[c.id,i])),lastStop=stops.post;
const souvenirs=[...chapters].filter(c=>c.dataset.gift).map(c=>+c.dataset.gift);
const collected=new Set(storage.read('souvenirs',[]).filter(x=>souvenirs.includes(x)));
if(won.size===8)collected.add(4);
// All seven gifts open Santa's card. A friend who opens the visitor's card adds one more, the gold card (6), at any time.
let opened=storage.read('unboxed',false),goldOpened=storage.read('goldUnboxed',false),at=-1,scrolled=false,invitation=null;
// Cards and who has opened them live in Firebase (game/post.js). If the post office is closed, the last card is not offered.
let friends=true;
// A friend who comes with a card hears the carol first and goes on to the village square when it is over. Whoever has stopped at the carol has heard it.
let guest=false,heard=false;
const carolAhead=()=>!!stops.carol&&!heard&&at!==stops.carol;
const quotes={1:'Delicious! Your bakery gift is packed.',2:'The tower is ringing. The bell gift is yours.',3:'All aboard! The workshop gift is yours.',4:'All eight homes are glowing. The sleigh gift is yours.',5:'Tree ready! Drag to move or tap to remove.',7:'Every gift has its twin. The matching gift is yours.',8:'You found them all. The hide and seek gift is yours.'};
function musicStart(song){if(musicWanted&&track.paused)playMusic(song||(carol.here()?carol.song():musicName))}
// Takes the name of a chapter or its place on the trail.
function travel(to){
 if(eve)newYear.leave();
 let n=stops[to]??to;stay();
 if(pop.open)closePop();if(!book.hidden)leaveBook();if(!game.hidden)home();
 if(n<0||n>lastStop)n=0;
 flight.direct(n);
 intro.scrollTo({top:chapters[n].offsetTop,behavior:reduced?'instant':'smooth'});
 if(n===stops.carol&&musicWanted&&(speaking||carol.song()!==musicName))playMusic(carol.song());else if(n!==0)musicStart()
}
// A finished round moves on by itself, after a moment to enjoy it. Scrolling, a dialog or playing again calls it off.
let moving=0;
function stay(){clearTimeout(moving);moving=0;advance.classList.remove('soon')}
function moveOn(wait=2600,go){
 stay();const from=at,room=chapters[from];
 if(!go){advance.style.setProperty('--wait',wait+'ms');advance.classList.add('soon')}
 moving=setTimeout(()=>{
  stay();if(at!==from||pop.open||!book.hidden||!settings.hidden||document.hidden)return;
  if(go)return go();
  if(room.contains(document.activeElement))intro.focus({preventScroll:true});
  // Forward to the next unfinished round. With nothing left ahead, the Post Office has the card.
  travel([...chapters].slice(from+1).find(c=>c.dataset.gift&&!collected.has(+c.dataset.gift))?.id||'post')
 },wait)
}
function nextStop(){
 if(at===lastStop||guest&&carol.here())return travel(0);
 // From the square the way in leads to what is still to do.
 travel(at?at+1:allFound()||cardWaiting()?'post':localGiftCount()||!carolAhead()?nextGift():1)
}
advance.onclick=nextStop;
// On the square the large button leads into the hunt; the arrow at the right leads to the next page, there as everywhere.
const onward=$('#onward');$('span',onward).textContent=chapters[1].dataset.label;onward.setAttribute('aria-label',chapters[1].dataset.label+', next page');onward.onclick=()=>travel(1);
$$('[data-go]').forEach(b=>b.onclick=()=>travel(b.dataset.go));
$('#panorama').onclick=e=>{
 if(e.target.closest('.place'))return;
 const r=e.currentTarget.getBoundingClientRect();
 const x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;
 // Left, right, top and bottom of each building in the wide and the tall picture.
 const spots=upright.matches?{evergreen:[.34,.66,.47,.8],toys:[.62,.88,.6,.77],tower:[.18,.36,.4,.74],bakery:[0,.2,.46,.86],post:[.84,1,.52,.86]}:{evergreen:[.4,.6,.29,.86],toys:[.6,.82,.52,.82],tower:[.21,.36,.2,.76],bakery:[0,.24,.24,.86],post:[.8,1,.38,.86]};
 const hit=Object.keys(spots).find(id=>{const [l,r,t,b]=spots[id];return x>l&&x<r&&y>t&&y<b});
 if(hit)travel(hit)
};
santa.onclick=()=>{if(at!==stops.flight)travel('flight');else startGame()};
const localGiftCount=()=>souvenirs.filter(n=>collected.has(n)).length;
const giftTotal=()=>souvenirs.length+(collected.has(6)?1:0);
// Whoever has opened Santa's card keeps it, even if a new round is added later.
const allFound=()=>opened||localGiftCount()===souvenirs.length;
// Santa's card first if both are waiting, then the gold one that a friend has earned. That one waits for no gifts, and it is still to be earned while the post office is open.
const santaWaiting=()=>allFound()&&!opened,cardWaiting=()=>santaWaiting()||gold&&!goldOpened,lastCardOpen=()=>friends&&!gold&&!goldOpened;
// The next gift to look for, onward from here and then from the start of the trail.
const nextGift=()=>{const missing=[...chapters].filter(c=>c.dataset.gift&&!collected.has(+c.dataset.gift));return (missing.find(c=>stops[c.id]>at)||missing[0]||{id:'post'}).id};
function progressText(){
 const count=localGiftCount(),eligible=allFound();
 gold=collected.has(6);
 $('b',collection).textContent=collected.size+' / '+giftTotal();
 collection.setAttribute('aria-label',collected.size+' / '+giftTotal()+' gifts. Open my gift list');
 for(const c of chapters)if(collected.has(+c.dataset.gift)){
  const info=$('.story p',c);info.textContent=quotes[c.dataset.gift];info.classList.add('done');
  $('.place[data-go="'+c.id+'"]')?.classList.add('found')
 }
 const waiting=cardWaiting(),last=waiting&&!santaWaiting(),earn=lastCardOpen(),room=eligible||waiting;
 $('#letterDesk').hidden=room;$('#secret').hidden=!room;$('#early').textContent=earn?'Send a card, earn the last one':'Make a card';
 $('#postTitle').textContent=waiting?'A gift for you':'The Post Office';
 $('#boxNote').textContent=!room?'Find seven gifts around the village to open Santa’s card.':
  waiting?(last?'Your friend opened your card. Your last card is here.':'You found every gift. Santa left you a card.'):
  earn?'Send a friend a card. When they open it, you earn the last card.':'Make a card for someone you love.';
 $('#found').textContent=count+' / '+souvenirs.length;
 $('#unlock').textContent=!waiting?'Make a card':last?'Open my last card':'Open Santa’s card';
 $('#chest').setAttribute('aria-label',!waiting?'Open my card again':last?'Open my last card':'Open Santa’s card');
 $('#makeNote').textContent=eve?'Your friend breaks the seal and finds your picture and your wish.':earn?'Send it to a friend. When they open it, you earn the last card.':'Make it yours, then share it with someone you love.';
 // The square says what the village is for, and offers one way in.
 const start=at===0,goal=$('#goal');goal.hidden=!start;advance.classList.toggle('start',start);$('span',advance).classList.toggle('button',start);
 goal.textContent=eligible?'You found every gift':count?count+' of '+souvenirs.length+' gifts found':'Find seven gifts to open Santa’s card';
 $('span',advance).textContent=start?(waiting?last?'Open my last card':'Open Santa’s card':eligible?'Make a card':count?'Find the next gift':'Start the gift hunt'):at===lastStop?'Back to the square':guest&&at===stops.carol?'Explore the village':(collected.has(+chapters[at]?.dataset.gift)?'Next · ':'')+(chapters[at+1]?.dataset.label||'Next');
 advance.classList.toggle('end',at===lastStop||guest&&at===stops.carol);
 document.dispatchEvent(new Event('earned'))
}
function winGift(n){
 if(collected.has(n))return;
 collected.add(n);storage.write('souvenirs',[...collected].filter(i=>i!==6));progressText();
 if(n===6)return tellLast();
 sound();burst(game.hidden?collection:$('#score'));
 // The flight and the toy shop move on in their own time, and the tree waits while it is being decorated.
 if(![3,4,6].includes(n)&&+chapters[at]?.dataset.gift===n)moveOn(n===5?5000:2600);
 if(!game.hidden)return;
 if(localGiftCount()===souvenirs.length&&!opened)notice('That’s every gift! Santa left you a card at the Post Office.');
 else if(n!==5)notice('Gift collected · '+collected.size+' of '+giftTotal())
}
// The sender of a card hears once that a friend has opened it, mostly at the start of their next visit, and opens the last card from there.
// The message waits for the end of whatever is open or being played. Until then, and on later visits, one line says it.
let goldTold=storage.read('goldTold',false),telling=0,lineSaid=false,drawn=false;
function tellLast(){
 clearTimeout(telling);if(!gold||goldOpened)return;
 const gift=chapters[at]?.dataset.gift,busy=eve||!drawn||pop.open||!book.hidden||!game.hidden||!settings.hidden||opening||moving||document.hidden,puzzle=at===stops.carol||gift&&!collected.has(+gift);
 // At the Post Office the words of the page say it as well, where the line would lie on the button.
 if(!busy&&(puzzle||goldTold)&&!lineSaid){lineSaid=true;if(at!==lastStop)notice('Your friend opened your card! Your last card is at the Post Office.')}
 if(goldTold&&lineSaid)return;
 if(busy||puzzle||goldTold){telling=setTimeout(tellLast,700);return}
 goldTold=lineSaid=true;storage.write('goldTold',true);
 dialog('<canvas class="goldCard" width="540" height="675" aria-hidden="true"></canvas><h2>You won the last card!</h2><p>It’s yours because your friend opened your card.</p><button class="button" id="openLast">Open my last card</button><br><button class="textBtn" id="laterLast">Later</button>','won');showGold();
 $('#openLast').onclick=()=>askName(true);$('#laterLast').onclick=closePop;$('#openLast').focus();sound();burst($('.goldCard'))
}
function flightSuccess(){
 notice(allFound()&&!opened?'That’s every gift! Santa left you a card at the Post Office.':'Every home is glowing! The sleigh gift is yours.');moveOn(3200)
}
function bag(){
 const lastCard=lastCardOpen();
 dialog('<h2>Your gifts</h2><p>'+collected.size+' of '+giftTotal()+' collected</p><div class="log">'+chapters.slice(1).filter(c=>c.id!=='carol').map(c=>{const n=+c.dataset.gift||6;const card=n===6&&cardWaiting();return '<button class="'+(card?'next':collected.has(n)?'done':c.id===nextGift()?'next':'')+'" data-route="'+c.id+'"><span>'+(n===6&&lastCard&&!santaWaiting()?'Last card':c.dataset.label)+'</span><span>'+(card?'Card waiting':collected.has(n)?'✓ Found':n===4&&won.size?won.size+' of 8 homes':n!==6?c.id===nextGift()?'Next gift':'Visit':lastCard?'Send a card':allFound()?'Make a card':'Seven gifts needed')+'</span></button>'}).join('')+'</div><button class="button" id="resume">'+(localGiftCount()<souvenirs.length?'Find next gift':opened?'Make a card':'Go to the Post Office')+'</button>');
 $$('[data-route]').forEach(b=>b.onclick=()=>b.dataset.route==='post'&&lastCard&&!santaWaiting()?(closePop(),makeCard()):travel(b.dataset.route));$('#resume').onclick=()=>{if(!opened||localGiftCount()<souvenirs.length)return travel(nextGift());closePop();makeCard()}
}
collection.onclick=bag;
// Santa lives in screen space so the same flight continues across room boundaries.
const flight = (()=>{
 const mix=(a,b,t)=>a+(b-a)*t;
 // Down the whole page he draws one winding line: a slanting sweep from side to side for each screen, and a round turn at each edge.
 const across=(a,b)=>Math.abs(b.x-a.x)>width*.25;
 const outward=(a,b)=>across(a,b)?Math.sign(b.x-a.x):a.x+b.x>width?-1:1;
 // Between two chapters on the same side he goes over to the other edge and back.
 const between=(a,b)=>({x:width*(outward(a,b)<0?.17:.83),y:mix(a.y,b.y,.5),w:Math.min(a.w,b.w)});
 // The line through all the resting places. It is level where he turns and keeps its pace where he flies on, so there is no corner in it.
 let knots=[];
 function weave(){
  knots=[];points.forEach((p,i)=>{if(i&&!across(points[i-1],p))knots.push({t:i-.5,...between(points[i-1],p)});knots.push({t:i,...p})});
  const slope=(a,b,key)=>(b[key]-a[key])/(b.t-a.t);
  knots.forEach((k,i)=>{
   const before=knots[i-1],after=knots[i+1];k.pace={};
   for(const key of ['x','y','w']){const m=before&&slope(before,k,key),n=after&&slope(k,after,key);k.pace[key]=m*n>0?2*m*n/(m+n):0}
  })
 }
 function onLine(t){
  let i=0;while(i<knots.length-2&&knots[i+1].t<=t)i++;
  const a=knots[i],b=knots[i+1],h=b.t-a.t,u=(t-a.t)/h,at={};
  for(const key of ['x','y','w'])at[key]=(2*u**3-3*u*u+1)*a[key]+(u**3-2*u*u+u)*h*a.pace[key]+(3*u*u-2*u**3)*b[key]+(u**3-u*u)*h*b.pace[key];
  return at
 }
 // A button can take the visitor to any chapter: one sweep there, or over and back.
 const course=(a,b,t)=>{
  const u=mix(t,t*t*(3-2*t),.85),far=across(a,b)?0:(between(a,b).x-(a.x+b.x)/2)*Math.sin(Math.PI*u);
  // Stay small while crossing, so the team never leaves the screen.
  const grown=a.w<b.w?u**3:1-(1-u)**3;
  return {x:mix(a.x,b.x,u)+far,y:mix(a.y,b.y,u),w:mix(a.w,b.w,grown)*(1-.4*u*(1-u))}
 };
 let points=[],width=0,height=0,scrollPosition=0,along=0,pace=0,lag=45,pose,lead,trip,frameID=0,last=0;
 let facing=-1,pitch=-8,turningAt=-1000,drift=0,previous;
 const sparks=[];
 function layout(w,h){
  width=w;height=h;
  const compact=w/h<=.9,square=w/h<=1.4,short=h<600&&w>=h;
  const hero=compact?Math.min(w*.5,h*.24):square?w*.205:Math.min(w*.229,h*.435);
  const rest=compact?Math.min(w*.236,h*.14):Math.min(w*.155,h*.32);
  const mark=(x,y,size=rest)=>({x:x*w,y:y*h,w:size});
  // Neighbours sit on opposite sides, so the sleigh keeps crossing the page. At the carol he hovers between the top bar and the title.
  const places={
   square:mark(compact?.68:square?.787:.765,compact?(twoVillages()?h<600?.43:h<780?.412:.395:.395):short?.249:square?.284:.222,hero),
   carol:mark(compact?.84:short?.25:.87,compact?.335:short?.13:(68+h*.275)/2/h,compact||short?rest*.8:Math.min(rest*.8,(h*.275-88)*1.5)),bakery:mark(.153,compact?.925:.724),evergreen:mark(.84,compact?.365:.65,compact?rest*.85:rest),
   flight:mark(.50,.504,Math.min(w*.68,h*.51)),match:mark(.154,compact?.88:.72),
   seek:mark(.86,compact?.375:.27,rest*.85),tower:mark(.154,compact?.825:.73),
   toys:mark(.846,compact?.825:.70),post:mark(.155,compact?.925:.7)
  };
  points=[...chapters].map(c=>places[c.id]);weave();
  trip=null;pose=null;drift=0;previous=null;
  for(const spark of sparks)spark.remove();
  sparks.length=0;
 }
 function onTrail(t){
  if(reduced)return points[Math.round(t)];
  return onLine(t)
 }
 function draw(){
  // Keep the hit area on the sleigh. The whole team, including the runners, turns together.
  santa.style.transform='translate3d('+pose.x+'px,'+pose.y+'px,0) translate(-50%,-50%) rotate('+(pitch*facing)+'deg) scale('+(pose.w/360)+')';
  santa.style.setProperty('--heading',facing<0?'180deg':'0deg');
  santa.dataset.heading=facing<0?'left':'right';
 }
 function leaveDust(t){
  if(reduced||!game.hidden||!book.hidden||pop.open)return;
  const tail={x:pose.x-facing*pose.w*.42,y:pose.y+pose.w*(.09-pitch*.007)};
  const length=previous?Math.hypot(tail.x-previous.x,tail.y-previous.y):0;
  if(length<10&&previous)return;
  if(previous&&t-turningAt>145&&length<width*.38){
   const count=Math.min(4,Math.ceil(length/16));
   for(let i=0;i<count;i++){
    const spark=document.createElement('i');
    spark.className='wake';spark.setAttribute('aria-hidden','true');
    const size=2+Math.random()*3;
    spark.style.cssText='left:'+mix(previous.x,tail.x,i/count)+'px;top:'+(mix(previous.y,tail.y,i/count)+Math.random()*7-3.5)+'px;width:'+size+'px;height:'+size+'px';
    document.body.append(spark);
    sparks.push(spark);if(sparks.length>64)sparks.shift().remove();
   }
  }
  previous=tail
 }
 function request(){
  if(!frameID){last=performance.now();frameID=requestAnimationFrame(step)}
 }
 function step(now){
  frameID=0;
  const dt=clamp(now-last,1,132);last=now;
  let target;
  if(!trip){
   // The page can jump a chapter in a moment. The sleigh follows the same line at its own pace.
   const gap=scrollPosition-along;
   if(Math.abs(gap)>1.4)along=scrollPosition-Math.sign(gap)*1.4;
   pace=mix(pace,clamp(gap/420,-1/1500,1/1500),1-Math.exp(-dt/140));
   along=clamp(along+pace*dt,0,lastStop);
   if(Math.abs(scrollPosition-along)<.001&&Math.abs(pace)<1e-5){along=scrollPosition;pace=0}
   target=onTrail(along)
  }
  if(trip){
   const t=clamp((now-trip.start)/trip.duration);
   const b=points[trip.dest];
   target=course(trip.from,b,t);
   if(t===1&&(Math.abs(scrollPosition-trip.dest)<.005||now-trip.start>trip.duration+600)){trip=null;along=scrollPosition;pace=0}
  }
  // Two time-based filters give swipes and interrupted trips a soft takeoff and landing.
  const prevX=pose.x,prevY=pose.y;
  lag=mix(lag,45,1-Math.exp(-dt/500));
  const weight=1-Math.exp(-dt/lag);
  for(const key of ['x','y','w']){
   lead[key]=mix(lead[key],target[key],weight);
   pose[key]=mix(pose[key],lead[key],weight)
  }
  const dx=pose.x-prevX,dy=pose.y-prevY;
  if(dx*drift<0)drift=0;
  drift+=dx;
  if(drift*facing<-Math.min(7,width*.009)){
   facing=-facing;turningAt=now;drift=0;previous=null
  }
  // Bank uphill on the approach, then level out as the team settles.
  const tilt=clamp(Math.atan2(dy,Math.abs(dx)+dt*.23)*16,-13,18);
  const remaining=Math.hypot(target.x-pose.x,target.y-pose.y,target.w-pose.w);
  const rest=scrollPosition<.15?-9:-5;
  pitch=mix(pitch,rest+tilt,1-Math.exp(-dt/85));
  const moving=trip||pace||along!==scrollPosition||remaining>.18||Math.abs(pitch-rest)>.25;
  if(!moving){lead={...target};pose={...target};pitch=rest;previous=null;drift=0}
  else if(Math.abs(dx)+Math.abs(dy)>.4)leaveDust(now);
  draw();
  if(moving)frameID=requestAnimationFrame(step)
 }
 function follow(t,w,h){
  if(w!==width||h!==height)layout(w,h);
  scrollPosition=t;
  if(!pose||reduced){
   along=t;pace=0;pose={...onTrail(t)};lead={...pose};facing=pose.x>width*.55?-1:1;pitch=t===0?-9:-5;draw();
  }else request();
 }
 function direct(dest){
  if(reduced||!pose)return;
  const from={...pose},to=points[dest],dist=Math.hypot((from.x-to.x)/width,(from.y-to.y)/height);
  if(dist<.001&&Math.abs(from.w-to.w)<1){trip=null;return}
  lead={...from};
  if(outward(from,to)!==facing){
   facing=-facing;turningAt=performance.now();drift=0;previous=null;draw()
  }
  trip={from,dest,start:performance.now(),duration:1600+Math.min(600,dist*600)};
  request()
 }
 function interrupt(){if(trip){trip=null;along=scrollPosition;pace=0;lag=200}}
 return {follow,direct,interrupt,flying:()=>!!trip}
})();
for(const type of ['wheel','touchstart','pointerdown'])intro.addEventListener(type,flight.interrupt,{passive:true});

// The sleigh ride opens straight onto the rooftops, once for each arrival. Passing by does not open it, and a tap on the
// sleigh opens it again. It waits for Santa to land, and for an open dialog or a tab in the background.
let boarding=0;
function ride(wait=450){
 clearTimeout(boarding);if(at!==stops.flight)return;
 boarding=setTimeout(()=>{
  if(at!==stops.flight||!game.hidden)return;
  if(flight.flying()||pop.open||!book.hidden||!settings.hidden||document.hidden||Math.abs(intro.scrollTop-chapters[at].offsetTop)>2)return ride(300);
  startGame()
 },wait)
}
function scrollScene(){
 const width=innerWidth,height=intro.clientHeight,t=clamp(intro.scrollTop/height,0,lastStop);
 const nearest=Math.round(t);
 if(nearest!==at){
  at=nearest;
  $('#flightLink').hidden=onward.hidden=at!==0;snowfall=at===0?1:.4;
  // The way home shows everywhere but at home.
  if(at===0&&document.activeElement===$('#overview'))advance.focus({preventScroll:true});$('#overview').hidden=at===0;
  document.body.classList.toggle('indoors',chapters[at].classList.contains('inside'));
  if(at>=lastStop-1)sync(false);
  ride();
  progressText();document.dispatchEvent(new Event('arrived'))
 }
 flight.follow(t,width,height);
 santa.style.pointerEvents=t<.19||Math.abs(t-stops.flight)<.31?'auto':'none';santa.tabIndex=santa.style.pointerEvents==='auto'?0:-1;
 if(!reduced){
  for(let i=1;i<=lastStop;i++){const room=$('.room',chapters[i]);if(room&&Math.abs(i-t)<1.1)room.style.scale=String(1.01+.13*Math.abs(i-t))}
  $('#title').style.opacity=clamp(1-t*2);
  $('#panorama').style.transform='scale('+(1+.16*Math.min(t,1))+')';
 }
 scrolled=false;
}
intro.onscroll=()=>{if(moving&&Math.abs(intro.scrollTop-chapters[at].offsetTop)>24)stay();if(!scrolled){scrolled=true;requestAnimationFrame(scrollScene)}};
addEventListener('resize',scrollScene);
intro.onwheel=e=>{if(Math.abs(e.deltaY)>3)musicStart()};
// Browsers allow music only after a tap, and a swipe is none. The first tap anywhere brings it, on the first screen too, and in the carol any key. Buttons for the music itself do their own work.
for(const kind of ['pointerup','touchend','click','keydown'])addEventListener(kind,e=>{
 if(game.hidden&&book.hidden&&!pop.open&&(kind!=='keydown'||carol.here())&&!e.target.closest?.('#settings,#settingsButton,.carols'))musicStart()
},{capture:true,passive:true});
addEventListener('keydown',e=>{
 if(eve||!game.hidden||pop.open||!book.hidden||e.target.matches('input,textarea,select,video'))return;
 if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)){
  e.preventDefault();travel(e.key==='End'?lastStop:e.key==='Home'?0:clamp(at+(['ArrowDown','PageDown'].includes(e.key)?1:-1),0,lastStop))
 }
});
for(let i=0;i<42;i++){
 const b=document.createElement('i'),y=rnd()*.78+.14,x=.5+(rnd()-.5)*y*.82;
 b.style.cssText='top:'+y*100+'%;left:'+x*100+'%;animation-delay:-'+rnd()*3+'s';$('.lights').append(b)
}
const ice=$('#ice'),feast=$('#feast');
// The Bakery's gift takes three things, in any order: the star iced, the slice eaten and a glass of wine drunk (feast.js). Each is kept.
const baked=new Set(collected.has(1)?['star','cake','wine']:storage.read('bakery',[])),stillToEnjoy=()=>['cake','wine'].filter(part=>!baked.has(part));
let frosting=baked.has('star')?1:0,icing=false;
function bake(part){
 if(part&&!baked.has(part)){baked.add(part);storage.write('bakery',[...baked])}
 const left=stillToEnjoy(),star=baked.has('star');
 feast.classList.toggle('due',star&&left.length>0);
 if(star&&!left.length){if(!pop.open)winGift(1);return}
 // One line on a phone: a second one would lie under the star.
 $('#bakery .story p').textContent=left.length?(star?'Now enjoy the ':'Hold the star, then have ')+(star||left.length>1?'':'the ')+left.join(star?' and ':' & ')+'.':'Delicious! Now hold the star.'
}
function glaze(){
 $('.glaze').style.clipPath='inset('+(100-frosting*100)+'% 0 0)';$('.meter div').style.width=frosting*100+'%';
 if(frosting<1||ice.disabled)return;
 // The key that held the star is let go before the table gets the keyboard, so that it does not open it.
 if(document.activeElement===ice&&stillToEnjoy().length)addEventListener('keyup',()=>feast.focus({preventScroll:true}),{once:true});
 icing=false;ice.disabled=true;$('.meter').hidden=true;
 if(!baked.has('star')&&stillToEnjoy().length){sound();burst(ice)}
 bake('star')
}
function frost(){
 if(icing||ice.disabled)return;musicStart();icing=true;
 let last=performance.now();function work(t){
  if(!icing)return;frosting=clamp(frosting+Math.max(0,t-last)/1220);last=t;glaze();
  if(icing)requestAnimationFrame(work)
 }
 requestAnimationFrame(work)
}
ice.onpointerdown=e=>{ice.setPointerCapture(e.pointerId);frost()};
ice.onlostpointercapture=()=>icing=false;
ice.oncontextmenu=e=>e.preventDefault();ice.onclick=()=>{if(!icing){frosting=clamp(frosting+.09);glaze()}};
ice.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();frost()}};
ice.onkeyup=ice.onblur=()=>icing=false;glaze();bake();
let order=1;
$$('[data-bell]').forEach(b=>{
 if(collected.has(2))b.classList.add('rang');
 b.onclick=()=>{
  musicStart();sound();if(!reduced)b.animate([{rotate:'0deg'},{rotate:'-19deg'},{rotate:'16deg'},{rotate:'0deg'}],{duration:550});
  if(collected.has(2))return;
  if(+b.dataset.bell!==order){order=1;$$('[data-bell]').forEach(el=>el.classList.remove('rang'));$('#tower p').textContent='Start again with the little bell on the right.';return}
  b.classList.add('rang');order++;$('#tower p').textContent=order===2?'Now the middle-sized bell.':'One more. Ring the biggest bell.';
  if(order===4)winGift(2)
 }
});
// The toy shop. The train earns the gift, and four more toys follow for whoever stays.
const workshop=[['train','the train',2],['snowman','the snowman',2],['deer','the reindeer',3],['tree','the Christmas tree',3],['santa','Santa',3]];
const board=$('#train'),toyNote=$('#toyNote'),nextToy=$('#nextToy');
let toyAt=0,pieces=[],toysFixed=collected.has(3)?clamp(storage.read('toys',1),1,workshop.length):0;
const toyDone=()=>pieces.every(n=>n%4===0);
function toyBar(){
 const done=toyDone(),last=toyAt===workshop.length-1,wayOut=!done&&toyAt>0&&!opened&&localGiftCount()===souvenirs.length;
 toyNote.textContent=done?last?'All five toys are fixed!':toyAt+1+' of 5 toys fixed':toysFixed?'Toy '+(toyAt+1)+' of 5: '+workshop[toyAt][1]:'';
 nextToy.hidden=!done&&!wayOut;nextToy.textContent=wayOut?'Go to the Post Office':last?'Play again':'Fix the next toy';
 nextToy.onclick=()=>wayOut?travel('post'):setToy(last?0:toyAt+1)
}
function setToy(n,done=false){
 stay();toyAt=n;const [art,name,tiles]=workshop[n],size=innerHeight<430?2:tiles,count=size*size; // a phone on its side keeps large tiles
 if(n)paint(art);
 pieces=done?Array(count).fill(0):n===0?[1,3,2,1]:Array.from({length:count},()=>1+Math.floor(Math.random()*3));
 board.style.setProperty('--n',size);board.setAttribute('aria-label','Tiles of '+name);
 board.replaceChildren(...pieces.map((_,i)=>{
  const x=i%size,y=Math.floor(i/size),b=document.createElement('button'),tile=document.createElement('i'),centre=v=>(v+.5)/size*100+'%';
  b.title=size===2?'Rotate '+['top left','top right','bottom left','bottom right'][i]+' tile':'Rotate tile, row '+(y+1)+', column '+(x+1);b.setAttribute('aria-label',b.title);
  tile.className=n?'toy '+art:'sprite train';tile.style.cssText='width:'+size*100+'%;left:'+(-100*x)+'%;top:'+(-100*y)+'%;transform-origin:'+centre(x)+' '+centre(y);b.append(tile);
  const turn=()=>{tile.style.rotate=pieces[i]*90+'deg';b.setAttribute('aria-pressed',String(pieces[i]%4===0))};turn();
  b.onclick=()=>{if(toyDone())return;musicStart();pieces[i]++;turn();toyDone()?fixToy():sound()};
  return b
 }));toyBar()
}
function fixToy(){
 const first=toyAt>=toysFixed;toysFixed=Math.max(toysFixed,toyAt+1);storage.write('toys',toysFixed);
 if(collected.has(3)){sound(1.2);burst(board)}else winGift(3);
 toyBar();
 if(toyAt<workshop.length-1){paint(workshop[toyAt+1][0]);moveOn(2400,()=>setToy(toyAt+1))}else if(first)moveOn()
}
setToy(Math.max(0,toysFixed-1),toysFixed>0);
let opening=false;
$('#dispatch').onclick=bag;
$('#unlock').onclick=()=>cardWaiting()?$('#chest').click():makeCard();
$('#early').onclick=()=>makeCard();
// Santa asks for the name before every card, starting from the last one given.
$('#chest').onclick=()=>{if(!opening&&(allFound()||cardWaiting()))askName(gold&&!santaWaiting())};
function askName(last){
 dialog('<h2>Who is this for?</h2><p>Give Santa a name for the card.</p><form id="tag"><label>Your name<input id="tagName" autocomplete="given-name" required maxlength="30"></label><button class="button">Open my card</button></form>');
 const field=$('#tagName');field.value=storage.read('signer','');if(!field.value)field.focus();
 $('#tag').onsubmit=e=>{e.preventDefault();const name=field.value.trim();if(!name){field.value='';field.reportValidity();return}storage.write('signer',name);closePop();openGift(name,last)}
}
async function openGift(name,last){
 const from=at,chest=$('#chest');opening=true;
 if(from===lastStop){
  chest.classList.add('opened');sound();burst(chest);
  await new Promise(r=>setTimeout(r,reduced?0:650));chest.classList.remove('opened')
 }
 opening=false;if(at!==from||pop.open)return;
 const data={last,to:name,from:'Santa',theme:last?3:0,message:last?'Thank you for bringing a friend to our village. I kept the gold card just for you. Merry Christmas to you both!':'I saw your tree shining over the rooftops. You found every gift in the village, so this one is for you. Merry Christmas!'};
 unwrap(data,'gift')
}
let lastSync=0,pending;
async function office(job,detail){
 if(!window.postOffice)throw new Error('Can’t reach the post office. Check your connection and try again.');
 try{return await postOffice[job](detail)}catch(err){if(err.closed){friends=false;progressText()}throw err}
}
async function api(join=''){
 return showGifts(await office('visit',join))
}
function showGifts(data){
 invitation=data;lastSync=Date.now();storage.write('hasCode',true);
 if(data.invited){if(!collected.has(6)&&goldOpened){collected.add(6);progressText()}else winGift(6)}
 progressText();
 return data
}
// Until this visitor has a code there is no reply to look for, so Firebase is left alone.
function sync(force){
 if(!friends||!storage.read('hasCode',false))return Promise.resolve(null);
 if(!force&&Date.now()-lastSync<2500)return Promise.resolve(invitation);
 if(!pending)pending=api().catch(()=>null).finally(()=>pending=null);
 return pending
}
// Every card carries its sender's code. The friend who opens it gives the sender the last card, with nothing to type or to join. A lost connection is tried again.
async function thankSender(code){
 for(const wait of code?[0,3000,12000]:[]){
  await rest(wait);
  try{return showGifts(await office('thank',code))}catch{}
 }
}
// A friend's card, under a scratch cover.
function openWish(note,code=''){
 const text=(value,most)=>typeof value==='string'?value.slice(0,most):'';
 // A card brings its reader to the village it was made in.
 if((note.theme===YEAR)!==eve)newYear.visit(note.theme===YEAR);
 return unwrap({to:text(note.to,30),from:text(note.name,30),message:text(note.wish,156),theme:colour(note.theme),song:note.song,photo:pictureNo(note.photo)},'receive',code)
}
// From the card into the village: past the carol, if there is one that has not been heard yet.
function explore(){
 backTo=null;closePop();if(eve)return newYear.go('beach');
 guest=carolAhead();
 if(guest)return travel('carol');
 musicStart();travel(0)
}
document.addEventListener('pointerdown',e=>{if(at>0&&!musicStarted&&!e.target.closest('#settings,#settingsButton'))musicStart()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync(true)});
// Every check is a billed database read, so keep this slow. Returning to the tab checks at once.
setInterval(()=>{if(!document.hidden&&!collected.has(6)&&(at===lastStop||!book.hidden))sync(true)},15000);
scrollScene();progressText();
function showGold(){ready.then(()=>{const cover=$('canvas.goldCard');if(cover)goldCover(cover.getContext('2d'))})}
// A short link opens straight onto the gold card. The first links named their sender instead: there the job is 'wish'.
async function openCard(id,song,tree,job='card',photo=''){
 if(tree)dialog('<h2 class="goldCard">A Christmas tree for you</h2><p role="status">It is arriving…</p>');
 else if(eve){dialog(letterPage(),'mail');letterSky($('.lights',modal));$('#letter').remove();$('#instant').remove();$('.revealNote').textContent='Your letter is arriving…'}
 else dialog('<div class="reveal"><canvas class="goldCard" width="540" height="675" role="img" aria-label="A gold scratch card"></canvas></div><p class="revealNote" role="status">Your card is arriving…</p>','card');showGold();
 const cover=$('.goldCard')||$('.post27');let card,problem;
 try{card=await office(job,id);await ready}catch(err){problem=err}
 if(!cover.isConnected)return;
 if(card?.theme===TREE&&validTree(unpack(card.wish)))return treePrint(unpack(card.wish),true);
 if(card)return openWish({...card,song:songsOf(card.theme)[song],photo},job==='wish'?id:card.code);
 dialog('<h2>'+(problem?'Post office offline':'Your '+(tree?'tree':'card')+' is on its way')+'</h2><p>'+(problem?problem.message:'We couldn’t find it yet. Try again in a moment, or ask your friend to send the link again.')+'</p><button class="button" id="askAgain">Try again</button><br><button class="textBtn" id="lookAround">Explore the village</button>');
 $('#askAgain').onclick=()=>openCard(id,song,tree,job,photo);$('#lookAround').onclick=explore
}
// The eight letters name the card. A figure after them is the song that was chosen for it, see songsOf in cards.js. A second one is the picture of a New Year card, see letter.js.
// Apps such as Instagram may put words of their own before or after it.
const shortCard=/[?&]([A-HJ-NP-Z2-9]{8})(\d?)(\d?)=?(?:&|$)/i,shortLink=location.search.match(shortCard);
// The words of the app are then taken out of the address, or everything that is shared from there would carry them on.
{const words=location.search.slice(1).split('&'),own=words.filter(w=>!/^(utm_\w+|fbclid|igshid)=/.test(w));if(own.length<words.length)history.replaceState(history.state,'',location.pathname+(own.length?'?'+own.join('&'):'')+location.hash)}
if(shortLink)addEventListener('DOMContentLoaded',()=>openCard(shortLink[1].toUpperCase(),shortLink[2],/&tree\b/.test(location.search),'card',shortLink[3]));
const inbound=new URLSearchParams(location.search).get('join');
if(inbound&&/^[a-z0-9]{6}$/i.test(inbound))addEventListener('DOMContentLoaded',()=>{
 let note=null;
 if(/^#wish=[\w-]{1,2500}$/.test(location.hash))try{note=decode(location.hash.slice(6))}catch{}
 note?.wish&&typeof note.wish==='string'?openWish(note,inbound.toUpperCase()):openCard(inbound.toUpperCase(),'',false,'wish')
});
addEventListener('DOMContentLoaded',()=>{ready.then(()=>drawn=true);sync(true)});
