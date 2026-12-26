// The gift for lighting all four figures: a calendar for 2027 with a name on it, thirteen pages to print. It is drawn and put together on the phone; nothing is sent or stored.
import {pictures,blobOf,load,cover,fits,mayShare,hand,openDesk} from './keep.js';
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'],WEEK=['SUN','MON','TUE','WED','THU','FRI','SAT'],
 // Days that are certain already. Those that wait for the moon are left to the family.
 DAYS={'1-1':'New Year’s Day','1-26':'Republic Day','3-26':'Good Friday','3-28':'Easter','4-15':'Vishu','5-1':'May Day','8-15':'Independence Day','9-12':'Thiruvonam','10-2':'Gandhi Jayanti','10-29':'Diwali','12-25':'Christmas'},
 // What lies over the picture: nothing, the paper of a drawing, or the blue of the night.
 LOOKS={photo:{},sketch:{paper:[250,245,232],ink:[42,47,82]},midnight:{shade:'rgb(8,17,80)',ink:[255,246,224]}};
const desk=$('#calendarDesk'),shown=$('#leaf'),label=$('#leafName'),name=$('#calName'),wish=$('#calWish'),list=$('#calDays'),make=$('#calMake'),note=$('#calNote'),undo=$('#calUndo');
const own=new Map(),days=[];let look='photo',font='hand',at=0,turn=0,busy=false;
const possessive=()=>{const n=name.value.trim();return (n||'Soul')+(/s$/i.test(n)?'’':'’s')+' Calendar'};

// ---- The pictures: those of the village, or the visitor's own; both can become a pencil sketch.
const village={},sketches=new WeakMap();
const picOf=async n=>{const pic=own.get(n)||await (village[n]??=load('assets/newyear/calendar/'+String(n).padStart(2,'0')+'.webp').catch(e=>{delete village[n];throw e}));return look==='sketch'?pencil(pic):pic};
function soft(v,w,h,r){
 // Three passes of a box are as good as a round blur.
 const t=new Float32Array(v.length);
 for(let pass=0;pass<3;pass++){
  for(let y=0;y<h;y++){let s=0;const o=y*w;for(let x=-r;x<=r;x++)s+=v[o+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[o+x]=s/(2*r+1);s+=v[o+Math.min(w-1,x+r+1)]-v[o+Math.max(0,x-r)]}}
  for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){v[y*w+x]=s/(2*r+1);s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}
 }
 return v
}
function pencil(pic){
 if(sketches.has(pic))return sketches.get(pic);
 const W=pic.naturalWidth||pic.width,H=pic.naturalHeight||pic.height,s=Math.min(1,1000/Math.max(W,H)),w=Math.round(W*s),h=Math.round(H*s),c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(pic,0,0,w,h);const d=g.getImageData(0,0,w,h),p=d.data,a=new Float32Array(w*h);let lo=1,hi=0;
 for(let i=0;i<a.length;i++){const v=(p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11)/255;a[i]=v;if(v<lo)lo=v;if(v>hi)hi=v}
 for(let i=0;i<a.length;i++)a[i]=.14+.86*Math.max(0,(a[i]-lo)/Math.max(.05,hi-lo))**.7;
 // Lines come out where a point is darker than what surrounds it; the dark parts are hatched like with the side of a pencil.
 const wide=soft(a.slice(),w,h,Math.max(2,Math.round(w/85))),tone=soft(a.slice(),w,h,Math.max(1,Math.round(w/260))),k=w/92*6.283;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,line=Math.min(1,a[i]/Math.max(wide[i],.02))**2.4,bright=Math.min(1,Math.max(0,(a[i]-wide[i])*3.2-.06)),shade=Math.max(0,.66-tone[i]),stroke=.5+.5*Math.sin((x+y)/w*k*9.2),grain=(Math.sin(x*12.9898+y*78.233)*43758.5453)%1*.07;
  const v=Math.min(1,Math.max(0,line-bright*.8-shade*.5*stroke+grain));p[i*4]=34+216*v;p[i*4+1]=38+207*v;p[i*4+2]=78+154*v
 }
 g.putImageData(d,0,0);sketches.set(pic,c);return c
}

