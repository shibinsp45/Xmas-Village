// What the calendar and the recap video share: reading pictures from the phone, and handing over the finished file.
// Pictures are read into the memory of this page and nowhere else. They are gone when the page is closed.
export async function picture(file,long){
 let image;
 try{image=await createImageBitmap(file,{imageOrientation:'from-image'})}
 catch{const url=URL.createObjectURL(file);try{image=new Image();image.src=url;await image.decode()}finally{URL.revokeObjectURL(url)}}
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,s=Math.min(1,long/Math.max(w,h)),canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(w*s));canvas.height=Math.max(1,Math.round(h*s));const g=canvas.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(image,0,0,canvas.width,canvas.height);image.close?.();return canvas
}
// Several at once, in the order they were picked. What cannot be opened is left out, and said so.
export async function pictures(files,long){
 const good=[];let lost=0;
 for(const f of files)try{good.push(await picture(f,long))}catch{lost++}
 if(lost)notice(lost===1?'One picture could not be opened. Try a JPEG or PNG.':lost+' pictures could not be opened. Try JPEG or PNG.');
 return good
}
export const blobOf=(canvas,type,quality)=>new Promise((yes,no)=>canvas.toBlob(b=>b?yes(b):no(new Error('no picture')),type,quality));
export const load=src=>new Promise((yes,no)=>{const i=new Image();i.onload=()=>yes(i);i.onerror=()=>no(new Error('missing '+src));i.src=src});
// Fills a box with a picture. `x` and `y` say which part of it matters most.
export function cover(g,pic,X,Y,W,H,x=.5,y=.5,zoom=1){
 const w=pic.videoWidth||pic.naturalWidth||pic.width,h=pic.videoHeight||pic.naturalHeight||pic.height,s=Math.max(W/w,H/h)*zoom,cw=W/s,ch=H/s;g.drawImage(pic,(w-cw)*x,(h-ch)*y,cw,ch,X,Y,W,H)
}
// The size at which a line fits its place.
export function fits(g,text,font,size,wide){g.font=font(size);const w=g.measureText(text).width;return w>wide?size*wide/w:size}
export const mayShare=file=>!!navigator.canShare?.({files:[file]});
export async function hand(file,share){
 if(share&&mayShare(file)&&await phoneMenu(file))return;
 downloadFile(file);notice('Saving to your downloads.')
}
// The page of a maker opens over the village and gives the place back when it is closed.
export function openDesk(id,from){
 openBook(id);const h=$('#'+id+' h2');h.tabIndex=-1;h.focus({preventScroll:true});
 document.addEventListener('deskleft',()=>from?.focus({preventScroll:true}),{once:true})
}
