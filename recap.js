// The recap of 2026: the visitor's own pictures and videos, a word for the year and one of the village's songs, made into an upright film on the phone.
// Nothing is uploaded and nothing is stored; the film is handed over to be posted.
import {picture,load,cover,fits,mayShare,hand,openDesk} from './keep.js';
const W=1080,H=1920,FPS=30,MOST=8,A='assets/newyear/';
// Seconds to a beat and beats to a film. Every cut falls on a beat.
const SONGS=[['sky','A Sky Full of Stars',.48,44],['recap','2026 Recap',.5,40],['kochin','Vasco da Gama Kochin',.4,48],['fairy','Little Fairy',.57692,36],['city','Midnight City',.57198,32],['flower','Flower Aesthetic',.69364,22],['show','Village lights',.48,44]].map(([id,name,beat,beats])=>({id,name,beat,beats}));
const VILLAGE=[['07','Fort Kochi beach'],['11','The rain tree'],['02','Up on the giant wheel'],['05','Wishes in the sky'],['12','Goodbye, Pappanji']];
const desk=$('#recapDesk'),screen=$('#recapView'),name=$('#recapName'),word=$('#recapWord'),song=$('#recapSong'),rows=$('#recapPics'),play=$('#recapPlay'),make=$('#recapMake'),note=$('#recapNote'),bar=$('#recapBar');
// Each has its picture and a note; a video also the player it stays in, and the second it begins at.
const mine=[];let turn=0,playing=null,making=null;
song.append(...SONGS.map(s=>new Option(s.name,s.id)));
const chosen=()=>SONGS.find(s=>s.id===song.value),possessive=n=>n?n+(/s$/i.test(n)?'’':'’s'):'My';

// ---- The parts of a picture that do not change are drawn once.
const sheet=(w,h,draw)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);draw(c.getContext('2d'));return c};
const soft=pic=>{
 // Made small in steps and large again, which leaves only its colours.
 const small=sheet(18,32,g=>{const mid=sheet(72,128,m=>{m.imageSmoothingQuality='high';cover(m,pic,0,0,72,128)});g.imageSmoothingQuality='high';g.drawImage(mid,0,0,18,32)});
 return sheet(270,480,g=>{g.imageSmoothingQuality='high';g.drawImage(small,-12,-20,294,520);g.fillStyle='rgba(7,11,46,.5)';g.fillRect(0,0,270,480)})
};
const scenery=()=>scenery.all??=Promise.all([load(A+'recap/night.webp'),load(A+'recap/end.webp'),load(A+'lantern-sky.webp'),load(A+'logo.webp'),...['400 90px Waterfall','640 90px Fraunces','600 40px Urbanist','400 50px Yomogi'].map(f=>document.fonts.load(f).catch(()=>{}))]).catch(e=>{scenery.all=null;throw e});
const village=()=>village.all??=Promise.all(VILLAGE.map(async([n,text])=>({pic:await load(A+'year/'+n+'.webp'),note:text}))).catch(e=>{village.all=null;throw e});
function print(shot){
 const w=shot.pic.naturalWidth||shot.pic.width,h=shot.pic.naturalHeight||shot.pic.height,r=clamp(w/h,.72,1.34),iw=r<1?820:900,ih=iw/r,foot=shot.note?128:44;
 return {...shot,iw,ih,foot,w:iw+72,h:ih+36+foot,back:soft(shot.pic),paper:sheet(iw+72+120,ih+36+foot+120,g=>{
  g.shadowColor='rgba(2,4,24,.6)';g.shadowBlur=46;g.shadowOffsetY=22;g.fillStyle='#fffaf0';g.fillRect(60,60,iw+72,ih+36+foot);g.shadowColor='transparent';
  if(shot.note){const font=s=>'400 '+s+'px Yomogi,Urbanist,"Noto Sans Malayalam",sans-serif';g.fillStyle='#1a2058';g.textAlign='center';g.textBaseline='middle';g.font=font(fits(g,shot.note,font,54,iw-30));g.fillText(shot.note,60+(iw+72)/2,60+36+ih+foot/2+4)}
 })}
}
// Everything a film needs, ready before its first picture.
async function film(){
 const s=chosen(),[night,end,lantern,logo]=await scenery(),shots=(mine.length?mine.length<4?[...mine,...mine]:mine:await village()).map((m,i)=>{const p=m.print?.note===m.note?m.print:m.print=print(m);return {...p,again:mine.length&&mine.length<4&&i>=mine.length?mine.length:0}});
 const first=2*Math.round((word.value.trim()?4.4:3)/s.beat/2),last=2*Math.round(5/s.beat/2),middle=s.beats-first-last,cuts=shots.map((_,i)=>first+Math.round(i*middle/shots.length));
 return {s,night,end,lantern,logo,shots,cuts,first,last:s.beats-last,seconds:s.beats*s.beat,name:name.value.trim(),word:word.value.trim()}
}