// ---- One page, 210 by 297 millimetres, `u` is one. The picture fills it. Where words stand it is made calm and, where it has to be, paler or darker,
// until the one ink that is taken from the picture itself reads well on it. So any picture will do, the visitor's own as well.
const TW=30,TH=42,plain=(weight,u)=>s=>weight+' '+s*u+'px Urbanist,"Noto Sans Malayalam",sans-serif';
// The five fonts of the maker, for the names alone: the numbers always keep the one that is easy to read. `size` is the largest height in millimetres, `at` where the letters stand.
const FONTS={hand:{face:'"Mr De Haviland"',size:66,at:81,quote:.1},brush:{face:'"Caveat Brush"',size:50,at:84},elegant:{face:'"Bodoni Moda Italic"',size:46,at:84},modern:{face:'Urbanist',weight:340,size:30,at:80,air:.2},deco:{face:'Limelight',size:40,at:83}};
const letters=(f,u)=>s=>(f.weight||400)+' '+s*u+'px '+f.face+',"Noto Sans Malayalam",sans-serif';
const light=(r,g,b)=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;return .2126*f(r)+.7152*f(g)+.0722*f(b)},contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05),rgb=c=>c.map(Math.round).join();
function tint(r,g,b,s,l){
 // The colour of the picture at another lightness.
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo||1,h=(hi===r?(g-b)/d+6:hi===g?(b-r)/d+2:(r-g)/d+4)%6,q=(hi-lo)/Math.max(1,255-Math.abs(hi+lo-255)),c=(1-Math.abs(2*l-1))*Math.min(s,.12+q),x=c*(1-Math.abs(h%2-1)),m=l-c/2;
 return [[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(h)].map(v=>(v+m)*255)
}
const small=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},TINY=small(TW,TH),STEP=[small(TW*2,TH*2),small(TW*4,TH*4),small(TW*8,TH*8)];
function calm(g,canvas,style,zones){
 const W=canvas.width,H=canvas.height,t=TINY.getContext('2d',{willReadFrequently:true});
 // Halved again and again, then doubled: a soft picture without the help of filters, which not every phone has.
 let from=canvas,fine;for(const q of [8,4,2]){const c=small(TW*q,TH*q);c.getContext('2d').drawImage(from,0,0,c.width,c.height);from=c;if(q===4)fine=c.getContext('2d').getImageData(0,0,TW*4,TH*4).data}
 t.drawImage(from,0,0,TW,TH);const d=t.getImageData(0,0,TW,TH).data,sum=[0,0,0],dark=[0,0,0,1e-6];
 const parts=zones.map(z=>{const out=[];for(let y=Math.floor(z[1]*TH);y<z[3]*TH;y++)for(let x=Math.floor(z[0]*TW);x<z[2]*TW;x++){const i=(y*TW+x)*4;out.push([d[i],d[i+1],d[i+2]])}return out}),cells=parts.flat(),n=cells.length;
 for(const c of cells)c.forEach((v,i)=>sum[i]+=v);for(let i=0;i<d.length;i+=4){const w=(1-light(d[i],d[i+1],d[i+2]))**6*(Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]));for(let j=0;j<3;j++)dark[j]+=d[i+j]*w;dark[3]+=w}
 const mean=sum.map(v=>v/n),deep=dark.slice(0,3).map(v=>v/dark[3]),pale=light(...mean)>.2,ink=style.ink||(pale?tint(...deep,.62,.115):tint(...mean,.6,.95)),veil=style.paper||(pale?tint(...mean,.3,.86):tint(...mean,.5,.07)),L=light(...ink);
 // As little veil as the worst spot needs, for the name and for the days each their own.
 const need=parts.map((part,k)=>{let much=.06;const least=zones[k][4]?pale?5.2:5.6:pale?4.2:4.6;while(much<.94&&part.some(c=>contrast(L,light(...c.map((v,i)=>v+(veil[i]-v)*much)))<least))much+=.04;return much});
 // How restless the picture is behind the name: a clear sky stays as sharp as it is, a crowd is made soft.
 const restless=([x0,y0,x1,y1])=>{let sum=0,n=0;for(let y=Math.ceil(y0*TH*4);y<y1*TH*4;y++)for(let x=Math.ceil(x0*TW*4);x<x1*TW*4;x++){const i=(y*TW*4+x)*4,j=((y>>2)*TW+(x>>2))*4;sum+=((fine[i]-d[j])*.3+(fine[i+1]-d[j+1])*.59+(fine[i+2]-d[j+2])*.11)**2;n++}return Math.min(1,Math.max(0,Math.sqrt(sum/n)/255*16-.35))};
 let up=TINY;for(const c of STEP){const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(up,0,0,c.width,c.height);up=c}
 const soft=small(Math.round(W/2),Math.round(H/2)),q=soft.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(up,0,0,soft.width,soft.height);q.globalCompositeOperation='destination-in';
 // The picture grows soft under the days from edge to edge, and only right behind the name; the veil has no edge anywhere.
 const h=soft.height,w=soft.width,mask=small(w,h),m=mask.getContext('2d');
 for(const [x0,y0,x1,y1,edge] of zones){
  if(edge){const l=m.createLinearGradient(0,(y0-edge)*h,0,y0*h);l.addColorStop(0,'#0000');l.addColorStop(.5,'#0006');l.addColorStop(1,'#000e');m.fillStyle=l;m.fillRect(0,(y0-edge)*h,w,h)}
  else{m.save();m.globalAlpha=restless([x0,y0,x1,y1]);m.translate((x0+x1)/2*w,(y0+y1)/2*h);m.scale(1,(y1-y0)*h/((x1-x0)*w));const r=(x1-x0)*w*.86,l=m.createRadialGradient(0,0,0,0,0,r);l.addColorStop(0,'#000d');l.addColorStop(.5,'#000b');l.addColorStop(1,'#0000');m.fillStyle=l;m.fillRect(-r,-r,r*2,r*2);m.restore()}
 }
 q.drawImage(mask,0,0);g.drawImage(soft,0,0,W,H);
 zones.forEach(([x0,y0,x1,y1,edge],k)=>{
  // On a pale picture it is a breath of mist behind the name, so that the trees at the sides keep their colour.
  const mist=pale&&!edge,r=(x1-x0)*W*.92;g.save();if(mist){g.translate((x0+x1)/2*W,(y0+y1)/2*H);g.scale(1,(y1-y0)*H/((x1-x0)*W))}
  const l=mist?g.createRadialGradient(0,0,0,0,0,r):g.createLinearGradient(0,0,0,H),stop=(at,a)=>l.addColorStop(Math.min(1,Math.max(0,at)),'rgba('+rgb(veil)+','+(a*need[k]).toFixed(3)+')');if(mist){stop(0,1);stop(.5,.95);stop(.78,.4);stop(1,0)}else if(edge){stop(y0-edge,0);stop(y0-edge*.45,.5);stop(y0,1);stop(1,1)}else{stop(0,.5);stop(y0,1);stop(y1-.02,1);stop(y1+.07,.45);stop(y1+.16,0)}g.fillStyle=l;mist?g.fillRect(-r,-r,r*2,r*2):g.fillRect(0,0,W,H);g.restore()});
 return {ink:'rgb('+rgb(ink)+')',paper:'rgb('+rgb(veil)+')'}
}
async function draw(canvas,n,still=()=>true){
 const pic=await picOf(n);if(!still())return false;
 const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height,u=W/210,style=LOOKS[look],own_=own.has(n);
 g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingQuality='high';cover(g,pic,0,0,W,H,.5,own_?.42:.5);
 if(style.shade){g.globalCompositeOperation='color';g.fillStyle=style.shade;g.globalAlpha=.6;g.fillRect(0,0,W,H);g.globalCompositeOperation='multiply';g.fillStyle=style.shade;g.globalAlpha=.5;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=.38;g.fillRect(0,0,W,H);g.globalAlpha=1}
 const {ink,paper}=calm(g,canvas,style,n?[[.2,.15,.8,.44,0],[.08,.645,.92,1,.12]]:[[.14,.15,.86,.46,0]]);g.fillStyle=g.strokeStyle=ink;g.textBaseline='alphabetic';
 const text=(t,x,y,font,align='center')=>{g.font=font;g.textAlign=align;g.fillText(t,x*u,y*u)};
 // Letters with air between them, the same in every browser.
 const airy=(t,x,y,font,gap,most=190)=>{g.font=font;g.textAlign='left';const parts=/^[ -~•’“”]*$/.test(t)?[...t]:[t],wide=parts.map(c=>g.measureText(c).width),all=wide.reduce((a,b)=>a+b,0)+gap*u*(parts.length-1),k=Math.min(1,most*u/all);let at=x*u-all*k/2;g.save();g.translate(at,y*u);g.scale(k,k);at=0;parts.forEach((c,i)=>{g.fillText(c,at,0);at+=wide[i]+gap*u});g.restore();return all*k/u};
 const F=FONTS[font],name_=n?MONTHS[n-1]:possessive(),big=letters(F,u),size=fits(g,name_,big,F.size,(n?132:158)*u);
 if(F.air)airy(name_.toUpperCase(),105,F.at,big(F.size),F.size*F.air,n?150:166);else{
 g.font=big(size);g.textAlign='left';g.save();
 // The apostrophe of this handwriting stands too far away from its neighbours.
 const [who,...more]=name_.split('’'),em=size*u,whole=g.measureText(name_),tight=more.length&&F.quote?F.quote*em:0,left=whole.actualBoundingBoxLeft||0,right=(whole.actualBoundingBoxRight||whole.width)-tight*1.3;g.translate(W/2-(right-left)/2,F.at*u);g.fillText(who,0,0);
 if(more.length){const x=g.measureText(who).width-tight;g.fillText('’',x,0);g.fillText(more.join('’'),x+g.measureText('’').width-tight*.3,0)}g.restore()}
 // The year between two thin lines, and a heart.
 const wide=airy('2027',105,118,plain(500,u)(9.2),2.9);g.lineWidth=.38*u;for(const side of [-1,1]){g.beginPath();g.moveTo((105+side*(wide/2+5))*u,114.8*u);g.lineTo((105+side*(wide/2+21))*u,114.8*u);g.stroke()}
 g.save();g.translate(105*u,124.6*u);g.scale(u*.21,u*.21);g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-13,-1,-9,-11,-4,-11);g.bezierCurveTo(-1.6,-11,0,-9,0,-7);g.bezierCurveTo(0,-9,1.6,-11,4,-11);g.bezierCurveTo(9,-11,13,-1,0,8);g.fill();g.restore();
 const line=wish.value.trim();if(!n&&line)airy(line,105,135.5,plain(560,u)(5.2),.25,166);
 if(!n)return true;
 const first=new Date(2027,n-1,1).getDay(),count=[31,28,31,30,31,30,31,31,30,31,30,31][n-1],rows=Math.ceil((first+count)/7),row=rows>5?13.4:14.6,mine=days.filter(e=>+e.date.slice(5,7)===n),named=[],at=i=>28.5+25.5*i;
 WEEK.forEach((d,i)=>airy(d,at(i),201,plain(640,u)(4.7),.5));
 for(let d=1;d<=count;d++){
  const i=first+d-1,x=at(i%7),y=214+Math.floor(i/7)*row,his=mine.filter(e=>+e.date.slice(8)===d).map(e=>e.text),special=DAYS[n+'-'+d];g.fillStyle=ink;
  if(his.length){g.beginPath();g.arc(x*u,(y-2.35)*u,5.7*u,0,7);g.fill()}else if(special){g.beginPath();g.arc(x*u,(y+2.9)*u,.72*u,0,7);g.fill()}
  if(his.length)g.fillStyle=paper;text(String(d),x,y,plain(600,u)(6.9));if(his.length||special)named.push(d+' '+[...his,special].filter(Boolean).join(', '))
 }
 g.fillStyle=ink;if(named.length){const font=plain(580,u),words=named.join('     ');text(words,105,290.5,font(fits(g,words,font,3.7,176*u)))}
 return true
}

