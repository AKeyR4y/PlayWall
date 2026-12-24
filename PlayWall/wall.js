'use strict';
globalThis.__quadStart=function(sources,options={}){
 const extensionPage=location.protocol==='chrome-extension:';
 const settings={layout:'relative',defaultFit:'cover',autoHideMs:1500,seekSeconds:10,...(options.settings||{})},saved=options.saved||{};
 if(globalThis.__quadClose||!Array.isArray(sources)||!sources.length||sources.length>6||(!extensionPage&&sources.some(x=>new URL(x.page).origin!==location.origin)))return false;
 const host=document.createElement('div'),root=host.attachShadow({mode:'closed'});
 const put=(parent,tag,cl='',txt='')=>{const e=document.createElement(tag);e.className=cl;e.textContent=txt;parent.append(e);return e};
 const button=(parent,text,fn,title=text)=>{const e=put(parent,'button','',text);e.type='button';e.title=title;e.onclick=fn;return e};
 const range=(parent,max,step,label)=>{const e=put(parent,'input');e.type='range';e.min=0;e.max=max;e.step=step;e.title=label;e.setAttribute('aria-label',label);return e};
 const force=(el,props)=>{for(const [k,v] of Object.entries(props))el.style.setProperty(k,v,'important')};
 force(host,{all:'initial',display:'block',position:'fixed',inset:'0',margin:'0',padding:'0',border:'none',width:'100vw',height:'100vh','z-index':'2147483647',background:'#000','color-scheme':'dark'});
 put(root,'style','',`
 *{box-sizing:border-box}
 .wall{position:absolute;inset:0;background:#07080a;overflow:clip;font:13px/1.45 Inter,"Segoe UI","MiSans","Microsoft YaHei UI",sans-serif;color:#f7f7f9;direction:ltr;text-align:left;isolation:isolate;--line:#ffffff1c;--red:#ff5967;--glass:#111216f5;--ease:cubic-bezier(.2,.76,.24,1)}
 section{position:absolute;overflow:hidden;isolation:isolate;background:#090a0d;border:1px solid #ffffff10;touch-action:none;container-type:inline-size;transition:border-color .16s}
 section:hover{border-color:#ffffff38}
 .media,video,iframe{display:block;position:absolute;inset:0;width:100%;height:100%;border:0}
 .media{overflow:hidden;background:#000}
 .media video.captured{visibility:hidden;pointer-events:none;right:auto;bottom:auto;object-fit:fill}
 .center-source{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:var(--glass);z-index:2}
 .center-source:active{transform:translate(-50%,-50%)}
 button{position:relative;display:inline-flex;justify-content:center;align-items:center;gap:6px;flex:none;background:transparent;border:none;border-radius:8px;padding:0 9px;height:32px;font:inherit;color:#e9e9ee;cursor:pointer;white-space:nowrap;transition:background .16s,color .16s,transform .16s var(--ease)}
 button:hover,button[aria-expanded=true]{background:#ffffff13;color:white}
 button:active{transform:scale(.93)}
 button:disabled{opacity:.45;cursor:default}
 :focus-visible{outline:2px solid #ff8992;outline-offset:1px}
 .glyph{padding:0;width:32px}
 svg{flex:none;pointer-events:none;display:block}
 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .off{display:none!important}
 .top,.tools,.meta,.notice,.resize,.panel,.hint{position:absolute;z-index:3}
 .top,.panel,.meta,.hint,.notice{background:var(--glass);border:1px solid var(--line);box-shadow:0 6px 24px #0006,inset 0 1px #ffffff07;backdrop-filter:blur(18px);cursor:default}
 .top{z-index:2147483645;display:flex;align-items:center;gap:5px;padding:6px;border-radius:15px;max-width:calc(100% - 24px);max-height:calc(100% - 24px);overflow:auto;flex-wrap:wrap;justify-content:center;width:max-content;transition:opacity .18s,transform .2s var(--ease),visibility .18s}
 .top.dock-collapsed{opacity:0;visibility:hidden;pointer-events:none;transform:translate(var(--enter-x),var(--enter-y)) scale(.97)}
 .dock-label{display:grid;place-items:center;width:16px;height:32px;border-radius:5px;color:#8f929d}
 .dock-label::before{content:"";width:12px;height:18px;background:radial-gradient(circle,currentColor 1.15px,transparent 1.45px) center/6px 6px}
 .wall .dock-brand{position:absolute;z-index:2147483646;display:grid;place-items:center;width:44px;height:44px;border:3px solid #16161b;padding:0 0 0 2px;border-radius:50%;background:linear-gradient(145deg,#ff7767,#e62247);color:white;box-shadow:0 4px 14px #0008,0 0 0 1px #ffffff35;transform:none}
 .wall .dock-brand:hover{box-shadow:0 4px 20px #df163f55,0 0 0 1px #ff7894}
 .wall .dock-brand,.dock-brand .mark{transition:transform .18s ease-out,box-shadow .18s}
 .dock-brand .mark{pointer-events:none;line-height:1}
 .wall .dock-brand[aria-expanded="false"]{transform:translate(var(--tuck-x),var(--tuck-y));box-shadow:0 2px 8px #0007}
 .dock-brand[aria-expanded="false"] .mark{transform:translate(calc(var(--tuck-x) * -.34),calc(var(--tuck-y) * -.34)) scale(.72)}
 .dock-brand[aria-expanded="true"]:not(.moving)::after{content:"";position:absolute;inset:-3px;transform:translate(calc(var(--tuck-x) * .45),calc(var(--tuck-y) * .45))}
 .wall .dock-brand.moving,.dock-brand.moving .mark{transition:none}
 .wall .dock-brand,.dock-label{cursor:grab;touch-action:none;user-select:none}
 .wall .moving,.wall .moving .dock-label{cursor:grabbing}
 .wall .moving{box-shadow:0 0 0 2px #ff4d6d80,0 8px 26px #0009}
 .dock-guide{position:absolute;z-index:2147483647;pointer-events:none;background:#ff5b78;border-radius:3px;box-shadow:0 0 10px #ff3158aa}
 .dock-label:hover{color:#fff;background:#ffffff0d}
 .dock-group{display:flex;align-items:center;gap:2px;flex-wrap:wrap;justify-content:center}
 .dock-group+.dock-group{padding-left:6px;border-left:1px solid var(--line)}
 .top.side{flex-direction:column;flex-wrap:nowrap;width:54px}
 .side .dock-label{height:16px;flex:none;transform:rotate(90deg)}
 .side .dock-group{flex-direction:column;flex:none}
 .side .dock-group+.dock-group{padding:5px 0 0;border-left:0;border-top:1px solid var(--line)}
 .side .choice,.compact .choice{width:32px;padding:0}
 :is(.side,.compact) .choice :is(span,svg:last-child){display:none}
 .choice{font-size:12px;color:#dadce3;padding:0 6px;gap:5px}
 .choice svg:last-child{width:13px;color:#a6a8b2}
 .primary{background:#f5f5f8;color:#121318;border-radius:50%}
 .primary:hover{background:#dfe1e8;color:#111216}
 .top .primary{background:#ff475b;color:#fff;width:34px;height:34px}
 .top .primary:hover{background:#ff6272}
 .danger:hover{color:#ff7c85;background:#ff566422}
 .jump svg{width:22px;height:22px}
 .jump::after{content:attr(data-seconds);position:absolute;top:50%;left:50%;transform:translate(-50%,-39%);font:600 9px/1 "Segoe UI",sans-serif}
 .warn::after{content:"";position:absolute;right:3px;top:4px;width:5px;height:5px;border-radius:50%;background:#ffbc62}
 .panel{z-index:2147483646;width:min(266px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;border-radius:14px;padding:6px;animation:reveal .18s var(--ease)}
 .panel button:not(.glyph){width:100%;justify-content:flex-start;padding:0 10px;gap:11px;height:36px}
 .panel button svg{color:#b9bcc6;width:16px}
 .panel button[aria-pressed=true]{background:#ffffff0d}
 .panel button[aria-pressed=true] svg{color:var(--red)}
 .panel button svg:last-child:not(:first-child),.panel kbd{margin-left:auto}
 .panel button kbd+svg:last-child{margin-left:0}
 .panel kbd{color:#b3b6bf;font-family:inherit;font-size:11px;line-height:18px;border:1px solid var(--line);border-radius:5px;padding:0 5px}
 .panel hr{border:none;border-top:1px solid var(--line);margin:5px}
 .panel h3{display:flex;align-items:center;margin:0 0 3px;padding:1px 3px 4px 10px;font-size:13px;border-bottom:1px solid var(--line)}
 .panel h3 button{margin-left:auto}
 .status-panel{width:min(354px,calc(100% - 24px))}
 .status-row{display:grid;align-items:center;gap:4px 8px;padding:9px;grid-template-columns:20px minmax(0,1fr) auto;font-size:12px}
 .status-row+.status-row{border-top:1px solid var(--line)}
 .status-row b{color:#969aa7;font:12px Consolas,monospace}
 .status-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .status-row small{grid-column:2/-1;color:#bfc2cc;font-size:12px}
 .status-ok{color:#7fdeb8}.status-warn{color:#ffc86b}.status-error{color:#ff8ca0}
 .fallback-message{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:9px;padding:24px;text-align:center;background:radial-gradient(ellipse at 50% 30%,#24141b,#090a0d 68%);color:#d8dbe3}
 .fallback-message strong{color:#ff8792;font-size:14px}.fallback-message small{max-width:260px;color:#9ea3ae;line-height:1.5}
 .hint{z-index:2147483647;border-radius:7px;color:#eeeef3;pointer-events:none;font-size:12px;padding:5px 9px;white-space:nowrap;animation:reveal .15s var(--ease)}
 @keyframes reveal{from{opacity:0;transform:translateY(4px) scale(.98)}}
 .meta{left:9px;top:9px;max-width:calc(100% - 18px);display:flex;align-items:center;gap:2px;background:#101115d9;padding:3px;border-radius:10px;cursor:move}
 .meta button{font-size:12px;height:28px;padding:0 7px}
 .meta .glyph{width:28px}
 .meta svg{width:16px}
 .num{font:600 12px Consolas,monospace;color:#ff7883;padding:0 5px}
 .source-title{min-width:0;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:5px;font-size:12px}
 .resize{right:0;bottom:0;width:19px;height:19px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 48%,#ff7582 49% 56%,transparent 57% 70%,#ff7582 71% 78%,transparent 79%);opacity:0}
 section:hover .resize{opacity:.9}
 .tools{display:flex;bottom:0;left:0;right:0;flex-direction:column;gap:3px;background:linear-gradient(transparent,#000a 35%,#000e);padding:26px 12px 10px}
 .line{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
 input{--progress:0%;margin:0;cursor:pointer;height:18px;width:100%;appearance:none;background:transparent}
 input::-webkit-slider-runnable-track{height:4px;border-radius:9px;background:linear-gradient(to right,var(--red) var(--progress),#ffffff40 var(--progress))}
 input::-webkit-slider-thumb{appearance:none;background:white;border-radius:50%;width:10px;height:10px;margin-top:-3px;transition:transform .16s}
 input:hover::-webkit-slider-thumb{transform:scale(1.3)}
 input:disabled{opacity:.4;cursor:default}
 .vol{width:clamp(44px,16cqw,90px)}
 .clock{margin-right:auto;font:12px Consolas,monospace;white-space:nowrap;letter-spacing:-.2px}
 .notice{top:50%;left:50%;transform:translate(-50%,-50%);max-width:90%;width:max-content;text-align:center;border-radius:11px;padding:10px 14px;pointer-events:none}
 .sleep{cursor:none}
 .meta,.tools,.resize{transition:opacity .18s,translate .18s var(--ease)}
 .sleep section,.wall section:not(:hover):not(.touch){--hide:0}
 section:not(.web) :is(.meta,.tools,.resize):not(:focus-within){opacity:var(--hide,1)}
 .sleep section:not(.web) :is(.meta,.tools,.resize):not(:focus-within),section:not(.web):not(:hover):not(.touch) :is(.meta,.tools,.resize):not(:focus-within){pointer-events:none}
 .sleep .tools:not(:focus-within){translate:0 5px}
 section.web .tools{display:none}section.web .meta{top:auto;bottom:10px}
 .drop-target{border-color:var(--red);outline:2px solid var(--red);outline-offset:-3px}
 .maximized{border:0}
 .wall.solo section:not(.solo-video){opacity:0;pointer-events:none}
 .wall.solo section.solo-video{left:0!important;top:0!important;width:100%!important;height:100%!important;border:0}
 .solo-video .resize{display:none}
 @container (max-width:410px){.vol{width:48px}.line{gap:1px}.tools{padding:20px 7px 7px}.clock{font-size:11px}}
 @container (max-width:345px){.vol{display:none}}
 @media(max-width:450px){
  .compact .glyph,.compact .choice{width:28px}
  .compact,.compact .dock-group{gap:1px}
  .compact .dock-group+.dock-group{padding-left:2px}
 }
 @container (max-width:310px){.tools .jump,.meta .source-title{display:none}.meta{left:3px;max-width:calc(100% - 6px)}.meta button{padding:0 4px}}
 @container (max-width:230px){.clock,.num{display:none}.meta{flex-wrap:wrap}.line{justify-content:space-between}}
 @media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
 `);
 const {icon}=globalThis.PlayWallUI;
 const wall=put(root,'div','wall'),tiles=[];
 const brand=button(wall,'',dockWake,'拖动小球停靠到四边，点击展开控制条');
 brand.className='dock-brand';
 brand.setAttribute('aria-label','PlayWall 播放控制');
 put(brand,'span','mark').append(icon('play'));
 const top=put(wall,'div','top'),statusPanel=put(wall,'div','panel status-panel off');
 const grip=put(top,'span','dock-label');
 const dockGuide=put(wall,'div','dock-guide off');
 grip.title='拖动控制条，双击恢复跟随小球';
 const layoutNames={relative:'相对位置',grid:'监控墙',wide:'横屏优先',portrait:'竖屏优先',square:'方形优先'};
 const keys={toggle:'Space',back:'ArrowLeft',forward:'ArrowRight',full:'KeyF',...settings.keys};
 const restoredTiles=saved.tiles||{};
 const sameList=Object.keys(restoredTiles).length===sources.length&&sources.every(s=>restoredTiles[s.token]);
 let manualLayout=sameList&&!!saved.manualLayout,solo=null;
 let closed=false,fill=saved.fill??(settings.defaultFit!=='contain'),layoutMode=saved.layout||settings.layout;
 let sleep,interval,dockTimer,dragging=false,persistTimer,lastSnapshot='',statusSignature='',saveError=false;
 const state=new AbortController();
 const listen=(target,event,cb,opts={})=>target.addEventListener(event,cb,{...opts,signal:state.signal});
 const preset=(n,mode=layoutMode)=>PlayWallUI.preset(n,mode,
  wall.clientWidth&&wall.clientHeight?wall.clientWidth/wall.clientHeight:innerWidth/innerHeight);
 function setBox(t,b){
  t.box={...b};
  Object.assign(t.el.style,{left:b.x+'%',top:b.y+'%',width:b.w+'%',height:b.h+'%',zIndex:t.z});
 }
 function transitionBox(t,b){
  const el=t.el;
  t.animation?.cancel();
  const from={left:el.style.left,top:el.style.top,width:el.style.width,height:el.style.height};
  setBox(t,b);
  if(el.animate&&!dragging&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   t.animation=el.animate([from,{left:el.style.left,top:el.style.top,width:el.style.width,height:el.style.height}],
    {duration:200,easing:'cubic-bezier(.2,.76,.24,1)'});
  }
 }
 function arrange(reset=false){
  if(solo)leaveSolo();
  manualLayout=false;
  const slots=preset(tiles.length,layoutMode),n=tiles.length;
  if(!n)return;
  const points=tiles.map(t=>{
   const b=t.maximized?t.before:t.box;
   return {x:(b.x+b.w/2)/100,y:(b.y+b.h/2)/100};
  });
  const chosen=new Array(n),used=new Set();let bestCost=Infinity,best=null;
  const search=(i,cost)=>{
   if(cost>=bestCost)return;
   if(i===n){bestCost=cost;best=chosen.slice();return;}
   for(let j=0;j<n;j++)if(!used.has(j)){
    const sx=(slots[j].x+slots[j].w/2)/100,sy=(slots[j].y+slots[j].h/2)/100;
    used.add(j);chosen[i]=j;search(i+1,cost+(points[i].x-sx)**2+(points[i].y-sy)**2);used.delete(j);
   }
  };
  if(!reset&&layoutMode!=='grid')search(0,0);
  tiles.forEach((t,i)=>{
   t.maximized=false;t.el.classList.remove('maximized');
   transitionBox(t,slots[best?.[i]??i]);
  });
  queuePersist();
 }
 function front(t){if(!t)return;t.z=1+Math.max(0,...tiles.map(x=>x.z||1));t.el.style.zIndex=t.z;queuePersist();}
 function maximize(t){
  if(!t)return;
  if(!t.maximized){t.before={...t.box};front(t)}
  t.maximized=!t.maximized;
  t.el.classList.toggle('maximized',t.maximized);
  transitionBox(t,t.maximized?{x:0,y:0,w:100,h:100}:t.before);
  wake();
 }
 // Keep the whole wall in the browser's fullscreen layer so the dock stays usable.
 // The temporary CSS override leaves the saved boxes and stacking order untouched.
 function leaveSolo(exitBrowser=true){
  if(!solo)return;
  const {tile,entered}=solo;
  solo=null;
  wall.classList.remove('solo');
  for(const other of tiles)other.el.inert=false;
  tile.el.classList.remove('solo-video');
  setGlyph(tile.full,'full','单格全屏');
  setGlyph(fitBtn,fill?'fit':'crop',fill?'完整画面':'铺满');
  fit(tile);wake();
  if(exitBrowser&&entered&&document.fullscreenElement===host)
   document.exitFullscreen().catch(()=>tip(tile,'请按 Esc 退出全屏'));
 }
 async function toggleSolo(t){
  if(solo)return leaveSolo();
  const session=solo={tile:t,entered:document.fullscreenElement!==host,fill:false};
  wall.classList.add('solo');
  for(const other of tiles)other.el.inert=other!==t;
  t.el.classList.add('solo-video');
  setGlyph(t.full,'exit','退出单格全屏');
  setGlyph(fitBtn,'crop','铺满');
  fit(t);wake();
  if(!session.entered)return;
  try{
   await host.requestFullscreen({navigationUI:'hide'});
   if(!solo&&document.fullscreenElement===host)await document.exitFullscreen();
  }catch{
   if(solo===session){
    session.entered=false;
    tip(t,'浏览器未进入全屏，已在画布内放大。按 Esc 还原。');
   }
  }
 }
 function dropTarget(t,x,y){
  if(!t||t.maximized)return null;
  const own=t.el.getBoundingClientRect(),cx=(own.left+own.right)/2,cy=(own.top+own.bottom)/2;
  return tiles.find(other=>other!==t&&!other.maximized&&(()=>{const r=other.el.getBoundingClientRect();return cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom})())
   ||tiles.find(other=>other!==t&&!other.maximized&&(()=>{const r=other.el.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom})())
   ||null;
 }
 function markDropTarget(target){tiles.forEach(t=>t.el.classList.toggle('drop-target',t===target));}
 function swapAtDrop(t,target,original){
  markDropTarget(null);
  if(!t||!target)return false;
  transitionBox(t,target.box);transitionBox(target,original);
  front(t);tip(t,'已交换视频位置，自动排布会保留这个顺序',1500);return true;
 }
 function beginAdjust(t,e,resize=false){
  if(solo||t.maximized||e.button!==0||e.target.closest('button,input,.tools'))return;
  t.animation?.cancel();
  e.preventDefault();e.stopPropagation();front(t);dragging=true;
  const sx=e.clientX,sy=e.clientY,b={...t.box},r=wall.getBoundingClientRect();
  const events=new AbortController(),opts={signal:events.signal};
  let moved=false;
  const move=ev=>{
   if(ev.pointerId!==e.pointerId)return;
   if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)return;
   moved=true;
   const dx=(ev.clientX-sx)/r.width*100,dy=(ev.clientY-sy)/r.height*100;
   const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
   setBox(t,resize?{...b,w:clamp(b.w+dx,5,150),h:clamp(b.h+dy,5,150)}:
    {...b,x:clamp(b.x+dx,5-b.w,95),y:clamp(b.y+dy,5-b.h,95)});
   if(!resize)markDropTarget(dropTarget(t,ev.clientX,ev.clientY));
   wake();
  };
  const end=ev=>{
   if(ev.pointerId!=null&&ev.pointerId!==e.pointerId)return;
   events.abort();dragging=false;
   if(ev.type!=='pointerup')setBox(t,b);
   else if(moved){
    if(resize||!swapAtDrop(t,dropTarget(t,ev.clientX,ev.clientY),b))manualLayout=true;
   }
   if(moved)t.ignoreClickUntil=performance.now()+150;
   markDropTarget(null);queuePersist();wake();
  };
  e.target.setPointerCapture?.(e.pointerId);
  window.addEventListener('pointermove',move,opts);
  for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,end,opts);
  state.signal.addEventListener('abort',()=>events.abort(),opts);
 }
 // Positions use fractions of the available travel, so edges survive zoom and fullscreen.
 const inset=12,gap=8;
 let ball={edge:'right',offset:.5},bar={mode:'follow'},moving=null;
 function dockArea(el){
  const width=el.offsetWidth,height=el.offsetHeight;
  const vw=wall.clientWidth||innerWidth,vh=wall.clientHeight||innerHeight;
  const left=Math.max(0,Math.min(inset,(vw-width)/2));
  const top=Math.max(0,Math.min(inset,(vh-height)/2));
  return {width,height,left,top,right:Math.max(left,vw-width-left),bottom:Math.max(top,vh-height-top)};
 }
 function bound(pos,r){
  return {x:Math.max(r.left,Math.min(r.right,pos.x)),y:Math.max(r.top,Math.min(r.bottom,pos.y))};
 }
 function anchor(r,edge,offset){
  const x=edge==='left'?0:edge==='right'?1:offset;
  const y=edge==='top'?0:edge==='bottom'?1:offset;
  return {x:r.left+(r.right-r.left)*x,y:r.top+(r.bottom-r.top)*y};
 }
 function fraction(pos,r){
  return {x:(pos.x-r.left)/(r.right-r.left||1),y:(pos.y-r.top)/(r.bottom-r.top||1)};
 }
 function nearestEdge(point,r){
  const distances={left:point.x-r.left,right:r.right-point.x,top:point.y-r.top,bottom:r.bottom-point.y};
  return Object.keys(distances).sort((a,b)=>distances[a]-distances[b])[0];
 }
 function place(el,pos){
  el.style.left=pos.x+'px';el.style.top=pos.y+'px';
 }
 // Prefer the nearest free side of an obstacle. Keep controls reachable on small screens.
 function avoid(pos,r,obstacle){
  const {x,y,width,height}=obstacle;
  const sides=[{...pos,x:x-gap-r.width},{...pos,x:x+width+gap},
   {...pos,y:y-gap-r.height},{...pos,y:y+height+gap}];
  const fits=p=>p.x+r.width<=x-gap||p.x>=x+width+gap||p.y+r.height<=y-gap||p.y>=y+height+gap;
  const distance=p=>Math.hypot(p.x-pos.x,p.y-pos.y);
  return [pos,...sides].map(p=>bound(p,r)).filter(fits).sort((a,b)=>distance(a)-distance(b))[0]||bound(pos,r);
 }
 function positionDock(){
  if(closed||moving)return;
  const br=dockArea(brand),bp=anchor(br,ball.edge,ball.offset);
  place(brand,bp);
  // Slide the center onto the viewport boundary without changing the saved anchor.
  const dx=ball.edge==='left'?-1:ball.edge==='right'?1:0;
  const dy=ball.edge==='top'?-1:ball.edge==='bottom'?1:0;
  brand.style.setProperty('--tuck-x',dx*(br.left+br.width/2)+'px');
  brand.style.setProperty('--tuck-y',dy*(br.top+br.height/2)+'px');
  const vertical=bar.mode==='left'||bar.mode==='right'||(bar.mode==='custom'&&bar.vertical);
  top.style.setProperty('--enter-x',dx*10+'px');
  top.style.setProperty('--enter-y',dy*10+'px');
  const limit=(wall.clientWidth||innerWidth)-2*inset-((dx!==0)?br.width+gap:0);
  top.classList.toggle('side',!!vertical&&(wall.clientHeight||innerHeight)>470);
  top.classList.toggle('compact',limit<440);
  const sideBall=ball.edge==='left'||ball.edge==='right';
  // Leave a lane for the ball when the toolbar wraps on narrow screens.
  top.style.maxWidth=sideBall?'calc(100% - '+(2*inset+br.width+gap)+'px)':'';
  top.style.maxHeight=sideBall?'':'calc(100% - '+(2*inset+br.height+gap)+'px)';
  const r=dockArea(top);
  let desired;
  if(bar.mode==='custom')desired={x:r.left+bar.x*(r.right-r.left),y:r.top+bar.y*(r.bottom-r.top)};
  else if(bar.mode==='follow'){
   desired={x:bp.x+(br.width-r.width)/2,y:bp.y+(br.height-r.height)/2};
   if(ball.edge==='left')desired.x=bp.x+br.width+gap;
   if(ball.edge==='right')desired.x=bp.x-r.width-gap;
   if(ball.edge==='top')desired.y=bp.y+br.height+gap;
   if(ball.edge==='bottom')desired.y=bp.y-r.height-gap;
  }else desired=anchor(r,bar.mode,.5);
  const pos=avoid(desired,r,{...bp,width:br.width,height:br.height});
  place(top,pos);
  if(panel){
   const h=wall.clientHeight||innerHeight;
   const space=Math.max(pos.y,h-pos.y-r.height)-inset-gap;
   panel.style.maxHeight=!top.classList.contains('side')&&space>130?space+'px':'';
   const a=dockArea(panel),ob={...pos,width:r.width,height:r.height};
   const start={x:pos.x+r.width-a.width,y:pos.y+r.height+gap};
   if(start.y>a.bottom&&pos.y-a.height-gap>=a.top)start.y=pos.y-a.height-gap;
   if(top.classList.contains('side')){
    start.x=pos.x>a.width+gap?pos.x-a.width-gap:pos.x+r.width+gap;
    start.y=pos.y;
   }
   const point=avoid(start,a,ob);
   place(panel,point);
  }
 }
 function dockWake(){
  clearTimeout(dockTimer);
  top.classList.remove('dock-collapsed');
  brand.setAttribute('aria-expanded','true');
  if(settings.autoHideMs>0&&!moving)dockTimer=setTimeout(()=>{
   if(panel||moving||top.matches(':hover')||brand.matches(':hover,:focus-visible')||top.querySelector(':focus-visible'))return;
   hideHint();top.classList.add('dock-collapsed');
   brand.setAttribute('aria-expanded','false');
  },settings.autoHideMs);
 }
 function saveDock(name,value){
  if(name==='playwallBall')ball=value;
  else bar=value;
  positionDock();dockWake();
  chrome.storage.local.set({[name]:value}).catch(()=>tip(tiles[0],'未能保存悬浮位置，请重试。'));
 }
 function beginDockDrag(e,el){
  if(moving||e.button!==0||e.isPrimary===false)return;
  e.stopPropagation();
  const handle=e.currentTarget;
  const start={x:el.offsetLeft,y:el.offsetTop},r=dockArea(el);
  let point=start,started=false;
  moving=el;
  dockWake();
  const events=new AbortController(),opts={signal:events.signal};
  function move(ev){
   if(ev.pointerId!==e.pointerId)return;
   const dx=ev.clientX-e.clientX,dy=ev.clientY-e.clientY;
   if(!started&&Math.hypot(dx,dy)<4)return;
   started=true;el.classList.add('moving');
   point=bound({x:start.x+dx,y:start.y+dy},r);
   place(el,point);
   if(el===brand){
    const edge=nearestEdge(point,r),side=edge==='left'||edge==='right';
    const target=anchor(r,edge,side?fraction(point,r).y:fraction(point,r).x);
    dockGuide.style.width=side?'3px':r.width+'px';
    dockGuide.style.height=side?r.height+'px':'3px';
    place(dockGuide,{x:target.x+(side?(edge==='left'?-8:r.width+5):0),
     y:target.y+(side?0:(edge==='top'?-8:r.height+5))});
    dockGuide.classList.remove('off');
   }
  }
  function end(ev){
   if(ev.pointerId!=null&&ev.pointerId!==e.pointerId)return;
   events.abort();moving=null;
   el.classList.remove('moving');
   dockGuide.classList.add('off');
   if(!started||ev.type!=='pointerup'){
    positionDock();dockWake();return;
   }
   const f=fraction(point,r);
   if(el===brand){
    const edge=nearestEdge(point,r);
    saveDock('playwallBall',{edge,offset:edge==='left'||edge==='right'?f.y:f.x});
   }else saveDock('playwallBar',{mode:'custom',...f,vertical:top.classList.contains('side')});
  }
  handle.setPointerCapture?.(e.pointerId);
  window.addEventListener('pointermove',move,opts);
  for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,end,opts);
  handle.addEventListener('lostpointercapture',end,opts);
  state.signal.addEventListener('abort',()=>events.abort(),opts);
 }
 function setupDock(){
  for(const el of [brand,top]){
   for(const event of ['pointerenter','pointerleave','focusin','focusout'])listen(el,event,dockWake);
  }
  listen(brand,'pointerdown',e=>beginDockDrag(e,brand));
  listen(grip,'pointerdown',e=>beginDockDrag(e,top));
  listen(grip,'dblclick',()=>saveDock('playwallBar',{mode:'follow'}));
  listen(window,'resize',positionDock);
  if(typeof ResizeObserver==='function'){
   const observer=new ResizeObserver(positionDock);
   for(const el of [wall,top,statusPanel,menu])observer.observe(el);
   state.signal.addEventListener('abort',()=>observer.disconnect());
  }
  positionDock();
  const store=chrome.storage.local;
  let changed=false;
  const onChange=changes=>{
   if(!changes.playwallBall&&!changes.playwallBar)return;
   changed=true;
   ball=changes.playwallBall?.newValue||ball;
   bar=changes.playwallBar?.newValue||bar;
   positionDock();dockWake();
  };
  store.onChanged.addListener(onChange);
  state.signal.addEventListener('abort',()=>store.onChanged.removeListener(onChange));
  store.get(['playwallBall','playwallBar']).then(prefs=>{
   if(changed||closed)return;
   ball=prefs.playwallBall||ball;bar=prefs.playwallBar||bar;
   positionDock();
  }).catch(()=>tip(tiles[0],'未能读取悬浮位置，已使用默认位置。'));
 }
 function wake(){
  wall.classList.remove('sleep');clearTimeout(sleep);
  sleep=setTimeout(()=>{if(!dragging)wall.classList.add('sleep')},2200);
 }
 function tip(t,s,ms=2200){
  if(!t)return;
  clearTimeout(t.timer);t.note.textContent=s;t.note.classList.toggle('off',!s);
  if(s&&ms)t.timer=setTimeout(()=>t.note.classList.add('off'),ms);
 }
 function format(x){
  if(!Number.isFinite(x))return '--:--';
  const n=Math.floor(Math.max(x,0)),pad=v=>String(v).padStart(2,'0');
  return (n>=3600?Math.floor(n/3600)+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60);
 }
 function persist(){
  clearTimeout(persistTimer);persistTimer=null;
  if(!options.playbackKey||!tiles.length)return;
  const value={layout:layoutMode,manualLayout,fill,tiles:{}};
  for(const t of tiles){
   const v=t.initialized&&available(t)?t.v:null;
   value.tiles[t.source.token]={
    box:t.maximized?t.before:t.box,z:t.z,fill:t.fill,
    time:t.remote?.currentTime??v?.currentTime??t.restored?.time??t.source.time,
    volume:v?.volume??t.restored?.volume??t.source.volume,
    muted:v?.muted??t.restored?.muted??t.source.muted,
    paused:t.remote?.paused??v?.paused??t.restored?.paused??true
   };
  }
  const snapshot=JSON.stringify(value);
  if(lastSnapshot===snapshot)return;
  lastSnapshot=snapshot;
  chrome.storage.session.set({[options.playbackKey]:value}).then(()=>{saveError=false})
   .catch(()=>{saveError=true;lastSnapshot=''});
 }
 function queuePersist(){
  if(options.playbackKey&&!closed&&!persistTimer)persistTimer=setTimeout(persist,400);
 }
 const reasons={
  drm:'检测到受保护的媒体，请使用原网站播放器。',
  blob:'blob 地址可能来自 MediaSource，无法在新页面直接复用。',
  mse:'检测到 MediaSource 流，请使用原网站播放器。',
  stream:'检测到实时媒体流，将尝试标签页捕获。',
  iframe:'无法访问内嵌网页中的播放器，请回原标签页播放。',
  missing:'未找到视频。请先在来源页播放，再更新视频。',
  unknown:'暂未取得可用地址，请在来源页播放后更新。',
  failed:'直连视频加载失败，地址可能失效，请回到来源页更新。'
 };
 function statusText(t){
  if(t.captureError)return ['捕获失败','status-error',t.captureError];
  if(t.capture&&!t.initialized)return ['标签页捕获','status-warn','正在获取标签页画面'];
  if(t.status==='error')return ['无法直控','status-error',t.reason||'请返回原标签页播放。'];
  if(t.web)return ['原网页模式','status-warn',t.reason];
  if(!t.initialized)return ['加载中','status-warn','正在读取视频信息'];
  if(t.playError)return ['播放受阻','status-error',t.playError];
  if(t.capture&&t.outside)return ['画面不完整','status-warn','请将来源视频移回可见区域，或切换到整页。'];
  const mode=t.capture?(t.whole?'整页':t.remote?.staged?'网页全屏':'视频区域'):'可控';
  return [mode+(paused(t)?' · 已暂停':' · 播放中'),'status-ok',''];
 }
 function renderStatus(){
  refreshBar();
  if(statusPanel.classList.contains('off'))return;
  const rows=tiles.map(t=>[t.title.textContent,...statusText(t)]);
  const signature=JSON.stringify([rows,saveError]);
  if(signature===statusSignature)return;
  statusSignature=signature;
  if(!statusPanel.firstChild){
   const h=put(statusPanel,'h3','','视频状态');
   glyph(h,'close','关闭状态面板',()=>dismiss(true));
  }
  while(statusPanel.children.length>1)statusPanel.lastChild.remove();
  if(saveError)put(statusPanel,'div','status-error','本次进度保存失败');
  rows.forEach(([title,text,style,detail],i)=>{
   const row=put(statusPanel,'div','status-row');
   put(row,'b','','0'+(i+1));put(row,'span','',title).title=title;
   put(row,'span',style,text);
   if(detail)put(row,'small','',detail);
  });
 }
 function available(t){return t.v&&!t.web}
 function paused(t){return t.v.paused||!!t.remote?.paused}
 function timeline(t){return t.remote||t.v}
 function play(t){
  if(!available(t))return tip(t,'请在这格的原网页中播放');
  const v=t.v;tip(t,'');
  t.playError='';
  if(t.capture)t.capture.send('play');
  v.play().catch(e=>{
   if(v!==t.v||e.name==='AbortError')return;
   t.playError=e.name==='NotAllowedError'?'浏览器限制自动播放，请点击播放。':'播放失败，请检查原网页。';
   tip(t,t.playError);renderStatus();
  });
 }
 function pause(t){
  if(!available(t))return;
  if(t.capture)t.capture.send('pause');else t.v.pause();
 }
 function seek(t,pos){
  if(!available(t))return;
  if(t.capture){
   if(!Number.isFinite(t.remote?.duration)||t.remote.duration<=0)return tip(t,'当前视频暂时不能跳转');
   t.capture.send('seek',pos);return;
  }
  const v=t.v;let low=0,high=v.duration;
  if(!Number.isFinite(high)&&v.seekable.length){low=v.seekable.start(0);high=v.seekable.end(v.seekable.length-1)}
  if(!Number.isFinite(high)||high<=0)return tip(t,'暂时不能跳转，可能是直播或尚未加载');
  try{v.currentTime=Math.min(high,Math.max(low,pos))}catch{tip(t,'此视频不支持跳转')}
 }
 function skip(t,n){if(available(t))seek(t,timeline(t).currentTime+n)}
 function toggle(t){if(available(t))paused(t)?play(t):pause(t)}
 function update(t){
  const v=t.v;if(!available(t))return;
  setGlyph(t.pp,paused(t)?'play':'pause',paused(t)?'播放':'暂停');
  const silent=v.muted||!v.volume;
  setGlyph(t.mute,silent?'mute':'sound',silent?'开声':'静音');
  t.vol.value=v.muted?0:v.volume;
  const {currentTime,duration}=timeline(t);
  t.clock.textContent=format(currentTime)+' / '+format(duration);
  t.seek.disabled=!Number.isFinite(duration)||duration<=0;
  if(!t.scrolling)t.seek.value=t.seek.disabled?0:currentTime/duration*1000;
  for(const input of [t.seek,t.vol])input.style.setProperty('--progress',100*input.value/input.max+'%');
  if(!paused(t))queuePersist();
 }
 function isFilled(t){return solo?.tile===t?solo.fill:t.fill??fill}
 function fit(t){
  if(!available(t))return;
  const use=isFilled(t);
  if(t.capture)drawCapture(t);
  else force(t.v,{'object-fit':use?'cover':'contain','object-position':'center'});
  queuePersist();
  if(t.ratio)setGlyph(t.ratio,use?'fit':'crop',use?'完整画面':'铺满');
}
 function initVideo(t,v){
  t.v=v;t.web=false;t.status='ready';t.playError='';
  t.el.classList.remove('web');t.switcher.textContent='原网页';t.tool.classList.remove('off');
  fit(t);tip(t,'');
  if(!t.initialized){
   t.initialized=true;
   const resume=t.restored;
   v.volume=Math.min(1,Math.max(0,resume?.volume??t.source.volume??.5));
   v.muted=resume?.muted??t.source.muted??false;
   const time=resume?.time??t.source.time;
   if(Number.isFinite(time)&&time>=0&&Number.isFinite(v.duration)&&time<=v.duration){
    try{v.currentTime=time}catch{tip(t,'视频暂不支持恢复进度')}
   }
   if(resume?.paused===false)play(t);
   else if(resume?.paused===true)v.pause();
   t.restored=null;
  }
  update(t);renderStatus();queuePersist();
 }
 function pick(doc){
  let best=null,area=-1;
  for(const v of doc.querySelectorAll('video')){
   const a=v.videoWidth*v.videoHeight;
   if(a>area&&a>0){area=a;best=v}
  }
  return best;
 }
 function release(t){
  if(t.capture){
   t.capture.close();t.capture=null;t.remote=null;
   t.observer?.disconnect();t.crop.remove();t.center.remove();
  }
  if(t.restore){t.restore();t.restore=null}
  t.v=null;
 }
 function frameMode(t,manual=false){
  if(solo?.tile===t)leaveSolo();
  if(t.v&&t.initialized)t.restored={time:timeline(t).currentTime,volume:t.v.volume,muted:t.v.muted,paused:paused(t)};
  if(t.v&&!t.frame){t.v.pause();t.v.removeAttribute('src');t.v.load()}
  release(t);t.initialized=false;t.web=true;t.manual=manual;t.status='web';t.el.classList.add('web');t.switcher.textContent=extensionPage?'回原标签页':'提取视频';
  t.attempt=0;
  if(extensionPage){
   t.media.replaceChildren();
   const card=put(t.media,'div','fallback-message');
   put(card,'strong','',manual?'请回到原标签页操作播放器':t.captureError?'标签页捕获失败':'该视频无法在独立播放页直接加载');
   put(card,'small','',t.captureError||reasons[t.source.reason]||reasons.failed);
   const go=button(card,'回原标签页',()=>chrome.tabs.update(t.source.tabId,{active:true}),'回到来源标签页');
   go.className='primary';
  }else if(!t.frame){
   t.media.replaceChildren();
   const f=t.frame=put(t.media,'iframe');f.allow='autoplay; fullscreen';f.title='原视频网页';f.src=t.source.page;
  }
  if(!manual&&t.source.reason==='direct')t.status='error';
  t.reason=t.captureError||(manual?'请直接使用网页播放器。':reasons[t.source.reason]||reasons.failed);
  tip(t,extensionPage?'':t.reason,3500);renderStatus();
 }
 function detect(t){
  if(!t.frame||t.manual||extensionPage)return;
  try{
   const doc=t.frame.contentDocument;
   if(t.v&&t.v.isConnected&&t.v.ownerDocument===doc)return;
   if(t.v){release(t);t.web=true;t.status='web';t.el.classList.add('web');t.switcher.textContent='提取视频'}
   const v=doc&&pick(doc);
   if(v){
    const prev=v.getAttribute('style'),prior=v.getAttribute('popover'),controls=v.controls;
    let shown=false;
    try{v.setAttribute('popover','manual');v.showPopover();shown=true}catch{}
    force(v,{display:'block',position:'fixed',inset:'0',margin:'0',padding:'0',border:'0',width:'100vw',height:'100vh','max-width':'none','max-height':'none',transform:'none','z-index':'2147483647',background:'black','pointer-events':'none',visibility:'visible',opacity:'1'});
    v.controls=false;
    t.restore=()=>{
     if(shown)try{v.hidePopover()}catch{}
     if(prior===null)v.removeAttribute('popover');else v.setAttribute('popover',prior);
     if(prev===null)v.removeAttribute('style');else v.setAttribute('style',prev);v.controls=controls;
    };
    initVideo(t,v);return;
   }
  }catch{}
  if(++t.attempt===24&&!extensionPage){
   t.status='error';tip(t,'未识别到可控视频，请在网页中播放。',4200);renderStatus();
  }
 }
 function drawCapture(t){
  if(!t.capture||!t.remote)return;
  const v=t.v,fw=v.videoWidth,fh=v.videoHeight;
  const tw=t.media.clientWidth,th=t.media.clientHeight;
  const rect=t.whole?{x:0,y:0,width:fw,height:fh,vw:fw,vh:fh}:t.remote.rect;
  const box=PlayWallCapture.geometry(rect,fw,fh,tw,th,isFilled(t));
  v.style.visibility=box?'visible':'hidden';
  if(box)Object.assign(v.style,box);
  t.outside=!box&&fw>0&&fh>0&&tw>0&&th>0;
  t.center.classList.toggle('off',!t.outside);
 }
 function attachCapture(t,meta){
  t.media.replaceChildren();
  t.status='capture';t.web=false;t.captureError='';t.whole=false;t.playError='';
  t.el.classList.remove('web');t.switcher.textContent='回原页';
  const v=t.v=put(t.media,'video','captured');
  v.playsInline=true;
  // The source player already applies its own audio gain and playback position.
  v.volume=t.restored?.volume??1;v.muted=t.restored?.muted??false;
  t.crop=button(meta,'整页',()=>{
   t.whole=!t.whole;t.crop.textContent=t.whole?'仅视频':'整页';
   t.capture.setWhole(t.whole);
   fit(t);renderStatus();
  },'在视频区域和完整标签页之间切换');
  meta.insertBefore(t.crop,t.switcher);
  t.center=button(t.el,'将原视频滚到可见区域',()=>t.capture.send('center'));
  t.center.className='center-source off';
  const fail=reason=>{
   if(closed||t.v!==v)return;
   t.captureError=reason;frameMode(t);
  };
  v.onloadedmetadata=()=>{
   if(t.v!==v)return;
   t.initialized=true;t.restored=null;fit(t);
   v.play().catch(()=>{if(t.v===v){t.playError='请点击播放以启用画面和声音';tip(t,t.playError)}});
   update(t);renderStatus();
  };
  v.onresize=()=>{if(t.v===v)drawCapture(t)};
  v.onerror=()=>fail('捕获流已中断，请回到来源页更新视频。');
  try{
   t.capture=PlayWallCapture.connect(t.source,v,info=>{
    if(t.v!==v)return;
    const before=t.remote?.rect;
    t.remote=info;
    if(info.error)tip(t,info.error);
    if(!before||Object.keys(info.rect).some(k=>before[k]!==info.rect[k]))drawCapture(t);
    update(t);queuePersist();
   },fail);
   if(typeof ResizeObserver==='function'){
    t.observer=new ResizeObserver(()=>drawCapture(t));t.observer.observe(t.media);
   }
  }catch{
   t.crop.remove();t.center.remove();
   fail('无法连接来源播放器，请重新加入。');
  }
 }
 function make(source,i){
  const el=put(wall,'section');
  if(!source){el.className='blank';el.textContent='未加入视频';return}
  const restored=restoredTiles[source.token];
  const t={source,el,media:put(el,'div','media'),restored,z:restored?.z??i+1,
   fill:restored?.fill??fill,status:'loading'};
  tiles.push(t);
  setBox(t,restored?.box||preset(sources.length)[i]);
  const meta=put(el,'div','meta');
  t.number=put(meta,'span','num','0'+(i+1));
  t.title=put(meta,'span','source-title',source.title||new URL(source.page).hostname);
  t.el.addEventListener('pointerdown',e=>beginAdjust(t,e,false));
  t.el.addEventListener('dblclick',e=>{if(!e.target.closest('button,input'))solo?leaveSolo():maximize(t)});
  t.title.title=t.title.textContent;
  glyph(meta,'pin','置顶该视频',()=>front(t));
  t.switcher=button(meta,'原网页',()=>{
   if(solo?.tile===t)leaveSolo();
   if(extensionPage&&(t.web||t.capture)){
    chrome.tabs.update(t.source.tabId,{active:true}).catch(()=>tip(t,'来源标签页已关闭。'));
    return;
   }
   if(!t.web)frameMode(t,true);else{t.manual=false;t.attempt=0;detect(t);if(!t.v)tip(t,'请先在原网页播放视频。如果仍无法识别，请使用网页自带控件。')}
  });
  glyph(meta,'close','关闭此视频',()=>removeTile(t),'danger');
  const tool=t.tool=put(el,'div','tools');t.seek=range(tool,1000,1,'播放进度');
  t.seek.oninput=()=>{if(available(t)&&Number.isFinite(timeline(t).duration))seek(t,t.seek.value/1000*timeline(t).duration)};
  t.seek.onpointerdown=()=>t.scrolling=true;
  const line=put(tool,'div','line');
  t.pp=glyph(line,'play','播放',()=>toggle(t),'primary');
  glyph(line,'back','后退 '+settings.seekSeconds+' 秒',()=>skip(t,-settings.seekSeconds));
  glyph(line,'forward','快进 '+settings.seekSeconds+' 秒',()=>skip(t,settings.seekSeconds));
  t.clock=put(line,'span','clock','00:00 / --:--');
  t.mute=glyph(line,'sound','静音',()=>{if(available(t)){if(t.v.muted||!t.v.volume){t.v.muted=false;if(!t.v.volume)t.v.volume=.4}else t.v.muted=true;update(t)}});
  t.vol=range(line,1,.01,'音量');t.vol.className='vol';
  t.ratio=glyph(line,'fit','完整画面',()=>{
   if(solo?.tile===t)fitBtn.click();
   else{t.fill=!t.fill;fit(t)}
  });
  t.full=glyph(line,'full','单格全屏',()=>toggleSolo(t));
  t.vol.oninput=()=>{if(available(t)){t.v.volume=Number(t.vol.value);t.v.muted=!t.v.volume}};
  t.note=put(el,'div','notice off');t.note.setAttribute('role','status');
  const handle=put(el,'div','resize');handle.addEventListener('pointerdown',e=>beginAdjust(t,e,true));
  t.media.onclick=()=>{if(!(performance.now()<t.ignoreClickUntil))toggle(t)};
  if(extensionPage&&source.captureSuggested){attachCapture(t,meta);return}
  if(!source.src||!/^https?:\/\//i.test(source.src)){frameMode(t);return}
  const v=t.v=put(t.media,'video');v.preload='auto';v.playsInline=true;
  v.onloadedmetadata=()=>{if(t.v===v)initVideo(t,v)};
  v.onerror=()=>{if(!closed&&v===t.v)frameMode(t)};
  for(const event of ['play','pause','volumechange','seeked','ended']){
   v.addEventListener(event,()=>{if(!closed&&v===t.v){renderStatus();queuePersist()}});
  }
  fit(t);tip(t,'正在加载视频…',5000);v.src=source.src;
 }
 function dispose(t){
  if(solo?.tile===t)leaveSolo();
  clearTimeout(t.timer);
  if(t.v)t.v.pause();
  if(t.v&&!t.frame){t.v.removeAttribute('src');t.v.load()}
  release(t);t.el.remove();
 }
 async function removeTile(t){
  if(!extensionPage)return sync(sources.filter(s=>s.tabId!==t.source.tabId));
  try{
   const result=await chrome.runtime.sendMessage({type:'playlist',action:'remove',
    windowId:options.windowId,tabId:t.source.tabId});
   if(!result?.items)throw Error();
  }catch{tip(t,'移除失败，请重试。')}
 }
 function sync(next){
  if(closed||!Array.isArray(next))return false;
  if(!next.length){
   for(const t of tiles)dispose(t);
   tiles.length=0;close();
   if(extensionPage)document.body.hidden=false;
   return true;
  }
  sources=next.slice(0,6);
  let changed=false;
  for(const t of [...tiles]){
   if(!sources.some(s=>s.token===t.source.token)){
    dispose(t);tiles.splice(tiles.indexOf(t),1);changed=true;
   }
  }
  for(const [i,source] of sources.entries()){
   const t=tiles.find(x=>x.source.token===source.token);
   if(t){
    const retry=t.captureError&&source.captureRevision!==t.source.captureRevision;
    t.source=source;t.title.title=t.title.textContent=source.title||new URL(source.page).hostname;
    if(retry&&source.captureSuggested&&extensionPage)attachCapture(t,t.number.parentElement);
   }
   else{make(source,i);changed=true}
  }
  tiles.sort((a,b)=>sources.indexOf(a.source)-sources.indexOf(b.source));
  tiles.forEach((t,i)=>t.number.textContent='0'+(i+1));
  if(changed)arrange();
  renderStatus();wake();return true;
 }
 function close(){
  if(closed)return;closed=true;clearInterval(interval);clearTimeout(sleep);clearTimeout(dockTimer);hideHint();persist();state.abort();
  if(document.fullscreenElement===host)document.exitFullscreen().catch(()=>{});
  tiles.forEach(dispose);
  host.remove();delete globalThis.__quadClose;delete globalThis.__quadSync;delete globalThis.__quadGetSources;
 }
 const all=fn=>tiles.forEach(fn);
 function glyph(parent,name,label,fn,style=''){
  const b=button(parent,'',fn,label);
  b.className='glyph '+style;
  setGlyph(b,name,label);
  if(name==='back'||name==='forward'){
   b.classList.add('jump');b.dataset.seconds=settings.seekSeconds;
  }
  return b;
 }
 function setGlyph(b,name,label){
  if(b.dataset.glyph===name&&b.title===label)return;
  b.dataset.glyph=name;b.title=label;b.setAttribute('aria-label',label);
  b.replaceChildren(icon(name));put(b,'span','sr',label);
 }
 const group=()=>put(top,'div','dock-group');
 const layoutGroup=group();
 const layoutBtn=button(layoutGroup,'',()=>showMenu('layout',layoutBtn),'选择布局');
 layoutBtn.className='choice';
 function layoutLabel(){
  layoutBtn.replaceChildren(icon(layoutMode));
  put(layoutBtn,'span','',layoutNames[layoutMode]);layoutBtn.append(icon('down'));
  layoutBtn.setAttribute('aria-label','布局 · '+layoutNames[layoutMode]);
  layoutBtn.title='选择布局 · '+layoutNames[layoutMode];
 }
 layoutLabel();
 glyph(layoutGroup,'arrange','自动排布',()=>{arrange();flash('已按'+layoutNames[layoutMode]+'排布')});
 const playback=group();
 const jump=settings.seekSeconds;
 glyph(playback,'back','全部后退 '+jump+' 秒',()=>all(t=>skip(t,-jump)));
 const playAll=glyph(playback,'play','全部播放',()=>{
  const playing=tiles.some(t=>available(t)&&!paused(t));
  all(playing?pause:play);refreshBar();
 },'primary');
 glyph(playback,'forward','全部快进 '+jump+' 秒',()=>all(t=>skip(t,jump)));
 const view=group();
 function soundAll(on){
  all(t=>{if(available(t)){t.v.muted=!on;if(on&&!t.v.volume)t.v.volume=.4;update(t)}});
  refreshBar();queuePersist();
 }
 const audible=()=>tiles.some(t=>available(t)&&!t.v.muted&&t.v.volume);
 const sound=glyph(view,'sound','全部静音',()=>soundAll(!audible()));
 const fitBtn=glyph(view,fill?'fit':'crop',fill?'完整画面':'铺满',()=>{
  if(solo){
   solo.fill=!solo.fill;fit(solo.tile);
   setGlyph(fitBtn,solo.fill?'fit':'crop',solo.fill?'完整画面':'铺满');
   return;
  }
  fill=!fill;all(t=>{t.fill=fill;fit(t)});
  setGlyph(fitBtn,fill?'fit':'crop',fill?'完整画面':'铺满');flash(fill?'已铺满格子':'已显示完整画面');
 });
 const full=glyph(view,'full','全屏',async()=>{
  if(solo)return leaveSolo();
  try{if(document.fullscreenElement===host)await document.exitFullscreen();else await host.requestFullscreen({navigationUI:'hide'})}catch{tip(tiles[0],'全屏未成功，可以按 F11')}
 });
 const more=glyph(view,'more','更多操作',()=>showMenu('more',more));
 for(const b of [layoutBtn,more])b.setAttribute('aria-expanded','false');
 top.setAttribute('role','group');top.setAttribute('aria-label','全部视频控制');
 function refreshBar(){
  const playing=tiles.some(t=>available(t)&&!paused(t));
  setGlyph(playAll,playing?'pause':'play',playing?'全部暂停':'全部播放');
  const on=audible();
  setGlyph(sound,on?'sound':'mute',on?'全部静音':'全部开声');
  more.classList.toggle('warn',saveError||tiles.some(t=>t.web||t.playError));
  const disabled=!tiles.some(available);
  for(const b of [playAll,sound,...playback.querySelectorAll('.jump')])b.disabled=disabled;
 }
 let panel=null,opener=null,hintTimer;
 const menu=put(wall,'div','panel off'),hint=put(wall,'div','hint off');
 function hideHint(){clearTimeout(hintTimer);hint.classList.add('off')}
 function showHint(b,text){
  hideHint();
  hint.textContent=text;hint.classList.remove('off');
  const box=b.getBoundingClientRect(),r=dockArea(hint);
  const y=box.top-r.height-7;
  place(hint,bound({x:box.left+(box.width-r.width)/2,y:y>=r.top?y:box.bottom+7},r));
 }
 function flash(text){showHint(top,text);hintTimer=setTimeout(hideHint,1150)}
 for(const b of top.querySelectorAll('button')){
  listen(b,'pointerenter',()=>{hideHint();if(!panel)hintTimer=setTimeout(()=>showHint(b,b.title),330)});
  listen(b,'pointerleave',hideHint);
  listen(b,'pointerdown',hideHint);
 }
 function dismiss(focus=false){
  if(!panel)return;
  panel.classList.add('off');opener.setAttribute('aria-expanded','false');
  const target=opener;panel=opener=null;
  if(focus)target.focus({preventScroll:true});
  dockWake();
 }
 function showMenu(kind,b){
  const same=opener===b&&panel===menu;
  dismiss();hideHint();
  if(same)return;
  opener=b;b.setAttribute('aria-expanded','true');
  panel=kind==='status'?statusPanel:menu;
  panel.classList.remove('off');panel.scrollTop=0;
  panel.setAttribute('role','group');
  panel.setAttribute('aria-label',({layout:'布局预设',more:'更多操作',status:'视频状态'})[kind]);
  dockWake();
  if(kind==='status'){
   renderStatus();
  }else{
   menu.replaceChildren();
   const item=(symbol,text,fn,key)=>{
    const el=button(menu,text,()=>{dismiss(true);fn()});
    el.prepend(icon(symbol));
    if(key)put(el,'kbd','',key);
    return el;
   };
   if(kind==='layout'){
    for(const [mode,label] of Object.entries(layoutNames)){
     const el=item(mode,label,()=>{layoutMode=mode;layoutLabel();arrange()},({wide:'16∶9',portrait:'9∶16',square:'1∶1'})[mode]);
     el.setAttribute('aria-pressed',String(layoutMode===mode));
     if(mode===layoutMode)el.append(icon('check'));
    }
    put(menu,'hr');
    item('reset','重置布局',()=>{layoutMode=settings.layout;layoutLabel();arrange(true);flash('已恢复默认布局')});
   }else{
    item('status','状态与诊断',()=>showMenu('status',more));
    put(menu,'hr');
    item('dock','恢复跟随小球',()=>saveDock('playwallBar',{mode:'follow'}));
    item('settings','播放设置',async()=>{
     try{
      if(extensionPage)await chrome.runtime.openOptionsPage();
      else if(!await chrome.runtime.sendMessage({type:'open-settings'}))throw Error();
     }catch{flash('请从扩展弹窗打开设置')}
    });
    put(menu,'hr');
    item('close','关闭画布',()=>{close();if(extensionPage)window.close()}).className='danger';
   }
  }
  positionDock();
  (panel.querySelector('[aria-pressed=true]')||panel.querySelector('button'))?.focus({preventScroll:true});
 }
 listen(wall,'pointerdown',e=>{
  if(panel&&!panel.contains(e.target)&&!opener.contains(e.target))dismiss();
 },{capture:true});
 listen(wall,'focusin',e=>{if(panel&&!panel.contains(e.target)&&!opener.contains(e.target))dismiss()});
 listen(window,'blur',()=>{dismiss();hideHint()});
 listen(window,'keydown',e=>{
  if(!panel)return;
  const buttons=[...panel.querySelectorAll('button')],i=buttons.indexOf(root.activeElement);
  if(e.code==='Escape')dismiss(true);
  else if(e.code==='ArrowDown'||e.code==='ArrowUp')buttons[(i+(e.code==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus();
  else return;
  e.preventDefault();e.stopImmediatePropagation();
 },{capture:true});
 document.documentElement.append(host);
 setupDock();
 globalThis.__quadClose=close;
 globalThis.__quadSync=sync;
 globalThis.__quadGetSources=()=>sources.slice();
 sources.forEach((source,i)=>make(source,i));
 if(!sameList&&Object.keys(restoredTiles).length)arrange();
 queuePersist();
 if(!extensionPage&&globalThis.chrome?.runtime?.onMessage){
  const onRemoved=message=>{
   if(message?.type==='source-closed'&&sources.some(s=>s.tabId===message.tabId))
    sync(sources.filter(s=>s.tabId!==message.tabId));
  };
  chrome.runtime.onMessage.addListener(onRemoved);
  state.signal.addEventListener('abort',()=>chrome.runtime.onMessage.removeListener(onRemoved));
 }
 listen(window,'resize',()=>{
  if(!solo&&!manualLayout&&!dragging&&!tiles.some(t=>t.maximized)&&['wide','portrait','square'].includes(layoutMode))arrange();
 });
 listen(document,'visibilitychange',()=>{if(document.hidden)persist()});
 listen(document,'fullscreenchange',()=>{
  const active=document.fullscreenElement===host;
  if(!active)leaveSolo(false);
  setGlyph(full,active?'exit':'full',active?'退出全屏':'全屏');positionDock();wake();
 });
 listen(wall,'pointermove',wake);
 listen(wall,'pointerdown',e=>{
  if(e.pointerType==='touch')all(t=>t.el.classList.toggle('touch',t.el.contains(e.target)));
  wake();
 },{capture:true});
 listen(wall,'pointerdown',()=>{dragging=true;wake()});
 const up=()=>{dragging=false;all(t=>t.scrolling=false);wake()};
 listen(window,'pointerup',up);listen(window,'pointercancel',up);listen(window,'blur',up);
 listen(window,'keydown',e=>{
  if(panel)return;
  if(solo&&e.code==='Escape'){e.preventDefault();leaveSolo();return}
  const target=root.activeElement||e.target;
  if(e.altKey||e.ctrlKey||e.metaKey||target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName))return;
  if(e.code==='Space'&&target?.tagName==='BUTTON'&&target.matches(':focus-visible')&&!e.shiftKey)return;
  const action=Object.keys(keys).find(k=>keys[k]&&keys[k]===e.code);
  if(!action)return;
  e.preventDefault();e.stopImmediatePropagation();wake();
  if(action==='full'){if(!e.repeat)full.click();return}
  const hovered=solo?.tile||tiles.find(t=>t.el.matches(':hover'));
  const selected=hovered&&!e.shiftKey?[hovered]:tiles.filter(available);
  if(action==='toggle'){if(!e.repeat)selected.forEach(selected.some(t=>available(t)&&!paused(t))?pause:play)}
  else selected.forEach(t=>skip(t,action==='back'?-settings.seekSeconds:settings.seekSeconds))
 },{capture:true});
 listen(window,'pagehide',close);
 interval=setInterval(()=>{all(t=>{detect(t);update(t)});renderStatus()},250);
 refreshBar();wake();dockWake();return true;
};
