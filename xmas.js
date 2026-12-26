'use strict';
// 25 to 31 December only (xmas is set in index.html): a tag on the title, and small icons that drift by between screens and open on a wish with a Bible verse.
if(xmas)(()=>{
 $('#title').insertAdjacentHTML('beforeend','<p class="tag"><b>Merry Xmas</b></p>');
 // Verses from the World English Bible, which is in the public domain.
 const wishes=[
  ['Peace to your home','For a child is born to us. A son is given to us; and the government will be on his shoulders. His name will be called Wonderful Counselor, Mighty God, Everlasting Father, Prince\u00a0of\u00a0Peace.','Isaiah 9:6'],
  ['Joy to everyone you love','The angel said to them, “Don’t be afraid, for behold, I bring you good news of great joy which will be to all the people.”','Luke 2:10'],
  ['Good food, good company','…breaking bread at home, they took their food with gladness and singleness of heart.','Acts 2:46'],
  ['Laugh a lot today','A cheerful heart makes good medicine, but a crushed spirit dries up the bones.','Proverbs 17:22'],
  ['Love from near and far','He came and preached peace to you who were far off and to those who were near.','Ephesians 2:17'],
  ['Hug someone you missed','Beloved, let’s love one another, for love is of God; and everyone who loves has been born of God, and knows God.','1 John 4:7'],
  ['Warm wishes from Santa','Now thanks be to God for his unspeakable gift!','2 Corinthians 9:15'],
  ['Save me some plum cake','Be hospitable to one another without grumbling.','1 Peter 4:9'],
  ['May your day be merry','Rejoice in the Lord always! Again I will say, “Rejoice!”','Philippians 4:4'],
  ['Light a candle tonight','The light shines in the darkness, and the darkness hasn’t overcome it.','John 1:5'],
  ['A little kindness goes far','And be kind to one another, tender hearted, forgiving each other, just as God also in Christ forgave you.','Ephesians 4:32'],
  ['Sing the loud ones','“Glory to God in the highest, on earth peace, good will toward men.”','Luke 2:14'],
  ['Call an old friend','A friend loves at all times; and a brother is born for adversity.','Proverbs 17:17'],
  ['Merry Christmas to you','For there is born to you today, in David’s city, a Savior, who is Christ the Lord.','Luke 2:11'],
  ['Stay for one more song','Let the word of Christ dwell in you richly; in all wisdom teaching and admonishing one another with psalms, hymns, and spiritual songs, singing with grace in your heart to the Lord.','Colossians 3:16'],
  ['Joy to the world','For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life.','John 3:16']
 ];
 // Six gifts to choose from (assets/gifts.svg). The tag with a cross tells them from the seven gifts of the hunt.
 const parcel=n=>'<i class="parcel" style="--n:'+n%6+'"></i>',sky=document.createElement('div');
 sky.id='wishes';$('main').append(sky);
 const LIFE=14500,RISEN=.08,LEAVES=.92,resting=t=>t>=RISEN&&t<=LEAVES;let turn=0,from=at;
 // Words and buttons of the screen, which a resting card has to leave in view.
 const busy=()=>[...$$('.story,button,p',chapters[at]).filter(e=>!e.closest('#tree,.story *')&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible'),advance].map(e=>e.getBoundingClientRect());
 const meets=(a,b,gap)=>a.left<b.right+gap&&a.right>b.left-gap&&a.top<b.bottom+gap&&a.bottom>b.top-gap;
 // The free place nearest to where a card would like to rest: on a phone half way up, where a thumb reaches it, and lower only if that is full. Without one it stays away.
 function berth(x,w,h,wanted,taken,gap){
  for(const floor of innerHeight>innerWidth?[innerHeight*.68,innerHeight-11]:[innerHeight-11])for(let off=0;off<innerHeight;off+=5)for(const y of [wanted-off,wanted+off])
   if(y>innerHeight*.17&&y<floor-h&&!taken.some(b=>meets({left:x,right:x+w,top:y,bottom:y+h},b,gap)))return y
 }
 function leave(card){
  if(card.classList.contains('gone'))return;
  if(opened?.card===card)fold();
  const now=getComputedStyle(card);card.classList.add('gone');card.tabIndex=-1;
  card.animate(reduced?[{opacity:now.opacity},{opacity:0}]:[{transform:now.transform},{transform:card.away}],{duration:reduced?200:700,easing:'cubic-bezier(.6,0,.8,.4)',fill:'both'}).finished.then(()=>remove(card))
 }
 function remove(card){if(card===document.activeElement)advance.focus({preventScroll:true});card.remove()}
 function flow(){
  if(eve||document.hidden||pop.open||!book.hidden||!game.hidden||at===stops.carol)return;
  const wide=innerWidth>=900,H=innerHeight,lanes=(wide?[[.04,.36],[.96,.48],[.04,.66]]:[[.09,.45],[.91,.56]]).slice(0,reduced||![stops.bakery,stops.post].includes(at)?1:3),mirror=Math.floor(turn/lanes.length)%2,taken=busy();
  lanes.forEach(([lane,rest],i)=>{
   const n=turn%wishes.length,card=document.createElement('button');card.type='button';card.className='wishCard';card.dataset.wish=n;
   card.innerHTML=parcel(n)+'<span>'+wishes[n][0]+'</span>';sky.append(card);
   const w=card.offsetWidth,h=card.offsetHeight,x=clamp((mirror?1-lane:lane)*innerWidth-w/2,14,innerWidth-w-14),sway=Math.min(14,innerWidth*.03),y=berth(x-sway,w+sway*2,h,Math.min(H*rest-h/2,H-h-12),taken,wide?17:8);
   if(y===undefined)return card.remove();
   turn++;taken.push({left:x,right:x+w,top:y,bottom:y+h});
   // Up from below, a slow drift while it can be read and opened, then away over the top.
   const side=i%2?-1:1,drift=wide?7:2,lean=wide?4:1.5,to=(dx,y,turned)=>'translate('+clamp(x+dx*sway*side,8,innerWidth-w-8)+'px,'+y+'px) rotate('+turned*side+'deg)';
   card.away=to(1,-h-30,10);
   card.move=card.animate(reduced?[{opacity:0,transform:to(0,y,0)},{opacity:1,offset:.06},{opacity:1,offset:.95},{opacity:0,transform:to(0,y,0)}]:[
    {transform:to(-1,H+20,-13),easing:'cubic-bezier(.2,.7,.4,1)'},
    {transform:to(1,y+drift,lean),offset:RISEN,easing:'linear'},
    {transform:to(-.6,y-drift,-lean*.75),offset:LEAVES,easing:'cubic-bezier(.6,0,.8,.4)'},
    {transform:card.away}
   ],{duration:LIFE,delay:i*280,fill:'both'});
   card.move.finished.then(()=>{if(!card.classList.contains('gone'))remove(card)});
   card.onfocus=()=>unfold(card);card.onblur=()=>fold(card)
  });
  // A button that appears under a resting card sends it off.
  const watch=setInterval(()=>{
   if(!sky.firstChild)return clearInterval(watch);
   const all=busy();
   for(const card of $$('.wishCard:not(.gone)',sky)){if(opened?.card===card)continue;const t=card.move.effect.getComputedTiming().progress;if(resting(t)&&all.some(b=>meets(card.getBoundingClientRect(),b,-4)))leave(card)}
  },300)
 }
 // An open card: the wish on its cover, the verse unfolding below, as near to where the card was as the screen allows.
 let opened,pressed,down,tapped=-1e4;
 function unfold(card){
  if(opened?.card===card||card.classList.contains('gone'))return;
  fold();card.move.pause();
  const [wish,verse,where]=wishes[card.dataset.wish],r=card.getBoundingClientRect(),leaf=document.createElement('article');
  leaf.className='leaf';leaf.id='verse';leaf.innerHTML='<div class="cover">'+parcel(card.dataset.wish)+'<h2>'+wish+'</h2></div><blockquote><p>'+verse+'</p><cite>'+where+'</cite></blockquote>';sky.append(leaf);sky.classList.add('reading');
  const w=leaf.offsetWidth,h=leaf.offsetHeight,x=clamp(r.left+r.width/2-w/2,12,innerWidth-w-12),y=clamp(r.top,12,innerHeight-h-12);
  leaf.style.left=x+'px';leaf.style.top=y+'px';card.classList.add('open');card.setAttribute('aria-describedby','verse');
  if(!reduced)leaf.animate([{transform:'translate('+(r.left+r.width/2-x-w/2)+'px,'+(r.top-y)+'px) scale('+Math.min(1,r.width/w)+')'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'});
  opened={card,leaf}
 }
 function fold(only){
  if(!opened||only&&only!==opened.card)return;
  const {card,leaf}=opened;opened=null;sky.classList.remove('reading');leaf.classList.add('shut');leaf.removeAttribute('id');card.removeAttribute('aria-describedby');
  card.classList.remove('open');if(!card.classList.contains('gone'))card.move.play();
  leaf.animate([{opacity:1},{opacity:0,transform:reduced?'none':'scale(.94)'}],{duration:reduced?1:160,fill:'both'}).finished.then(()=>leaf.remove())
 }
 // The cards let every touch and scroll through to the village, so the pointer is followed here. A control under a resting card always wins.
 const inside=(e,box)=>{const r=box.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom},
  covers=e=>!!opened&&!pop.open&&inside(e,opened.leaf),
  under=e=>pop.open||e.target.closest('button,a,input,textarea,select,label,header')?undefined:$$('.wishCard:not(.gone)',sky).find(c=>resting(c.move.effect.getComputedTiming().progress)&&inside(e,c));
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||covers(e))return;
  const card=under(e);if(card)unfold(card);else if(opened?.card!==document.activeElement)fold()
 },{passive:true});
 document.addEventListener('pointerdown',e=>{pressed=covers(e)?opened.leaf:under(e);down=pressed&&{x:e.clientX,y:e.clientY,at:performance.now()};if(covers(e))e.stopPropagation()},true);
 // An iPhone sends no click from a bare place on the page, so a tap is told here from the finger itself: down and up in one place. Scrolling cancels it.
 document.addEventListener('pointercancel',()=>pressed=undefined,true);
 document.addEventListener('pointerup',e=>{
  if(e.pointerType==='mouse')return;
  const was=pressed;pressed=undefined;
  if(was&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<14&&performance.now()-down.at<900){
   tapped=performance.now();if(was===opened?.leaf)fold();else if(was===under(e))unfold(was);return
  }
  // A tap anywhere else, or Escape, folds it too.
  if(opened&&!covers(e))fold()
 },true);
 // The click that other phones send after such a tap, and a mouse on an open card, press nothing below.
 document.addEventListener('click',e=>{if(e.detail&&(performance.now()-tapped<700||e.pointerType==='mouse'&&covers(e))){tapped=-1e4;e.stopPropagation();e.preventDefault()}},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){fold();e.stopPropagation()}},true);
 // New cards come once the screen is at rest and the last ones are gone: a long jump passes other screens on the way.
 let coming=0;
 const clear=()=>$$('.wishCard',sky).forEach(leave);
 function soon(){clearTimeout(coming);coming=setTimeout(()=>Math.abs(intro.scrollTop-chapters[at].offsetTop)<3&&!sky.firstChild?flow():soon(),50)}
 document.addEventListener('arrived',()=>{const first=from<0;from=at;clear();if(!first)soon()});
 addEventListener('resize',clear)
})()