// ---- The preview.
const title=n=>n?MONTHS[n-1]:'Cover';
async function show(){
 const ask=++turn;label.textContent=title(at);shown.setAttribute('aria-label','Preview: '+(at?MONTHS[at-1]+' 2027':'the cover'));$('#calSwap span').textContent=own.has(at)?'Use another picture':'Use my own picture here';undo.hidden=!own.size;
 try{await fontReady();await draw(shown,at,()=>ask===turn)}catch{if(ask===turn)notice('This picture is still on its way. Check your connection.')}
}
const fontReady=()=>Promise.all([(FONTS[font].weight||400)+' 40px '+FONTS[font].face,'600 20px Urbanist'].map(f=>document.fonts.load(f).catch(()=>{})));
function step(by){at=(at+by+13)%13;show()}
$('#leafBack').onclick=()=>step(-1);$('#leafOn').onclick=()=>step(1);
{let x=null;shown.addEventListener('pointerdown',e=>{x=e.clientX});shown.addEventListener('pointerup',e=>{if(x!==null&&Math.abs(e.clientX-x)>36)step(e.clientX<x?1:-1);x=null})}
let typing=0;for(const f of [name,wish])f.oninput=()=>{clearTimeout(typing);typing=setTimeout(()=>{if(f===wish)at=0;show()},160)};
for(const r of $$('[name=calLook]',desk))r.onchange=()=>{look=r.value;show()};
for(const r of $$('[name=calFont]',desk))r.onchange=()=>{font=r.value;show()};