// ---- The videos in it. They play without their sound, under the song, for as long as their paper is on top.
const lasting=v=>Number.isFinite(v.duration)?v.duration:4,clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const once=(thing,kind,most)=>new Promise((yes,no)=>{const t=setTimeout(no,most);thing.addEventListener(kind,()=>{clearTimeout(t);yes()},{once:true});thing.addEventListener('error',()=>{clearTimeout(t);no()},{once:true})});
const seek=(v,to)=>{if(Math.abs(v.currentTime-to)<.012&&!v.seeking&&v.readyState>1)return;const there=once(v,'seeked',1500).catch(()=>{});v.currentTime=to;return there};
const frameOf=v=>{const k=Math.min(1,1400/Math.max(v.videoWidth,v.videoHeight));return sheet(v.videoWidth*k,v.videoHeight*k,g=>g.drawImage(v,0,0,g.canvas.width,g.canvas.height))};
async function clip(file){
 const v=document.createElement('video');v.muted=v.playsInline=v.loop=v.disablePictureInPicture=true;v.preload='auto';v.tabIndex=-1;v.setAttribute('aria-hidden',true);v.src=URL.createObjectURL(file);
 try{await once(v,'loadedmetadata',9000);if(!v.videoWidth)throw 0;await seek(v,.02);return {clip:v,from:0,pic:frameOf(v),note:''}}catch(e){URL.revokeObjectURL(v.src);throw e}
}
// The video that is on at second `t`, and where in itself it is. One that comes a second time goes on where it stopped; one that is over begins again.
function showing(f,t){
 const b=t/f.s.beat;if(b<f.first||b>=f.last)return null;let n=0;while(n+1<f.cuts.length&&b>=f.cuts[n+1])n++;const p=f.shots[n];if(!p.clip)return null;
 const before=p.again?f.cuts[n-p.again+1]-f.cuts[n-p.again]:0;return {n,clip:p.clip,at:(p.from+(b-f.cuts[n]+before)*f.s.beat)%Math.max(.2,lasting(p.clip)-.05)}
}
const exact=(f,t)=>{const on=showing(f,t);if(on){on.clip.pause();return seek(on.clip,on.at)}};
function along(f,t){const on=showing(f,t);if(f.on===on?.n)return;f.on=on?.n;for(const {clip} of f.shots)if(clip&&clip!==on?.clip)clip.pause();if(on){on.clip.currentTime=on.at;on.clip.play().catch(()=>{})}}
const quiet=()=>{for(const m of mine)m.clip?.pause()};

