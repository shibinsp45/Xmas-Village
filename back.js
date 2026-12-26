'use strict';
// The way back. Back on a phone closes what is open, then leads to the first page of the village, and only from there leaves the site.
// For that, one step of its own lies in the browser's history for as long as there is something to go back from.
// The step also knows the page. When the page is loaded again, by hand or by a phone that had put it away, it opens where it was. A new visit begins at the beginning.
(()=>{
 const layers=[[()=>pop.open,closePop],[()=>!settings.hidden,()=>toggleSettings(false)],[()=>!book.hidden,leaveBook],[()=>!game.hidden,home]];
 const place=()=>eve?newYear.at():chapters[at]?.id,first=()=>eve?place()==='beach':at<=0;
 function note(){
  if(!place())return;
  try{
   if(!history.state?.step&&(!first()||layers.some(([open])=>open())))history.pushState({step:1},'');
   history.replaceState({...history.state,eve,place:place()},'')
  }catch{} // some frames keep the history to themselves
 }
 const eyes=new MutationObserver(note);
 eyes.observe(pop,{attributeFilter:['open']});for(const e of [settings,book,game])eyes.observe(e,{attributeFilter:['hidden']});
 eyes.observe($('#eve'),{attributeFilter:['data-at']});eyes.observe(document.documentElement,{attributeFilter:['class']});document.addEventListener('arrived',note);
 addEventListener('popstate',e=>{
  // Without a state it is a new address in the same tab, a card for example. With a step it is the way forward.
  if(!e.state||e.state.step)return note();
  const top=layers.find(([open])=>open());
  if(top)top[1]();else if(!first())eve?newYear.go('beach'):travel(0);else return history.back();
  note()
 });
 addEventListener('DOMContentLoaded',()=>{
  const last=history.state,room=last?.place&&last.eve===eve&&!shortLink&&!inbound&&location.hash.length<2?document.getElementById(last.place):null;
  if(!room?.matches(eve?'.night':'.chapter'))return note();
  (eve?$('#nights'):intro).scrollTo({top:room.offsetTop,behavior:'instant'});if(eve)newYear.back()
 })
})();