// ---- Pictures of one's own: many at once go on the cover and then month by month; or one for the page that is open.
$('#calMany').onchange=async e=>{const got=await pictures([...e.target.files].slice(0,13),1700),many=e.target.files.length;e.target.value='';if(!got.length)return;got.forEach((p,i)=>own.set(i,p));at=0;show();notice(many>13?'The first 13 pictures are in.':got.length===1?'Your picture is on the cover.':'Your pictures are in, from the cover on.')};
$('#calOne').onchange=async e=>{const page=at,[got]=await pictures([...e.target.files].slice(0,1),1700);e.target.value='';if(got){own.set(page,got);show()}};
undo.onclick=()=>{own.clear();show();$('#calManyLabel').focus?.()};

// ---- Days to remember.
function drawDays(){
 list.replaceChildren(...days.map(d=>{const li=document.createElement('li'),b=document.createElement('button'),t=document.createElement('span');t.textContent=new Date(d.date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' · '+d.text;b.type='button';b.textContent='×';b.setAttribute('aria-label','Remove '+d.text);b.onclick=()=>{days.splice(days.indexOf(d),1);drawDays();show()};li.append(t,b);return li}));list.hidden=!days.length
}
$('#calDayForm').onsubmit=e=>{
 e.preventDefault();const date=$('#calDate'),what=$('#calWhat'),text=what.value.trim();
 if(!/^2027-\d\d-\d\d$/.test(date.value)){date.focus();return notice('Pick a day in 2027.')}if(!text){what.focus();return notice('Write what the day is.')}
 if(days.length>=30)return notice('That is as many as fit.');
 days.push({date:date.value,text});days.sort((a,b)=>a.date<b.date?-1:1);at=+date.value.slice(5,7);what.value='';drawDays();show();notice('It is on the '+title(at)+' page.')
};

// ---- The file: each page is one picture inside a PDF.
async function pdf(progress,go){
 const canvas=document.createElement('canvas');canvas.width=1654;canvas.height=2339;const parts=[],where=[];let size=0;
 const put=x=>{const b=typeof x==='string'?new TextEncoder().encode(x):x;parts.push(b);size+=b.length},object=(n,...body)=>{where[n]=size;put(n+' 0 obj\n');body.forEach(put);put('\nendobj\n')};
 const words=possessive()+' 2027',hex='<FEFF'+[...Array(words.length).keys()].map(i=>words.charCodeAt(i).toString(16).padStart(4,'0')).join('').toUpperCase()+'>';
 put('%PDF-1.4\n%');put(new Uint8Array([226,227,207,211,10]));object(1,'<</Type/Catalog/Pages 2 0 R>>');object(2,'<</Type/Pages/Count 13/Kids['+Array.from({length:13},(_,i)=>4+i*3+' 0 R').join(' ')+']>>');object(3,'<</Title'+hex+'>>');
 for(let n=0;n<13;n++){
  progress(n);if(!go())return null;await draw(canvas,n);const jpeg=new Uint8Array(await (await blobOf(canvas,'image/jpeg',.84)).arrayBuffer()),paint='q 595.28 0 0 841.89 0 0 cm /P Do Q',o=4+n*3;
  object(o,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</P '+(o+1)+' 0 R>>>>/Contents '+(o+2)+' 0 R>>');
  object(o+1,'<</Type/XObject/Subtype/Image/Width 1654/Height 2339/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpeg.length+'>>\nstream\n',jpeg,'\nendstream');object(o+2,'<</Length '+paint.length+'>>\nstream\n'+paint+'\nendstream');await rest(0)
 }
 canvas.width=canvas.height=0;const start=size;put('xref\n0 '+where.length+'\n0000000000 65535 f \n'+where.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size '+where.length+'/Root 1 0 R/Info 3 0 R>>\nstartxref\n'+start+'\n%%EOF\n');
 return new File(parts,'My-2027-calendar.pdf',{type:'application/pdf'})
}
make.onclick=async()=>{
 if(busy){busy=false;return}
 busy=true;const words=make.textContent;make.textContent='Stop';let file=null;
 try{file=await pdf(n=>{note.textContent='Page '+(n+1)+' of 13'},()=>busy)}catch{note.textContent='A picture did not arrive. Check your connection and try again.'}
 const stopped=!busy;busy=false;make.textContent=words;if(!file){if(stopped)note.textContent='';return}
 note.textContent='';dialog('<h2>Your calendar is ready</h2><p>Thirteen pages in A4, to print or to keep on your phone.</p><div class="actions"><button class="button" id="calSave">Save the PDF</button>'+(mayShare(file)?'<button class="textBtn" id="calShare">Share it</button>':'')+'</div>','keepDone');
 const apple=/iP(hone|ad|od)/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;$('#calSave').onclick=()=>hand(file,apple);if($('#calShare'))$('#calShare').onclick=()=>hand(file,true)
};
document.addEventListener('deskleft',()=>{busy=false});
export function open(from){if(!name.value)name.value=$('#from').value.trim();openDesk('calendarDesk',from);show()}