// ---- One picture of the film, at second `t`. The same for the preview and for the film itself.
const out=u=>1-(1-clamp(u))**3,back=u=>{u=clamp(u)-1;return 1+2.2*u**3+1.2*u*u},some=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const serif=s=>'640 '+s+'px Fraunces,Georgia,serif',script=s=>'400 '+s+'px Waterfall,cursive',plain=s=>'600 '+s+'px Urbanist,"Noto Sans Malayalam",sans-serif';
function words(g,text,y,font,size,colour,wide=900,shade=26){g.font=font(fits(g,text,font,size,wide));g.fillStyle=colour;g.textAlign='center';g.textBaseline='alphabetic';g.shadowColor='rgba(3,6,34,.75)';g.shadowBlur=shade;g.fillText(text,W/2,y);g.shadowBlur=0}
function lanterns(g,f,t,many,level=1){for(let i=0;i<many;i++){const z=.35+some(i)*.65,x=(i*.7548777+.08)%1*W+Math.sin(t*.6+i)*22,y=H*1.05-(((i*.5698403+.1)%1*H*1.15+t*(60+90*z))%(H*1.15)),s=150*z;g.globalAlpha=level*(.35+.6*z);g.drawImage(f.lantern,x-s/2,y-s*.66,s,s*1.33)}g.globalAlpha=1}
function burst(g,x,y,age,r,colour,seed){
 if(age<0||age>2.2)return;const spread=1-Math.exp(-age*2.9),then=1-Math.exp(-Math.max(0,age-.13)*2.9),fall=a=>r*.13*a*a,fade=(1-age/2.2)**.9;g.lineCap='round';g.lineWidth=5*(1-age*.35);
 for(let i=0;i<72;i++){const a=i/72*6.283+some(seed+i)*.12,q=Math.sqrt(.12+.88*some(seed*3+i));g.strokeStyle='rgba('+(age<.12?'255,250,235':i%3?colour:'255,241,205')+','+fade*(age>1.1?.55+.45*Math.sin(age*34+i):1)+')';g.beginPath();g.moveTo(x+Math.cos(a)*r*q*then,y+Math.sin(a)*r*q*then+fall(Math.max(0,age-.13)));g.lineTo(x+Math.cos(a)*r*q*spread,y+Math.sin(a)*r*q*spread+fall(age));g.stroke()}
}
function paint(g,f,t){
 const {s}=f,b=t/s.beat,pulse=Math.exp(-(b%1)*5.5);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 if(b<f.first){
  // The opening: the beach at night, the name and the year, then the year in one word.
  const u=b/f.first,zoom=1.12-.1*u;cover(g,f.night,0,0,W,H,.5,.5,zoom);const l=g.createLinearGradient(0,0,0,H);l.addColorStop(0,'rgba(5,9,44,.55)');l.addColorStop(1,'rgba(5,9,44,.25)');g.fillStyle=l;g.fillRect(0,0,W,H);lanterns(g,f,t,16);
  const swap=f.word?f.first/2:99,a=b<swap?1:1-clamp((b-swap)*2.4),up=1-out(b/1.6);
  if(a>0){g.globalAlpha=a*clamp(b/.5+(t<.01?1:0));words(g,possessive(f.name),740-up*30,script,250,'#ffd27a',920);words(g,'2026',1080+up*50,serif,390*(1+.02*pulse),'#fff8e8',960)}
  if(b>=swap){const v=clamp((b-swap-.3)*2.2);g.globalAlpha=v;words(g,'My 2026 in one word',720,plain,58,'#fff3d4');g.globalAlpha=clamp((b-swap-.8)*3);g.save();g.translate(W/2,960);const k=1.35-.35*back((b-swap-.8)/1.1)+.015*pulse;g.scale(k,k);g.translate(-W/2,-960);words(g,f.word,1010,serif,260,'#ffd27a',900);g.restore()}
  g.globalAlpha=1
 }else if(b<f.last){
  // The pictures: each lands on its beat, on top of those before it.
  let n=0;while(n+1<f.cuts.length&&b>=f.cuts[n+1])n++;const since=b-f.cuts[n],shot=f.shots[n],before=f.shots[n-1];
  g.imageSmoothingQuality='high';if(before&&since<1){g.drawImage(before.back,0,0,W,H);g.globalAlpha=since}g.drawImage(shot.back,0,0,W,H);g.globalAlpha=1;lanterns(g,f,t,8,.55);
  for(let i=Math.max(0,n-3);i<=n;i++){
   const p=f.shots[i],age=b-f.cuts[i],land=back(age/1.15),turnTo=[-4.2,3.4,-2.4,4.6][i%4]*Math.PI/180,x=W/2+[-16,20,-8,14][i%4],y=H*.47+[10,-14,18,-6][i%4],k=i===n?1+.012*pulse:.985;
   g.save();g.translate(x+(1-land)*(i%2?260:-260),y+(1-land)*1500);g.rotate(turnTo+(1-land)*(i%2?.5:-.5));g.scale(k,k);g.drawImage(p.paper,-p.w/2-60,-p.h/2-60);
   const len=(f.cuts[i+1]??f.last)-f.cuts[i],q=clamp(age/Math.max(4,len)),zoom=p.again?1.34-.14*q:1.02+.12*q;cover(g,p.clip?.readyState>1?p.clip:p.pic,-p.iw/2,-p.h/2+36,p.iw,p.ih,p.again?.5+.16*(i%2?1:-1)*(1-q):.5,p.again?.4:.42,zoom);
   if(i<n){g.fillStyle='rgba(6,10,44,'+.34*clamp((b-f.cuts[i+1])*1.6)+')';g.fillRect(-p.w/2,-p.h/2,p.w,p.h)}g.restore()
  }
  if(since<.5){g.fillStyle='rgba(255,226,170,'+.2*(1-since*2)+')';g.fillRect(0,0,W,H)}
 }else{
  // The end: 2027 lit on the beach, and fireworks with the beat.
  const e=b-f.last,sec=e*s.beat;cover(g,f.end,0,0,W,H,.5,.5,1.05-.05*out(sec/5));g.globalCompositeOperation='lighter';
  const plan=[[0,.28,.2,300,'255,196,96'],[1,.74,.14,340,'132,190,255'],[2,.5,.27,280,'255,120,150'],[4,.2,.12,300,'132,190,255'],[5,.82,.25,290,'255,196,96'],[6,.5,.13,380,'255,236,200'],[8,.3,.24,300,'190,150,255'],[9,.72,.17,320,'255,196,96']];
  plan.forEach(([at,x,y,r,c],i)=>burst(g,x*W,y*H,(e-at)*s.beat,r,c,i+3));g.globalCompositeOperation='source-over';
  lanterns(g,f,t,7,.6);if(sec<.35){g.fillStyle='rgba(255,240,205,'+.55*(1-sec/.35)+')';g.fillRect(0,0,W,H)}
  g.globalAlpha=clamp(e/1.2);const up=(1-out(e/2))*40;words(g,'Happy New Year',690+up,script,210,'#ffd27a',940,34);if(f.name){g.globalAlpha=clamp((e-1.2)/1.2);words(g,'from '+f.name,800,plain,60,'#fff8e8',820,30)}
  g.globalAlpha=clamp((e-2)/1.5)*.95;g.drawImage(f.logo,W/2-62,H*.945,124,124*f.logo.naturalHeight/f.logo.naturalWidth);g.globalAlpha=1
 }
 const close=clamp((f.seconds-t)/.5);if(close<1){g.fillStyle='rgba(4,7,34,'+(1-close)+')';g.fillRect(0,0,W,H)}
}

