/** Keep the Crew Deck centered in the usable canvas area, not in the sidebar. */
const edge=12;
const active=(r,w,h)=>r&&r.width>0&&r.height>0&&r.left<w&&r.top<h&&r.right>0&&r.bottom>0;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
export function deckInsets(width,height,rects={}){
 const {sidebar,controls,navigation,hotbar}=rects;
 let left=edge,right=edge,top=edge,bottom=edge;
 if(active(sidebar,width,height)&&sidebar.width>40){
   // A collapsed/translated sidebar only claims its visible portion.
   if(sidebar.left>=width/2)right=clamp(width-sidebar.left+edge,edge,width*.44);
   else if(sidebar.right<=width/2)left=clamp(sidebar.right+edge,edge,width*.44);
 }
 if(active(controls,width,height)&&controls.left<width*.15&&controls.width<width*.24)left=Math.max(left,controls.right+edge);
 if(active(navigation,width,height)&&navigation.top<height*.22)top=clamp(navigation.bottom+edge,edge,height*.24);
 if(active(hotbar,width,height)&&hotbar.bottom>height*.75)bottom=clamp(height-hotbar.top+edge,edge,height*.25);
 // On compact/touch layouts retain a usable panel, even with both toolbars open.
 if(width-left-right<Math.min(392,width-edge*2)){left=edge;right=edge}
 return {left,right,top,bottom};
}
const selectors={sidebar:"#sidebar",controls:"#controls, #scene-controls",navigation:"#scene-navigation",hotbar:"#hotbar"};
export function attachDeckLayout(root) {
 const doc=root.ownerDocument, win=doc?.defaultView;
 if(!win)return ()=>{};
 const refresh=()=>{
  const rects={};
  for(const [key,selector] of Object.entries(selectors)){
   const el=doc.querySelector(selector);
   const css=el&&win.getComputedStyle(el);
   if(el&&css.display!=="none"&&css.visibility!=="hidden")rects[key]=el.getBoundingClientRect();
  }
  const insets=deckInsets(win.innerWidth,win.innerHeight,rects);
  for(const [side,n] of Object.entries(insets))root.style.setProperty("--osd20-deck-"+side,Math.ceil(n)+"px");
 };
 let frame=0;
 const schedule=()=>{
  if(frame)return;
  if(typeof win.requestAnimationFrame!=="function"){refresh();return;}
  frame=win.requestAnimationFrame(()=>{frame=0;refresh()});
 };
 const resize=win.ResizeObserver?new win.ResizeObserver(schedule):null;
 const mutate=win.MutationObserver?new win.MutationObserver(schedule):null;
 const pieces=Object.values(selectors).map(selector=>doc.querySelector(selector)).filter(Boolean);
 for(const el of pieces){
  resize?.observe(el);
  mutate?.observe(el,{attributes:true,attributeFilter:["class","style","hidden","aria-hidden"]});
  el.addEventListener("transitionend",schedule);
 }
 win.addEventListener("resize",schedule);
 refresh();
 return ()=>{
  win.removeEventListener("resize",schedule);
  resize?.disconnect();mutate?.disconnect();
  for(const el of pieces)el.removeEventListener("transitionend",schedule);
  if(frame)win.cancelAnimationFrame?.(frame);
 };
}
