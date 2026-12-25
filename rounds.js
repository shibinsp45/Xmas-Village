'use strict';
// Gift Match. Eight gold cards hide four pairs. A scratch, a tap or a key turns one over.
const pairNames={present:'present',train:'toy train',bell:'bell',cookie:'gingerbread star'};
const pairs=$('#pairs'),pairCount=$('#pairCount');
let twins=[],turned=[],settling=0;
const shuffle=list=>{for(let i=list.length;--i>0;){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list};
// One sheet of foil, drawn once and laid over every card.
const foilSheet=document.createElement('canvas');foilSheet.width=160;foilSheet.height=200;
{const g=foilSheet.getContext('2d'),sheen=g.createLinearGradient(0,0,160,200);
 ['#a9641d','#ffdc7c','#fff0b9','#d6a044','#ffe9a1','#be7124'].forEach((color,i)=>sheen.addColorStop(i/5,color));
 g.fillStyle=sheen;g.fillRect(0,0,160,200);
 for(let i=0;i<1700;i++){g.fillStyle=i%2?'#fff5':'#7a422524';g.fillRect(Math.random()*160,Math.random()*200,1.3,1.4)}
 g.strokeStyle='#fffb';g.lineWidth=2;g.strokeRect(8,8,144,184);
 g.translate(44,64);g.scale(3,3);g.fillStyle='#8d1a26';g.fill(new Path2D('m12 1 3.25 7.1L23 9l-5.7 5.3L19 22l-7-3.9L5 22l1.7-7.7L1 9l7.75-.9Z'))}
function cover(twin){
 const g=twin.g;twin.state='covered';twin.last=null;twin.length=0;
 g.globalCompositeOperation='source-over';g.drawImage(foilSheet,0,0);
 twin.b.className='twin';twin.b.setAttribute('aria-label','Gold card '+twin.n)
}
function coverTurned(){clearTimeout(settling);settling=0;turned.splice(0).forEach(cover)}
function countPairs(){
 const found=twins.filter(t=>t.state==='found').length/2;pairCount.innerHTML='<b>'+found+' / 4</b> pairs';
 $('#pairsAgain').hidden=found<4;return found
}
function turnOver(twin){
 if(twin.state!=='covered')return;
 if(turned.length===2)coverTurned();
 twin.state='open';twin.b.classList.add('open');twin.b.setAttribute('aria-label','Card '+twin.n+', '+pairNames[twin.kind]);
 turned.push(twin);sound(1.1);
 if(turned.length<2)return;
 if(turned[0].kind!==twin.kind){settling=setTimeout(coverTurned,1100);return}
 turned.splice(0).forEach(matched);
 if(countPairs()===4){winGift(7);if(!reduced)twins.forEach(t=>burst(t.b))}else burst(twin.b)
}
function matched(t){t.state='found';t.b.classList.add('open','found');t.b.setAttribute('aria-label','Card '+t.n+', '+pairNames[t.kind]+', matched')}
function rubTwin(twin,e){
 const r=twin.b.getBoundingClientRect(),x=(e.clientX-r.left)*160/r.width,y=(e.clientY-r.top)*200/r.height,from=twin.last||{x:x-.1,y},g=twin.g;
 g.globalCompositeOperation='destination-out';g.lineCap='round';g.lineWidth=52;g.beginPath();g.moveTo(from.x,from.y);g.lineTo(x,y);g.stroke();
 twin.length+=Math.hypot(x-from.x,y-from.y);twin.last={x,y}
}
function dealTwins(){
 clearTimeout(settling);turned=[];
 twins=shuffle(Object.keys(pairNames).flatMap(kind=>[kind,kind])).map((kind,i)=>{
  const b=document.createElement('button');b.innerHTML='<i class="sprite '+kind+'"></i><canvas width="160" height="200"></canvas>';
  const twin={kind,b,n:i+1,g:b.lastChild.getContext('2d')};
  b.onpointerdown=e=>{if(twin.state!=='covered')return;musicStart();if(turned.length===2)coverTurned();b.setPointerCapture(e.pointerId);rubTwin(twin,e)};
  // Two thirds of a page of scratching is enough; lifting the finger shows the rest.
  b.onpointermove=e=>{if(twin.last&&twin.state==='covered'){rubTwin(twin,e);if(twin.length>520)turnOver(twin)}};
  b.onpointerup=()=>{if(twin.last)turnOver(twin)};b.onpointercancel=()=>{if(twin.state==='covered')cover(twin)};
  b.onclick=e=>{if(e.detail===0){musicStart();turnOver(twin)}};
  cover(twin);return twin
 });
 pairs.replaceChildren(...twins.map(t=>t.b),pairCount);countPairs()
}
$('#pairsAgain').onclick=()=>{stay();dealTwins();twins[0].b.focus({preventScroll:true})};
dealTwins();
// A finished round is still finished on the next visit, like the bakery and the bells.
if(collected.has(7)){twins.forEach(matched);countPairs()}

// Hide and seek. Gift cards peek out from behind things in the square.
// Each place: x and y of the edge the card hides behind, in percent of the picture, the side it peeks from, and its lean.
const seek=$('#seek'),hideout=$('#hideout'),tally=$('#tally');
const places=[[24.1,74.9,'up',-9],[34.4,82,'right',8],[46,74.7,'up',7],[18.6,86.4,'up',-6],[85.4,86.6,'up',6],[82,71,'up',9],[66.4,84,'up',-8],[15.4,75.4,'up',8],[24.6,50.4,'up',-10],[67.4,38,'up',6],[59.8,78.4,'left',-7],[54.7,64.8,'up',-8],[31.2,83.8,'up',9],[37.4,58,'up',5],[76.3,64.5,'right',7],[43,75.3,'up',8],[56.2,75.6,'up',-6],[46.2,56.4,'up',7],[43.4,67,'up',-9],[64.6,78.2,'right',8],[36.9,82.2,'left',-8]];
// Far enough apart that no card covers another.
const apart=(p,others)=>{const r=hideout.getBoundingClientRect();return others.every(o=>Math.hypot((p[0]-o[0])*r.width,(p[1]-o[1])*r.height)>6600)};
function pickPlaces(count,taken=[]){
 const chosen=[];
 for(const p of shuffle(openPlaces()))if(chosen.length<count&&!taken.includes(p)&&apart(p,[...taken,...chosen]))chosen.push(p);
 return chosen
}
const starCard='<i class="miniCard"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.8 6.3.8-4.6 4.3 1.2 6.3-5.6-3.1-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/></svg></i>';
let hiding=[],lastFind=0;
// Only places that are on the screen and clear of the text, the sleigh and the buttons.
function openPlaces(){
 const home=seek.getBoundingClientRect(),scene=hideout.getBoundingClientRect(),W=innerWidth,H=home.height;
 const text=$('.story',seek),words=[...text.children].filter(e=>!e.hidden).map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()}).concat(tally.getBoundingClientRect()).filter(r=>r.width);
 const blocked=words.map(r=>({l:r.left-6,r:r.right+6,t:r.top-home.top-6,b:r.bottom-home.top+6}));
 const portrait=W/H<=.9;
 blocked.push({l:W*(portrait?.68:.76),r:W,t:H*(portrait?.29:.12),b:H*(portrait?.46:.42)},{l:W*.5-Math.min(120,W*.25),r:W*.5+Math.min(120,W*.25),t:H-74,b:H});
 return places.filter(([x,y,side])=>{
  const px=scene.left+x*scene.width/100,py=scene.top-home.top+y*scene.height/100,cx=px+(side==='left'?-24:side==='right'?24:0),cy=py-(side==='up'?24:0);
  return cx>30&&cx<W-30&&cy>70&&cy<H-30&&!blocked.some(b=>cx+24>b.l&&cx-24<b.r&&cy+24>b.t&&cy-24<b.b)
 })
}
function countHidden(){
 const found=hiding.filter(h=>h.found).length;
 tally.innerHTML=starCard.repeat(5);[...tally.children].forEach((c,i)=>c.classList.toggle('won',i<found));tally.setAttribute('aria-label',found+' of 5 found');
 $('#hideAgain').hidden=found<5;return found
}
function hide(place){
 const [x,y,side,lean]=place,b=document.createElement('button'),card={place,b,found:false};
 b.className='hide '+side;b.innerHTML=starCard;b.style.cssText='left:'+x+'%;top:'+y+'%;--lean:'+lean+'deg';b.setAttribute('aria-label','Something golden is peeking out');
 card.find=()=>{card.found=true;b.className='hide '+side+' found';b.setAttribute('aria-label','Gift card found')};
 b.onclick=()=>{
  if(card.found)return;
  card.find();lastFind=Date.now();musicStart();sound(1+hiding.filter(h=>h.found).length*.09);burst(b);
  if(countHidden()===5)winGift(8)
 };
 return card
}
function hideCards(){
 // A crowded draw on a small screen can leave no room for the fifth card, so draw again.
 let chosen=[];for(let n=0;n<30&&chosen.length<5;n++)chosen=pickPlaces(5);
 hiding=chosen.map(hide);hideout.replaceChildren(...hiding.map(h=>h.b));countHidden()
}
// Turning a phone changes what is on the screen, so cards that slipped out of view hide somewhere else.
function keepInView(){
 const open=openPlaces(),lost=hiding.filter(h=>!h.found&&!open.includes(h.place));if(!lost.length)return;
 const taken=hiding.filter(h=>!lost.includes(h)).map(h=>h.place);let chosen=[];for(let n=0;n<30&&chosen.length<lost.length;n++)chosen=pickPlaces(lost.length,taken);
 lost.forEach((h,i)=>{if(!chosen[i])return;const next=hide(chosen[i]);hiding[hiding.indexOf(h)]=next;h.b.replaceWith(next.b)})
}
$('#hideAgain').onclick=()=>{stay();hideCards();lastFind=Date.now()};
document.fonts.ready.then(()=>{hideCards();if(collected.has(8)){hiding.forEach(h=>h.find());countHidden()}});addEventListener('resize',()=>{clearTimeout(keepInView.wait);keepInView.wait=setTimeout(keepInView,220)});
document.addEventListener('earned',()=>{if(at===stops.seek){lastFind=Date.now();keepInView()}});
// Stuck for a while? One of the cards catches the light.
setInterval(()=>{
 if(at!==stops.seek||pop.open||!book.hidden||!game.hidden||Date.now()-lastFind<11000)return;
 const left=hiding.filter(h=>!h.found);if(!left.length)return;
 const card=left[Math.floor(Math.random()*left.length)].b;card.classList.add('glint');setTimeout(()=>card.classList.remove('glint'),2200)
},5000);
