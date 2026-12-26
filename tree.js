'use strict';
const grove=$('#branches'),tray=$('#garlands');
const ornamentNames=['Gold star','Ruby bauble','Red bow','Candy cane','Snowflake','Golden bell'];
const ornamentWidths=[.27,.164,.21,.18,.17,.173];
let atlasImage,winterScene,firTree;
christmasView.then(()=>$('img',grove).src=art('fir-tree'));
const treeReady=christmasView.then(()=>Promise.all([bring('ornaments').then(i=>atlasImage=i),bring('night').then(i=>winterScene=i),bring('fir-tree').then(i=>firTree=i),ready]));
const validTree=items=>Array.isArray(items)&&items.length<=36&&items.every(o=>Array.isArray(o)&&o.length===3&&Number.isInteger(o[0])&&o[0]>=0&&o[0]<6&&o.slice(1).every(n=>Number.isInteger(n)&&n>=0&&n<=1000));
const savedTree=storage.read('tree',[]);
let hung=validTree(savedTree)?savedTree:[],drag=null;
const historyTree=[];
const slots=[[500,69],[393,494],[615,650],[523,346],[295,744],[681,823],[583,470],[476,620],[325,594],[504,793],[650,552],[216,809],[472,205],[755,731],[403,851],[559,257]];
function branchPosition(x,y){
 y=clamp(Math.round(y),58,857);
 const spread=Math.max(10,y*.48-25);
 return [Math.round(clamp(x,500-spread,500+spread)),y]
}
function freeSpace(kind,skip=-1){
 const vacant=([x,y])=>hung.every((o,i)=>i===skip||Math.hypot(o[1]-x,1.31*(o[2]-y))>125);
 const list=kind===0?slots:slots.slice(1);
 const open=list.find(vacant);
 if(open)return open;
 for(let y=836;y>150;y-=64)for(let x=120;x<=860;x+=65){
  let pos=branchPosition(x,y);
  if(vacant(pos))return pos
 }
 return branchPosition(200+Math.random()*600,450+Math.random()*380)
}
function renderTree(){
 $$('.hung',grove).forEach(el=>el.remove());
 hung.forEach(([kind,x,y],index)=>{
  const b=ornament(kind,index);b.style.left=x/10+'%';b.style.top=y/10+'%';b.style.width=ornamentWidths[kind]*100+'%';grove.append(b)
 });
 $('#shareTree').disabled=!hung.length;$('#undoTree').disabled=!hung.length&&!historyTree.length;
 $('#treeDone').disabled=!collected.has(5)&&hung.length<5;
 if(hung.length>=5&&!collected.has(5)){winGift(5)}
 if(!collected.has(5))$('#treeNote').textContent='Drag or tap decorations onto your tree. '+hung.length+'\u00a0/\u00a05';
}
function changeTree(items){
 if(items.length>36){notice('Your tree is full. Tap a decoration to remove it.');return}
 historyTree.push(hung);if(historyTree.length>60)historyTree.shift();
 hung=items;storage.write('tree',items);if(moving)moveOn(5000);renderTree();musicStart();sound()
}
function place(kind,index,position){
 if(!position&&index>=0){changeTree(hung.filter((_,i)=>i!==index));return}
 const items=hung.slice(),item=[kind,...(position||freeSpace(kind))];
 if(index<0)items.push(item);else items[index]=item;
 changeTree(items)
}
function ornament(kind,index=-1){
 const b=document.createElement('button');
 b.className='ornament'+(index>=0?' hung':'');b.dataset.part=kind;
 b.style.backgroundPosition=(kind%3)*50+'% '+(kind>2?100:0)+'%';
 b.title=ornamentNames[kind]+(index<0?' · Drag or tap to add':' · Drag to move, tap to remove');
 b.setAttribute('aria-label',b.title);b.oncontextmenu=e=>e.preventDefault();
 b.onpointerdown=e=>{
  if(drag||e.button!==0)return;if(moving)moveOn(5000);
  b.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,el:b,ghost:null};
 };
 b.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.ghost&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>5){
   const ghost=document.createElement('i');ghost.className='ornament held';ghost.style.backgroundPosition=b.style.backgroundPosition;
   ghost.style.width=Math.max(48,grove.clientWidth*ornamentWidths[kind])+'px';document.body.append(ghost);
   b.classList.add('picked');drag.ghost=ghost;grove.classList.add('catching')
  }
  if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}
 };
 const finish=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const {ghost}=drag;drag=null;
  ghost?.remove();b.classList.remove('picked');grove.classList.remove('catching');
  if(e.type!=='pointerup')return;
  if(!ghost)return place(kind,index);
  const rect=grove.getBoundingClientRect(),x=1000*(e.clientX-rect.x)/rect.width,y=1000*(e.clientY-rect.y)/rect.height;
  if(x<0||y< -60||x>1000||y>1000){if(index>=0)place(kind,index);return}
  const pos=branchPosition(x,y);
  if(index<0&&hung.some(o=>Math.hypot(o[1]-pos[0],o[2]-pos[1])<65))place(kind,index,freeSpace(kind));
  else place(kind,index,pos)
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=finish;
 b.onclick=e=>{if(e.detail===0)place(kind,index)};
 b.onkeydown=e=>{
  if(index<0||!e.key.startsWith('Arrow'))return;
  e.stopPropagation();e.preventDefault();
  const [k,x,y]=hung[index];
  place(k,index,branchPosition(x+(({ArrowLeft:-25,ArrowRight:25})[e.key]||0),y+(({ArrowDown:25,ArrowUp:-25})[e.key]||0)));
  $$('.hung',grove)[index]?.focus({preventScroll:true})
 };
 return b
}
ornamentNames.forEach((_,kind)=>tray.append(ornament(kind)));
$('#undoTree').onclick=()=>{
 hung=historyTree.pop()||hung.slice(0,-1);storage.write('tree',hung);renderTree()
};
$('#treeDone').onclick=()=>travel(at+1);
function paintTree(canvas,items){
 const ctx=canvas.getContext('2d'),width=1080,height=1350,crop=winterScene.height*.8;
 ctx.drawImage(winterScene,(winterScene.width-crop)*.68,0,crop,winterScene.height,0,0,width,height);
 const shade=ctx.createLinearGradient(0,0,0,height);
 shade.addColorStop(0,xmas?'#350309c2':'#071634c2');shade.addColorStop(.5,xmas?'#35030948':'#07163448');shade.addColorStop(1,xmas?'#2e0308cb':'#06122dcb');
 ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);
 ctx.fillStyle='#fff0b6';ctx.textAlign='center';ctx.font='148px Waterfall';ctx.fillText('Merry Christmas',540,165,950);
 ctx.font='700 31px Urbanist';ctx.fillStyle='#fff5d7';ctx.fillText('@buildwithsoulx',540,1301);
 const w=747,h=982,l=(1080-w)/2,t=257;
 ctx.save();ctx.shadowBlur=28;ctx.shadowColor=xmas?'#300308':'#07152f';ctx.shadowOffsetY=8;ctx.drawImage(firTree,l,t,w,h);ctx.restore();
 const cell=atlasImage.width/3;
 for(const [kind,x,y] of items){
  const size=w*ornamentWidths[kind];
  ctx.drawImage(atlasImage,kind%3*cell,Math.floor(kind/3)*cell,cell,cell,l+x/1000*w-size/2,t+y/1000*h-size/2,size,size)
 }
}
// Four letters hold one decoration: its kind and its place on a 1001 by 1001 grid.
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const pack=items=>items.map(([kind,x,y])=>{const n=(kind*1001+x)*1001+y;return [18,12,6,0].map(bit=>letters[n>>bit&63]).join('')}).join('');
const unpack=text=>(text.match(/.{4}/g)||[]).map(four=>{const n=[...four].reduce((sum,c)=>sum*64+letters.indexOf(c),0);return [Math.floor(n/1002001),Math.floor(n/1001)%1001,n%1001]});
function treeDetails(items){
 const u=new URL(location.pathname,location.origin),packed=pack(items);u.hash='t='+packed;
 return {card:packed&&{name:'Tree',to:'',wish:packed,theme:TREE},image:()=>{const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;paintTree(canvas,items);return canvas},title:'My Christmas tree',text:'Here’s my Christmas tree. Come decorate yours!',url:u.href}
}
async function treePrint(items,received){
 toChristmas?.();await treeReady;
 dialog('<canvas id="treePrint" width="1080" height="1350" aria-label="Decorated Christmas tree"></canvas><div class="actions"><button class="button" id="sendTree"></button><button id="saveTree" class="textBtn">Save image</button></div><div class="socials"></div>','treePrint');
 const canvas=$('#treePrint');paintTree(canvas,items);
 $('#saveTree').onclick=()=>downloadCanvas(canvas,'My-Christmas-Tree.png');
 if(!received&&items.length)keepCard(treeDetails(items).card);
 const action=$('#sendTree');action.textContent=received?'Decorate yours':navigator.share?'Share my tree':'Copy tree link';
 let file=null;
 if(navigator.canShare&&typeof File!=='undefined')canvas.toBlob(blob=>{if(blob)file=new File([blob],'Christmas-tree.png',{type:'image/png'})});
 action.onclick=async()=>{
  if(received)return travel('evergreen');
  if(file&&navigator.share&&navigator.canShare({files:[file]})){
   try{await navigator.share({files:[file],title:'My Christmas tree'});return}catch(err){if(err.name==='AbortError')return}
  }
  share(treeDetails(items),'Share')
 };
 shareButtons($('.socials',modal),()=>treeDetails(items))
}
$('#shareTree').onclick=()=>treePrint(hung.slice(),false);
function treeLink(){
 // Links sent before 24 December 2026 say #tree= and hold plain JSON.
 const m=location.hash.match(/^#(t|tree)=([\w-]{1,2600})$/);if(!m)return;
 try{const items=m[1]==='t'?unpack(m[2]):decode(m[2]);if(!validTree(items))throw Error();treePrint(items,true)}catch{notice('This tree link is incomplete.')}
}
renderTree();treeLink();addEventListener('hashchange',treeLink);