// ---- The preview: a still of the opening until it is played.
async function poster(at=null){
 stop();const ask=++turn;try{const f=await film();const t=at??Math.min(f.first*.42,3)*f.s.beat;if(ask===turn)await exact(f,t);if(ask!==turn)return;const g=screen.getContext('2d');g.setTransform(screen.width/W,0,0,screen.height/H,0,0);paint(g,f,t);screen.dataset.ready=1}catch{if(ask===turn)notice('The film is still on its way. Check your connection.')}
}
let room;const sounds={},voice=()=>room??=new (window.AudioContext||window.webkitAudioContext)();
const bytes=id=>sounds[id]??=fetch(A+'recap/'+id+'.aac').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete sounds[id];throw e}),tune=async id=>voice().decodeAudioData((await bytes(id)).slice(0));
let waits=false;
function hold(on){if(on){if(!track.paused){waits=true;track.pause()}}else if(waits){waits=false;if(musicWanted&&track.paused)playMusic()}}
function stop(){if(!playing)return;const p=playing;playing=null;cancelAnimationFrame(p.frame);try{p.source?.stop()}catch{}quiet();play.setAttribute('aria-label','Play the preview');play.classList.remove('on');hold(false)}
play.onclick=async()=>{
 if(playing){stop();return poster()}
 const p=playing={};play.classList.add('on');play.setAttribute('aria-label','Stop the preview');voice().resume().catch(()=>{});hold(true);turn++;
 let f,sound=null;try{f=await film();sound=await tune(f.s.id).catch(()=>null)}catch{stop();return notice('The film is still on its way. Check your connection.')}
 if(playing!==p)return;const g=screen.getContext('2d'),began=voice().currentTime+.06;g.setTransform(screen.width/W,0,0,screen.height/H,0,0);
 if(sound){p.source=voice().createBufferSource();p.source.buffer=sound;p.source.connect(voice().destination);p.source.start(began)}
 const from=performance.now()+60,step=()=>{if(playing!==p)return;const t=sound&&voice().state==='running'?voice().currentTime-began:(performance.now()-from)/1000;if(t>=f.seconds){stop();return poster()}along(f,Math.max(0,t));paint(g,f,Math.max(0,t));p.frame=requestAnimationFrame(step)};step()
};
let typing=0;for(const f of [name,word])f.oninput=()=>{clearTimeout(typing);typing=setTimeout(()=>poster(f===word&&word.value.trim()?chosen().beat*Math.round(4.4/chosen().beat/2)*1.72:null),180)};
song.onchange=()=>{const was=!!playing;stop();if(was)play.click();else poster()};

