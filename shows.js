'use strict';
// The two places of the fireworks page (fireworks.js). Each knows its pictures, its buildings and where they stand on the page, what their lamps show and its own choreography.
// `T` is the theatre: sizes, colours and the state of the show. One unit of the models is ten metres. `b` counts the beats, T.DROP is the first burst.
newYear.shows=(()=>{
 const {sprite,dots}=newYear.kit,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
 // A soft band of light across the lamps.
 const band=(l,T,colour,alpha,y,tall,W)=>{const g=l.createLinearGradient(0,y-tall,0,y+tall);g.addColorStop(0,'rgba('+T.tone(colour)+',0)');g.addColorStop(.5,'rgba('+T.tone(colour)+','+alpha+')');g.addColorStop(1,'rgba('+T.tone(colour)+',0)');l.fillStyle=g;l.fillRect(0,y-tall,W,tall*2)};
 const text=(l,words,x,y,tall,wide)=>{l.save();l.translate(x,y);l.scale(wide,tall);l.font='900 100px Urbanist, sans-serif';l.textAlign='center';l.textBaseline='middle';l.fillText(words,0,4);l.restore()};
 const fill=(l,colour)=>{l.fillStyle=colour;l.fillRect(0,0,l.canvas.width,l.canvas.height)};
 // The lamps in every part of a show: the countdown, its last three figures on the beat, a rush upwards, three times sixteen beats, and the year.
 function parts(T,b,l,{count,rush,gold,colours,storm,year}){
  l.globalCompositeOperation='source-over';l.clearRect(0,0,l.canvas.width,l.canvas.height);const {state,DROP,END}=T;
  if(state==='done')year(1);else if(state==='counting'||state==='show'&&b<6)count(T.n,T.q);else if(state!=='show')return false;
  else if(b<DROP)rush((b-6)/2);
  else if(b<END){const t=b-DROP,hit=(1-t%1)**2;(t<16?gold:t<32?colours:storm)(t,hit)}
  else{year(1);const q=(b-END)/3;if(q<1)fill(l,'rgba(255,250,235,'+(1-q)**2+')')}
  return true
 }
 const pairsOf=({GOLD,WHITE,RED,BLUE,PINK,GREEN,VIOLET})=>[[GOLD,WHITE],[RED,GOLD],[BLUE,WHITE],[PINK,VIOLET],[GREEN,GOLD],[VIOLET,PINK],[WHITE,BLUE]];
 // A strip that goes on to both sides, every other piece mirrored.
 function strip(g,picture,x,y,W,H,w){for(let i=Math.floor(-x/W);x+i*W<w;i++){g.save();g.translate(x+i*W+(i%2?W:0),y);if(i%2)g.scale(-1,1);g.drawImage(picture,0,0,W,H);g.restore()}}

 // ---- Dubai: the Burj Khalifa behind, the Burj Al Arab in front of it in the sea, seen from a beach with straw parasols.
 // The Burj Khalifa is 82.8 units high. Its picture is 84.6 high and, a little broadened, 19.9 wide.
 const khalifa=T=>{
  const HIGH=84.6,WIDE=17.77*1.12,FW=210,FH=1000,up=z=>FH*(1-z/HIGH),{DROP,END,BEAT,GOLD,WHITE,RED,BLUE,PINK,GREEN,VIOLET}=T;
  // The 27 terraces wind upwards around three wings. From each one fireworks shoot outwards.
  const terraces=Array.from({length:27},(_,n)=>{const a=(-68+n%3*120)*Math.PI/180;return {x:Math.cos(a)*(5.5-.5*Math.floor(n/3))*1.12,z:8.2+n*1.86,side:n%3===0?0:n%3===1?1:-1}}),turn=side=>side*.86;
  const K={
   x:0,u:1,TALL:82.8,files:['burj','burj-lamps'],face:[FW,FH],shade:'#050a24',
   box:()=>[K.x-WIDE*K.u/2,T.line-HIGH*K.u,WIDE*K.u,HIGH*K.u],
   lamps(l,b,now){
    const mid=FW/2-FW*.022,bands=(c,a,y,tall)=>band(l,T,c,a,y,tall,FW);
    return parts(T,b,l,{
     count(n,q){fill(l,'rgba(40,70,190,'+(.5*(1-q))+')');l.fillStyle='rgba(255,236,190,'+Math.min(1,(1-q)*2.4)+')';text(l,String(n),mid,up(26),3.3,n>9?.86:1.5)},
     rush(q){for(let i=0;i<5;i++)bands(i%2?BLUE:WHITE,.75,up(q*q*96-i*9),46)},
     gold(t,hit){fill(l,'rgba(120,90,30,'+(.25+.5*hit)+')');for(let i=0;i<4;i++)bands(i%2?WHITE:GOLD,.95,up(((t*.5+i*.25)%1)*100-6),44)},
     colours(t,hit){const all=[BLUE,PINK,GOLD,VIOLET,GREEN];l.save();l.transform(1,-.55,0,1,0,FW*.3);for(let i=-3;i<15;i++){l.fillStyle='rgba('+T.tone(all[(i+300)%5])+','+(.62+.38*hit)+')';l.fillRect(0,FH-(i*92+(t*46)%460-130),FW,70)}l.restore()},
     storm(t,hit){const rnd=dots(Math.floor(t*4)+3);fill(l,'rgba('+T.tone([RED,GOLD,PINK,WHITE][Math.floor(t)%4])+','+(.3+.6*hit)+')');for(let i=0;i<70;i++){l.fillStyle='rgba(255,250,235,'+(.4+rnd()*.6)+')';l.fillRect(rnd()*FW,rnd()*FH,9,16)}},
     // Gold on blue, one figure below the other.
     year(){fill(l,'rgba(22,84,196,.62)');l.fillStyle='rgba(255,212,106,1)';[...'2027'].forEach((n,i)=>text(l,n,mid,up(62-i*11),1.36,1.12-(3-i)*.1))}
    })
   },
   // Blue beams that fan out from the tower.
   beams(g,b){
    const {state,line,w}=T,{x,u}=K,strong=state==='done'?.55:state==='show'?clamp((b-DROP-14)/3):0;if(!strong)return;const swing=state==='done'||reduced?.4:b*.11;
    for(let i=0;i<22;i++){const side=i%2?1:-1,z=24+(i>>1)*4.4,a=(.18+.62*Math.abs(Math.sin(i*1.7+swing)))*(i%4<2?1:-.55),X=x+side*u*2,Y=line-z*u,far=w,l=g.createLinearGradient(X,Y,X+side*far*.7,Y-far*.7*Math.tan(a));l.addColorStop(0,'rgba(96,170,255,'+.42*strong+')');l.addColorStop(1,'rgba(96,170,255,0)');g.strokeStyle=l;g.lineWidth=1.1;g.beginPath();g.moveTo(X,Y);g.lineTo(X+side*far,Y-far*Math.tan(a));g.stroke()}
   },
   // The fountain at its foot dances along.
   foot(g,b,now){
    if(T.state!=='show'||b<DROP-1)return;const {line,high}=T,{x,u}=K,t=b-DROP,strong=clamp((t+1)/2)*clamp((END*BEAT+4.6-(now-T.began))/2.5);if(strong<=0)return;
    for(let i=-9;i<=9;i++){
     const X=x+i*u*4.1,H=high*strong*(.045+.05*(.5+.5*Math.sin(t*Math.PI/2+Math.abs(i)*.55))+(i%3===0?.04*(1-(t%1+1)%1):0)),bend=Math.sin(t*Math.PI/4+i*.2)*H*.32,l=g.createLinearGradient(0,line,0,line-H);
     l.addColorStop(0,'rgba(226,236,255,.75)');l.addColorStop(.7,'rgba(210,224,255,.4)');l.addColorStop(1,'rgba(200,216,255,0)');g.strokeStyle=l;for(const [thick,f] of [[u*.32,1],[u*.8,.72]]){g.lineWidth=thick;g.globalAlpha=f<1?.4:.9;g.beginPath();g.moveTo(X,line);g.quadraticCurveTo(X,line-H*f*.8,X+bend*f,line-H*f);g.stroke()}
     const r=H*.42;g.globalAlpha=.28;g.drawImage(T.smoke,X+bend-r,line-H*.92-r,r*2,r*2)
    }
    g.globalAlpha=1
   },
   jet(add,when,n,a,c,rnd){const t=terraces[n],one=side=>add(when,K.x+(t.side?t.x:side*2.4)*K.u,T.line-t.z*K.u,'jet',a,c,{turn:turn(side),rnd});if(t.side)one(t.side);else{one(-1);one(1)}}
  };
  return K
 };
 // The Burj Al Arab, the sail on its island. The picture is 20 by 34 units, the mast 31.7 high.
 const arab=T=>{
  const W=20,H=34,FW=400,FH=680,{GOLD,WHITE,RED,BLUE,PINK,VIOLET}=T,EMBER=[255,120,70];
  // The edge of the sail and its middle at a height, in units.
  const edge=z=>-5.7+10.6*Math.max(0,z/27)**2.6,belly=z=>z<9?4.7-.2*z/9:z<16?4.5-.8*(z-9)/7:z<21?3.7-1.4*(z-16)/5:Math.max(.7,2.3-1.6*(z-21)/2.6),px=x=>FW*(x/W+.5),py=z=>FH*(1-z/H),mid=z=>px(edge(z)+belly(z)*.5);
  const BANDS=12,zOf=i=>.9+22.5*i/BANDS;
  // One of its twelve bands of cloth in one colour.
  const cloth=(l,i,colour,alpha)=>{l.fillStyle='rgba('+T.tone(colour)+','+alpha+')';l.fillRect(0,py(zOf(i+1)),FW,py(zOf(i))-py(zOf(i+1))+1)};
  // From gold at the top to violet at its foot, as they light it on great nights.
  const evening=(l,a)=>{for(let i=0;i<BANDS;i++){const q=i/(BANDS-1);cloth(l,i,[0,1,2].map(c=>Math.round(VIOLET[c]*(1-q)+GOLD[c]*q)),a)}};
  const A={
   x:0,u:1,files:['arab','arab-lamps'],face:[FW,FH],shade:'#160a1c',dim:.86,box:()=>[A.x-W/2*A.u,T.line-H*A.u,W*A.u,H*A.u],
   lamps(l,b,now){
    const sweep=(colours,t,a=1)=>{for(let i=0;i<BANDS;i++)cloth(l,i,colours[((i-Math.floor(t))%colours.length+colours.length)%colours.length],a)};
    return parts(T,b,l,{
     count(n,q){for(let i=0;i<BANDS;i++)cloth(l,i,VIOLET,.6*(1-q));l.fillStyle='rgba(255,240,206,'+Math.min(1,(1-q)*2.4)+')';text(l,String(n),mid(9),py(9),2.1,n>9?.78:1.35)},
     rush(q){for(let i=0;i<BANDS;i++)cloth(l,i,i%2?GOLD:WHITE,clamp(q*BANDS*1.3-i))},
     gold(t,hit){evening(l,.62+.38*hit);band(l,T,WHITE,.8,py((t*.5%1)*30-2),40,FW)},
     colours(t,hit){sweep([RED,GOLD,WHITE,PINK,VIOLET,BLUE],t*2,.7+.3*hit)},
     storm(t,hit){sweep(Math.floor(t)%2?[RED,EMBER,GOLD]:[GOLD,WHITE,RED],t*4,.6+.4*hit)},
     // The year is written on the tower; the sail wears red, white and gold.
     year(){sweep([[208,40,60],[208,40,60],[255,236,214],[255,196,96]],0,.92)}
    })
   },
   // From the edge of the sail outwards, and from the mast.
   jet:(add,when,z,a,c,rnd)=>add(when,A.x+edge(z)*A.u,T.line-z*A.u,'jet',a,c,{turn:-1.05,big:.7,rnd}),
   mast(add,when,a,c,rnd){for(const t of [-.9,0,.9])add(when,A.x+5.25*A.u,T.line-31*A.u,'jet',a,c,{turn:t,big:.7,rnd})}
  };
  return A
 };
 const dubai=T=>{
  const K=khalifa(T),A=arab(T),{DROP,END,GOLD,WHITE,RED,BLUE,PINK,VIOLET}=T,pairs=pairsOf(T),EMBER=[RED,GOLD];
  // Where the great fans rise out of the sea: left of the sail, between the two, and right of the tower.
  const fans=()=>T.wide?[T.w*.43,(A.x+K.x)/2+T.w*.012,T.w*.94]:[T.w*.07,(A.x+K.x)/2+T.w*.03,T.w*.93];
  return {
   name:'Dubai',title:'Fireworks in Dubai',zero:Date.UTC(2026,11,31,20),starts:'Burj Khalifa and Burj Al Arab light up at ',words:'Burj Khalifa and Burj Al Arab, lit for 2027.',
   scenery:['dubai','parasols'],buildings:[K,A],deep:'#0b0618',haze:'255,120,72',sky:['#03061c','#0c1040','#331a52','#7a3040'],quay:'rgba(255,206,140,.4)',squeeze:2.1,smoky:.6,mist:.32,
   stand(){
    const {w,wide,low,line,above}=T,tall=line-above;K.u=tall/K.TALL;K.x=wide?w*.785:w*.68;A.u=Math.min(tall*(low?.62:.58)/31.7,wide?w*.0105:w*.0232);A.x=wide?w*.565:w*.285;T.x=(K.x+A.x)/2;T.top=above+tall*(wide?.1:.08)
   },
   far(g){const {line}=T,u=K.u;strip(g,this.pictures.rest[0],K.x-140*u,line-36*u,280*u,36*u,T.w)},
   behind(g,b){K.beams(g,b)},
   near(g,now){
    // The beach on this side of the water.
    const {w,h,line,wide,low}=T,P=this.pictures.rest[1],H=wide?h*(low?.2:.19):Math.min(h*.23,200),Wd=H*P.naturalWidth/P.naturalHeight,y=wide?h-H*.94:line+(h-line)*.04;
    for(let x=-Wd*.3;x<w;x+=Wd-1)g.drawImage(P,x,y,Wd,H);const l=g.createLinearGradient(0,y+H*.62,0,y+H*.95);l.addColorStop(0,'rgba(12,5,20,0)');l.addColorStop(1,'#0b0614');g.fillStyle=l;g.fillRect(0,y+H*.62,w,h-y-H*.62)
   },
   plan(add,rnd,at){
    const {w,left,right,top,high,line}=T,[f1,f2,f3]=fans(),jet=(b,n,a=GOLD,c=WHITE)=>K.jet(add,at(b),n,a,c,rnd),sail=(b,z,a=RED,c=GOLD)=>A.jet(add,at(b),z,a,c,rnd),mast=(b,a,c)=>A.mast(add,at(b),a,c,rnd);
    const fan=(b,X,pair,big=1,turn=0)=>add(at(b),X,line-high*.008,'fan',...pair,{big:big*(X===f2?.85:1.05),spread:X===f2?.34:.5,turn:turn+(X===f1?.12:X===f3?-.16:0),rnd});
    // Great bursts: over the sail on one side, right of the tower on the other.
    const big=(b,side,y,kind='peony',size=1,pair=pairs[Math.floor(rnd()*7)])=>add(at(b),side<0?left+(K.x-left)*(.04+rnd()*.56):right-(right-K.x)*(.05+rnd()*.42),top+high*y,kind,...pair,{big:size,rnd});
    const all=(b,a,c)=>{for(let n=0;n<27;n++)jet(b+(n%2)*.06,n,a,c)};
    for(let i=0;i<8;i++){jet(6+i/4,i,WHITE,BLUE);sail(6+i/4+.12,3+i*2.6,WHITE,GOLD)}
    all(DROP,GOLD,WHITE);mast(DROP,GOLD,WHITE);fan(DROP,f1,EMBER,1.05);fan(DROP,f3,EMBER,1.05);big(DROP,-1,.12,'peony',1.05,pairs[0]);big(DROP,1,.06,'peony',1.05,pairs[0]);
    // First gold: the tower calls on the beat, the sail answers between two.
    for(let b=1;b<16;b++){const n=Math.floor(b/16*25);jet(DROP+b,n);jet(DROP+b,n+1);sail(DROP+b+.5,3+b%8*2.6,GOLD,WHITE);if(b%2===0)big(DROP+b,b%4?1:-1,rnd()*.3,b%8===4?'willow':'peony',.95,b%4?[RED,GOLD]:pairs[0]);if(b%4===0)fan(DROP+b,b%8?f1:f3,b%8?EMBER:[WHITE,GOLD],.9);if(b%8===0)mast(DROP+b,WHITE,GOLD)}
    // Then all colours, winding around the tower and along the sail.
    for(let b=16;b<32;b+=.5){const n=Math.floor((b-16)*2)%27,[a,c]=pairs[Math.floor(b)%7];jet(DROP+b,n,a,c);if(b%1===0){big(DROP+b,b%2?1:-1,rnd()*.36,b%4===0?'ring':'peony',.9+rnd()*.25);sail(DROP+b+.25,3+b%8*2.6,c,a)}if(b%4===0)mast(DROP+b,a,c);if(b%2===0)fan(DROP+b,[f1,f2,f3,f2][b/2%4],[a,c],.9)}
    // At last everything at once.
    all(DROP+32,PINK,GOLD);
    for(let b=32;b<48;b++){const p=pairs[b%7],[a,c]=p;for(let i=0;i<2;i++)jet(DROP+b+i/2,(b*5+i*9)%27,a,c);sail(DROP+b+.25,3+b*3%9*2.4,...EMBER);sail(DROP+b+.75,3+(b*3+5)%9*2.4,a,c);big(DROP+b,b%2?1:-1,rnd()*.34,b%4===2?'willow':b%4===0?'ring':'peony',1+rnd()*.25,p);if(b>=40)big(DROP+b+.5,b%2?-1:1,rnd()*.4,'peony',.9);fan(DROP+b,[f1,f3,f2][b%3],b%2?EMBER:[GOLD,WHITE],1.05);if(b%4===0)mast(DROP+b,GOLD,RED)}
    all(END,GOLD,WHITE);add(at(END),K.x,line-K.TALL*K.u,'crown',GOLD,WHITE,{rnd});mast(END,GOLD,WHITE);for(let i=0;i<9;i++)sail(END+.05*i,3+i*2.4,GOLD,WHITE);fan(END,f1,EMBER,1.2);fan(END,f3,EMBER,1.2);fan(END,f2,[GOLD,WHITE],1);big(END,-1,.16,'willow',1.15,pairs[0]);big(END,1,.14,'willow',1.15,pairs[0])
   },
   still(add,rnd){
    const {left,right,top,high,line}=T,[f1,,f3]=fans();for(const [X,Y,kind,a,b] of [[left+(K.x-left)*.3,top+high*.1,'peony',RED,WHITE],[right-(right-K.x)*.3,top+high*.04,'peony',PINK,VIOLET],[left+(K.x-left)*.62,top+high*.3,'ring',BLUE,WHITE],[K.x,line-K.TALL*K.u,'crown',GOLD,WHITE]])add(kind==='crown'?.95:.6,X,Y,kind,a,b,{rnd});
    for(const [X,t] of [[f1,.12],[f3,-.16]])add(.95,X,line-high*.008,'fan',RED,GOLD,{spread:.5,turn:t,rnd});for(const n of [1,2,7,8,13,14,19,20])K.jet(add,.42,n,GOLD,WHITE,rnd);for(let i=0;i<7;i++)A.jet(add,.4,3+i*3,GOLD,WHITE,rnd)
   }
  }
 };

 // ---- Sydney: the Harbour Bridge and the Opera House over a bay full of boats. The strip is 140 units wide and 22 high, the bridge in its middle.
 const sydney=T=>{
  const W=140,H=22,FW=1650,FH=260,{DROP,END,GOLD,WHITE,RED,BLUE,PINK,VIOLET}=T,ROSE=[255,88,120],pairs=[[ROSE,GOLD],[GOLD,WHITE],[RED,WHITE],[PINK,GOLD],[VIOLET,PINK],[ROSE,WHITE]];
  const S=25.2,arch=a=>5.6+8.1*(1-a*a),px=x=>FW*(x/W+.5),py=z=>FH*(1-z/H);
  const bridge={files:['harbour','harbour-lamps'],face:[FW,FH],shade:'#0c0618',dim:.5,box:()=>[T.x-W/2*T.u,T.line-H*T.u,W*T.u,H*T.u],
   lamps(l,b,now){
    // Colours that run along the bridge; the shells of the Opera House, further left, take one after the other.
    const along=(colours,t,a)=>{const n=20,left=px(-39),wide=(px(39)-left)/n;for(let i=0;i<n;i++){l.fillStyle='rgba('+T.tone(colours[((i<n/2?i:n-1-i)+Math.floor(t)+600)%colours.length])+','+a+')';l.fillRect(left+i*wide,0,wide+1,FH)}},house=(colour,a)=>{const g=l.createLinearGradient(px(-47),0,px(-19),0),c='rgba('+T.tone(colour)+',';g.addColorStop(0,c+a+')');g.addColorStop(.55,'rgba(255,240,230,'+a*.9+')');g.addColorStop(1,c+a+')');l.save();l.beginPath();l.rect(px(-47.5),0,px(-26.9)-px(-47.5),FH);l.rect(px(-27),py(4.4),px(-19)-px(-27),FH);l.clip();l.clearRect(0,0,FW,FH);l.fillStyle=g;l.fillRect(0,0,FW,FH);l.restore()};
    return parts(T,b,l,{
     wait(){along([VIOLET,BLUE],0,.4+.3*Math.sin(now*5));house(VIOLET,.35)},
     count(n,q){along([VIOLET,PINK],0,.35+.65*(1-q));house(PINK,.6*(1-q))},
     rush(q){l.save();l.beginPath();l.rect(px(-39),0,(px(0)-px(-39))*q,FH);l.rect(px(39)-(px(39)-px(0))*q,0,(px(39)-px(0))*q,FH);l.clip();along([WHITE],0,1);l.restore();house(WHITE,q*.8)},
     gold(t,hit){along([VIOLET,PINK,VIOLET,BLUE],t,.65+.35*hit);house(ROSE,.35+.4*hit)},
     colours(t,hit){along([ROSE,GOLD,VIOLET,BLUE,PINK],t*2,.65+.35*hit);house([BLUE,VIOLET,ROSE,GOLD][Math.floor(t/2)%4],.4+.4*hit)},
     storm(t,hit){along(Math.floor(t)%2?[WHITE,GOLD]:[GOLD,ROSE],t*4,.6+.4*hit);house(Math.floor(t)%2?RED:GOLD,.4+.5*hit)},
     year(){along([PINK,VIOLET],0,.95);house(ROSE,.6)}
    })
   }};
  return {
   buildings:[bridge],name:'Sydney',title:'Fireworks over Sydney',starts:'Sydney begins at ',zero:Date.UTC(2026,11,31,13),words:'The bridge and the Opera House, lit for 2027.',
   scenery:['boats'],deep:'#0c0416',haze:'255,70,120',sky:['#060312','#15071f','#300b30','#5e1740'],quay:'rgba(255,190,140,.4)',mist:.22,smoky:.6,squeeze:2.6,
   // The water is wide here, with boats on it: the shore stands higher than at the other places.
   stand(){const {w,h,wide,low,above,line}=T;T.line=Math.round(wide?h*(low?.74:.76):above+(line-above)*.8);T.u=wide?w*.0074:w/76;T.x=wide?w*.655:w*.6;T.top=above+(T.line-above)*.08;if(!wide){T.left=w*.08;T.right=w*.92}},
   far(g){const {x,line,u,w}=T,P=bridge.body;if(x>W/2*u){g.save();g.translate(x-W/2*u,line-H*u);g.scale(-1,1);g.drawImage(P,0,0,P.naturalWidth*.22,P.naturalHeight,0,0,W*.22*u,H*u);g.restore()}},
   // The figures of the countdown and the year hang in the arch, made of lamps. At the end gold falls from the road into the water.
   over(g,b,now){
    const {state,x,line,u,BEAT}=T,show=state==='show',word=state==='done'||show&&b>=END?'2027':state==='counting'||show&&b<6?String(T.n):'';
    if(word){this.signs??={};const P=this.signs[word]??=sprite(word.length>2?360:word.length>1?200:120,130,l=>{l.font='900 128px Urbanist, sans-serif';l.textAlign='center';l.textBaseline='middle';const c=l.canvas;l.shadowColor='rgba(255,150,40,.9)';l.shadowBlur=12;l.fillStyle='#ffdf94';l.fillText(word,c.width/2,72,c.width-24)});const H=word.length>2?9.4:8.2,w=H*P.width/P.height;g.globalCompositeOperation='source-over';g.globalAlpha=word==='2027'?1:Math.min(1,(1-T.q)*2.4);g.drawImage(P,x-w/2*u,line-(9.9+H/2)*u,w*u,H*u);g.globalAlpha=1;g.globalCompositeOperation='lighter'}
    const t=b-DROP,fall=show?t>=40?clamp((t-40)/1.5)*clamp((END*BEAT+4.2-(now-T.began))/2):t>=12&&t<16?clamp(16-t):0:0;
    if(fall>0){const rnd=dots(8);g.lineWidth=Math.max(.8,u*.13);g.lineCap='round';for(let i=0;i<170;i++){const X=x+(rnd()*2-1)*24.6*u+(rnd()-.5),speed=.7+rnd()*.6,q=(rnd()+now*speed)%1,y=line-5.2*u*(1-q*q),long=1.5*u*(.4+q);g.strokeStyle='rgba(255,'+(196+(i%3)*24)+',120,'+(fall*(1-q*.75)*.8).toFixed(2)+')';g.beginPath();g.moveTo(X,Math.max(line-5.2*u,y-long));g.lineTo(X,y);g.stroke()}}
   },
   near(g,now){
    const {w,h,line,wide,low}=T,P=this.pictures.rest[0],r=P.naturalWidth/P.naturalHeight,room=h-line;
    for(const [tall,y,from,n] of wide?[[room*.5,line-room*.17,.12,0],[room*1.02,line-room*.02,.62,2]]:[[room*.36,line-room*.12,.2,0],[room*.66,line+room*.04,.55,2]]){const W=tall*r,bob=Math.sin(now*.9+n)*tall*.006;g.globalAlpha=n?1:.92;for(let x=-W*from;x<w;x+=W-1)g.drawImage(P,x,y+bob,W,tall)}
    g.globalAlpha=1;const l=g.createLinearGradient(0,h-room*.42,0,h);l.addColorStop(0,'rgba(10,4,20,0)');l.addColorStop(1,'rgba(10,4,20,.92)');g.fillStyle=l;g.fillRect(0,h-room*.42,w,room*.42)
   },
   plan(add,rnd,at){
    const {x,line,u,top,high,left,right,w,wide}=T,N=13,top0=wide?x-27*u:w*.06,bay=[x-54*u,x-32*u,x+33*u,x+44*u,x+58*u].filter(X=>X>w*(wide?.4:.02)&&X<w*.99);
    // Thirteen places on the arch, and an arch of bursts in the sky above them.
    const comb=(b,i,a=WHITE,c=GOLD,big=.8)=>{const q=(i/(N-1)-.5)*2;add(at(b),x+S*q*u,line-arch(q)*u,'jet',a,c,{turn:q*.5,spread:.34,big,rnd})};
    const high_=(b,q,pair=pairs[0],kind='peony',size=.72)=>{const X=x+q*(wide?31:27)*u*(1+rnd()*.05);add(at(b),clamp(X,w*.05,w*.97),top+high*(.13+.24*q*q+rnd()*.05),kind,...pair,{big:size,rnd})};
    const fan=(b,X,pair,big=.8,turn=0)=>add(at(b),X,line-u*.4,'fan',...pair,{big,turn,spread:.42,rnd}),all=(b,a,c,big)=>{for(let i=0;i<N;i++)comb(b+Math.abs(i-6)*.03,i,a,c,big)},sky=(b,pair,n=7,size)=>{for(let i=0;i<n;i++)high_(b+Math.abs(i-(n-1)/2)*.08,(i/(n-1)-.5)*2,pair,'peony',size)};
    for(let i=0;i<7;i++){comb(6+i*.28,i,WHITE,VIOLET,.55);comb(6+i*.28,12-i,WHITE,VIOLET,.55)}
    all(DROP,WHITE,ROSE,1.05);sky(DROP+.4,[ROSE,GOLD]);bay.forEach((X,i)=>fan(DROP,X,[GOLD,WHITE],.7,(X-x)/w*.4));
    // From both feet of the arch to its middle and back, with every beat.
    for(let b=1;b<16;b++){const i=b%12<7?b%12:12-b%12;comb(DROP+b,i,WHITE,ROSE);comb(DROP+b,12-i,WHITE,ROSE);comb(DROP+b+.5,Math.min(6,i+1),GOLD,WHITE);comb(DROP+b+.5,Math.max(6,11-i),GOLD,WHITE);if(b%2===0){const q=.95-b%8*.13;high_(DROP+b,q);high_(DROP+b,-q)}if(b%4===0)fan(DROP+b,bay[b/4%bay.length],[GOLD,ROSE],.8)}
    for(let b=16;b<32;b++){const p=pairs[b%6];for(let i=b%3;i<N;i+=3)comb(DROP+b,i,...p);high_(DROP+b,rnd()*1.8-.9,p,b%4===1?'ring':b%4===3?'willow':'peony',.8+rnd()*.25);if(b%2===0){fan(DROP+b,bay[0],p,.85,-.1);fan(DROP+b,bay.at(-1),p,.85,.1)}else high_(DROP+b,rnd()*1.8-.9,pairs[(b+2)%6])}
    all(DROP+32,GOLD,ROSE,1.1);sky(DROP+32,[ROSE,GOLD],7,.85);
    for(let b=33;b<48;b++){const p=pairs[b%4];for(let i=b%2;i<N;i+=2)comb(DROP+b,i,...p,.95);high_(DROP+b,rnd()*1.9-.95,p,b%4===2?'willow':'peony',.95+rnd()*.25);high_(DROP+b+.5,rnd()*1.9-.95,pairs[(b+1)%4]);if(b%2)fan(DROP+b,bay[b%bay.length],[GOLD,WHITE],.95);if(b%8===0)sky(DROP+b,[RED,WHITE],5)}
    all(END,GOLD,WHITE,1.2);add(at(END),x,top+high*.2,'crown',GOLD,WHITE,{big:.95,rnd});sky(END,[ROSE,GOLD],7,.9);for(const q of [-.8,.8])high_(END+.2,q,[GOLD,WHITE],'willow',1.15);bay.forEach(X=>fan(END,X,[GOLD,ROSE],.95,(X-x)/w*.4))
   },
   still(add,rnd){
    const {x,line,u,top,high,w,wide}=T;for(let i=0;i<13;i++){const q=(i/12-.5)*2;add(.42,x+S*q*u,line-arch(q)*u,'jet',WHITE,ROSE,{turn:q*.5,spread:.34,big:.8,rnd})}
    for(let i=0;i<7;i++){const q=(i/6-.5)*2;add(.62,clamp(x+q*(wide?31:27)*u,w*.05,w*.97),top+high*(.13+.24*q*q),'peony',ROSE,GOLD,{big:.85,rnd})}for(const X of [x-32*u,x+33*u])add(.9,X,line-u*.4,'fan',GOLD,WHITE,{big:.8,spread:.42,rnd})
   }
  }
 };
 return [dubai,sydney]
})();