// ---- The pictures and videos: added, given a note, moved to the front, taken out.
function list(){
 rows.replaceChildren(...mine.map((m,i)=>{
  const li=document.createElement('li'),kind=m.clip?'video ':'picture ',pic=m.clip||sheet(96,120,g=>cover(g,m.pic,0,0,96,120,.5,.4)),note=document.createElement('input'),up=document.createElement('button'),off=document.createElement('button');pic.setAttribute('aria-hidden',true);
  note.maxLength=32;note.placeholder='Add a note';note.value=m.note;note.setAttribute('aria-label','Note for '+kind+(i+1));note.oninput=()=>{m.note=note.value.trim();clearTimeout(typing);typing=setTimeout(()=>at(i),250)};
  up.type=off.type='button';up.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg>';up.setAttribute('aria-label','Move '+kind+(i+1)+' up');up.disabled=!i;up.onclick=()=>{[mine[i-1],mine[i]]=[mine[i],mine[i-1]];list();rows.children[i-1].querySelectorAll('button')[i-1?0:1].focus();poster()};
  off.textContent='×';off.setAttribute('aria-label','Take out '+kind+(i+1));off.onclick=()=>{mine.splice(i,1);if(m.clip){m.clip.pause();URL.revokeObjectURL(m.clip.src);m.clip.removeAttribute('src')}list();poster();(rows.children[Math.min(i,mine.length-1)]?.querySelector('input')||$('#recapAdd')).focus()};li.append(pic,note,up,off);
  // Which part of a longer video: the second it begins at.
  if(m.clip&&lasting(m.clip)>=2){const part=document.createElement('label'),says=document.createElement('span'),bar=document.createElement('input'),tell=()=>{says.textContent='Begins at '+clock(m.from);bar.setAttribute('aria-valuetext',m.from+(m.from===1?' second':' seconds'))};bar.type='range';bar.min=0;bar.max=Math.floor(lasting(m.clip)-1);bar.step=1;bar.value=m.from;bar.setAttribute('aria-label','Where video '+(i+1)+' begins');tell();bar.oninput=()=>{m.from=+bar.value;m.print=null;tell();clearTimeout(typing);typing=setTimeout(async()=>{if(playing||making)return;await seek(m.clip,m.from+.02);m.pic=frameOf(m.clip);m.print=null;at(i)},160)};part.append(says,bar);li.append(part)}
  return li
 }));rows.hidden=!mine.length;$('#recapAddLabel span').textContent=mine.length?'Add more':'Add pictures or videos';$('#recapAddLabel').hidden=mine.length>=MOST;$('#recapCount').textContent=mine.length?mine.length+' of '+MOST+'. They appear in this order.':'Up to '+MOST+'. Without any, the village shows its own.'
}
const at=async i=>{try{const f=await film();poster((f.cuts[i]+1.6)*f.s.beat)}catch{poster()}};
$('#recapAdd').onchange=async e=>{const files=[...e.target.files],free=MOST-mine.length;e.target.value='';const says=$('#recapAddLabel span'),got=[];let lost=0;says.textContent='Opening…';
 for(const file of files.slice(0,free))try{got.push(/^video\//.test(file.type)||/\.(mp4|mov|m4v|webm)$/i.test(file.name)?await clip(file):{pic:await picture(file,1400),note:''})}catch{lost++}
 const from=mine.length;mine.push(...got);list();if(got.length)at(from);
 if(files.length>free)notice(MOST+' are the most. The first '+free+' are in.');else if(lost)notice((lost===1?'One of them':lost+' of them')+' could not be opened. Try a JPEG, a PNG or an MP4.')};

// ---- The film as a file. Where the browser can write one picture after another it does, quicker than the film lasts; elsewhere it films the preview.
const AVC=['avc1.640028','avc1.4d0028','avc1.42e028','avc1.42e01f'];
async function writer(){
 if(!window.VideoEncoder||!window.VideoFrame)return null;
 for(const [w,h] of [[W,H],[720,1280]])for(const codec of AVC){const c={codec,width:w,height:h,bitrate:w===W?8e6:4.5e6,framerate:FPS,avc:{format:'avc'}};try{if((await VideoEncoder.isConfigSupported(c)).supported)return c}catch{}}
 return null
}
async function write(f,c,job){
 const {Muxer,ArrayBufferTarget}=await import('./mp4.js'),target=new ArrayBufferTarget(),mux=new Muxer({target,video:{codec:'avc',width:c.width,height:c.height,frameRate:FPS},audio:{codec:'aac',numberOfChannels:2,sampleRate:44100},fastStart:'in-memory',firstTimestampBehavior:'offset'});
 let fault=null;const enc=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error:e=>{fault=e}});enc.configure(c);
 const canvas=sheet(c.width,c.height,g=>g.setTransform(c.width/W,0,0,c.height/H,0,0)),g=canvas.getContext('2d'),many=Math.round(f.seconds*FPS);
 try{
  for(let i=0;i<many;i++){
   if(job.stopped)return null;if(fault)throw fault;await exact(f,i/FPS);paint(g,f,i/FPS);const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(frame,{keyFrame:i%60===0});frame.close();
   if(i%5===0){job.tell(i/many);await rest(0)}while(enc.encodeQueueSize>5&&!fault&&!job.stopped)await rest(4)
  }
  await enc.flush();if(fault)throw fault
 }finally{if(enc.state!=='closed')enc.close();canvas.width=canvas.height=0}
 // The song is in the frames of its own already; each goes into the film as it is.
 const a=new Uint8Array(await bytes(f.s.id)),step=1024e6/44100;for(let p=0,n=0;p+7<a.length;n++){const size=(a[p+3]&3)<<11|a[p+4]<<3|a[p+5]>>5,skip=a[p+1]&1?7:9;if(a[p]!==255||size<=skip||n*step/1e6>f.seconds)break;mux.addAudioChunkRaw(a.slice(p+skip,p+size),'key',Math.round(n*step),Math.round(step),n?undefined:{decoderConfig:{codec:'mp4a.40.2',numberOfChannels:2,sampleRate:44100,description:new Uint8Array([18,16])}});p+=size}
 mux.finalize();return new File([target.buffer],'My-2026.mp4',{type:'video/mp4'})
}
async function record(f,job){
 const type=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported?.(t)),canvas=sheet(720,1280,g=>g.setTransform(720/W,0,0,1280/H,0,0));if(!type||!canvas.captureStream)return undefined;
 const g=canvas.getContext('2d'),sound=await tune(f.s.id),into=voice().createMediaStreamDestination(),source=voice().createBufferSource();await voice().resume();source.buffer=sound;source.connect(into);paint(g,f,0);
 const parts=[],rec=new MediaRecorder(new MediaStream([...canvas.captureStream(FPS).getVideoTracks(),...into.stream.getAudioTracks()]),{mimeType:type,videoBitsPerSecond:5e6}),done=new Promise((yes,no)=>{rec.onstop=yes;rec.onerror=()=>no(new Error('recorder'))});rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
 rec.start(500);const began=voice().currentTime;source.start(began);while(true){const t=voice().currentTime-began;if(job.stopped||t>=f.seconds)break;along(f,t);paint(g,f,t);job.tell(t/f.seconds);await new Promise(r=>document.hidden?setTimeout(r,60):requestAnimationFrame(r))}
 try{source.stop()}catch{}quiet();rec.stop();await done;if(job.stopped)return null;const kind=/mp4/.test(type)?'mp4':'webm';return new File(parts,'My-2026.'+kind,{type:'video/'+kind})
}
make.onclick=async()=>{
 if(making){making.stopped=true;return}
 if(/Instagram|FBAN|FBAV|FB_IAB/.test(navigator.userAgent))return dialog('<h2>Open this page in your browser</h2><p>Instagram and Facebook cannot save a video from here. Tap the three dots at the top, then “Open in browser”.</p><button class="button" id="copyPage">Copy the address</button>');
 stop();const words=make.textContent,job=making={stopped:false,tell:v=>{bar.value=v;note.textContent='Making your video: '+Math.round(v*100)+'%'}};make.textContent='Stop';bar.hidden=false;job.tell(0);hold(true);let file;
 try{const f=await film(),c=await writer();try{if(c)file=await write(f,c,job)}catch{file=undefined}if(file===undefined&&!job.stopped)file=await record(f,job)}catch{file=undefined}
 making=null;make.textContent=words;bar.hidden=true;note.textContent='';hold(false);if(job.stopped)return;
 if(!file)return note.textContent='Your browser could not make the video. Open this page in Safari or Chrome.';
 finished(file)
};
function finished(file){
 const url=URL.createObjectURL(file);dialog('<h2>Your 2026 is ready</h2><video id="recapFilm" controls playsinline loop></video><div class="actions">'+(mayShare(file)?'<button class="button" id="recapShare">Post it</button><button class="textBtn" id="recapSave">Save the video</button>':'<button class="button" id="recapSave">Save the video</button>')+'</div>'+(mayShare(file)?'<p class="small">Pick Instagram, WhatsApp or any app you like.</p>':'<p class="small">Then post it as a story or a reel.</p>'),'recapDone');
 const v=$('#recapFilm');v.src=url;hold(true);v.play().catch(()=>{});if($('#recapShare'))$('#recapShare').onclick=()=>hand(file,true);$('#recapSave').onclick=()=>hand(file,false);
 pop.addEventListener('close',()=>{URL.revokeObjectURL(url);hold(false)},{once:true})
}
document.addEventListener('deskleft',()=>{stop();if(making)making.stopped=true});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();poster()}});
export function open(from){if(!name.value)name.value=$('#from').value.trim();if(!song.dataset.set){song.value=yearSong!=='pages'&&SONGS.some(s=>s.id===yearSong)?yearSong:'sky';song.dataset.set=1}list();openDesk('recapDesk',from);poster()}
