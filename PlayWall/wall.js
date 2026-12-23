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
 :host{font-family:"MiSans-Medium","MiSans Medium","MiSans","Microsoft YaHei UI","Noto Sans CJK SC",sans-serif}
 .wall{position:absolute;inset:0;z-index:2147483647;background:#08090b;overflow:clip;font:14px/1.45 "MiSans-Medium","MiSans Medium","MiSans","Microsoft YaHei UI",sans-serif;color:#f5f7fa;direction:ltr;text-align:left;isolation:isolate}
 section{position:absolute;overflow:hidden;isolation:isolate;background:#08090b;border:1px solid #ffffff10;box-shadow:0 8px 24px #000b;touch-action:none}
 section:hover{border-color:#ff4d6d66;box-shadow:0 12px 32px #000d,0 0 0 1px #ff4d6d24}
 .media,video,iframe{display:block;position:absolute;inset:0;width:100%;height:100%;border:0}
 .top,.tools,.meta,.notice,.resize{position:absolute;z-index:3}
 .top{z-index:2147483646;display:flex;align-items:center;gap:5px;background:#0c0e12f2;border:1px solid #ffffff1c;box-shadow:0 12px 40px #0009;padding:6px;border-radius:15px;backdrop-filter:blur(24px) saturate(140%);max-width:calc(100% - 24px);max-height:calc(100% - 24px);overflow:auto;flex-wrap:wrap;justify-content:center;width:max-content;transition:opacity .16s ease,visibility .16s}
 .top.dock-collapsed{opacity:0;visibility:hidden;pointer-events:none}
 .top.side{width:248px}
 .top.side .dock-group{margin:0;padding:0;justify-content:center;width:100%}
 .top.side .dock-group::before{display:none}
 .top::before{content:"";position:absolute;inset:1px;border-radius:inherit;pointer-events:none;background:linear-gradient(135deg,#ffffff08,transparent 42%)}
 .wall .dock-brand{position:absolute;z-index:2147483647;display:grid;place-items:center;width:44px;height:44px;border:3px solid #16161b;padding:0 0 0 2px;border-radius:50%;background:linear-gradient(145deg,#ff5574,#d71940);color:white;box-shadow:0 4px 14px #0008,0 0 0 1px #ffffff35;font-size:16px;transform:none}
 .wall .dock-brand:hover{box-shadow:0 4px 20px #df163f66,0 0 0 1px #ff7894}
 .wall .dock-brand,.dock-brand .mark{transition:transform .18s ease-out,box-shadow .18s}
 .dock-brand .mark{pointer-events:none;line-height:1}
 .wall .dock-brand[aria-expanded="false"]{transform:translate(var(--tuck-x),var(--tuck-y));box-shadow:0 2px 8px #0007}
 .dock-brand[aria-expanded="false"] .mark{transform:translate(calc(var(--tuck-x) * -.34),calc(var(--tuck-y) * -.34)) scale(.72)}
 /* Keep the pointer over the control as the ball slides away from the edge. */
 .dock-brand[aria-expanded="true"]:not(.moving)::after{content:"";position:absolute;inset:-3px;transform:translate(calc(var(--tuck-x) * .45),calc(var(--tuck-y) * .45))}
 .wall .dock-brand.moving,.dock-brand.moving .mark{transition:none}
 @media(prefers-reduced-motion:reduce){.wall .dock-brand,.dock-brand .mark,.wall .top{transition:none}}
 .dock-label{position:relative;display:flex;gap:7px;align-items:center;min-height:30px;padding:0 6px;font:600 11px/1.3 "MiSans",sans-serif;letter-spacing:.07em;color:#d1d4dc}
 .dock-label::before{content:"";width:10px;height:16px;background:radial-gradient(circle,#adb2be 1.2px,transparent 1.5px) center/5px 5px}
 .wall .dock-brand,.dock-label{cursor:grab;touch-action:none;user-select:none}
 .wall .moving,.wall .moving .dock-label{cursor:grabbing}
 .wall .moving{box-shadow:0 0 0 2px #ff4d6d80,0 8px 26px #0009}
 .dock-guide{position:absolute;z-index:2147483647;pointer-events:none;background:#ff5b78;border-radius:3px;box-shadow:0 0 10px #ff3158aa}
 .dock-label:hover{color:#fff;background:#ffffff0d;border-radius:7px}
 .dock-group{display:flex;align-items:center;gap:5px;position:relative;flex-wrap:wrap;justify-content:center}
 .dock-group+.dock-group{margin-left:6px;padding-left:11px}
 .dock-group+.dock-group::before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:1px;background:#ffffff14}
 .top button{position:relative;background:#17191e;color:#e8ebf0;border:1px solid #ffffff0d;border-radius:9px;box-shadow:none;padding:6px 9px;font-size:12px;transition:background .16s,transform .16s,border-color .16s}
 .top button:hover{background:#24272f;border-color:#ff4d6d66;transform:translateY(-1px)}
 .top button.primary{background:linear-gradient(135deg,#ff3b5c,#db153b);color:#fff;border-color:#ff7188;font-weight:700;box-shadow:0 7px 18px #e0193d44}
 .top button.primary:hover{background:linear-gradient(135deg,#ff5974,#ed234b)}
 .meta{left:8px;top:8px;display:flex;align-items:center;gap:3px;background:#0c0e12d9;padding:4px;border:1px solid #ffffff14;border-radius:10px;cursor:move;backdrop-filter:blur(16px)}
 .meta button{cursor:pointer}
 .resize{right:0;bottom:0;width:19px;height:19px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 38%,#ff4d6d 40%,#ff4d6d 52%,transparent 54%,transparent 65%,#ff4d6d 67%,#ff4d6d 79%,transparent 81%);opacity:.22}
 section:hover .resize{opacity:.95}
 .num{font:bold 12px monospace;color:#ff5c78;padding:0 6px}
 .source-title{min-width:0;max-width:clamp(80px,20vw,240px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#f3f5f8;font-size:12px}
 .tools{bottom:0;left:0;right:0;flex-direction:column;align-items:stretch;background:linear-gradient(transparent,#000d 35%,#000 100%);padding:32px 14px 12px}
 .line{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
 button{border:0;background:#251e22;font:inherit;color:inherit;border-radius:8px;cursor:pointer;white-space:nowrap;padding:6px 10px;outline-offset:2px;transition:background .16s,transform .16s}
 button:hover{background:#48202b;transform:translateY(-1px)}button:focus-visible{outline:2px solid #ff405d}
 .primary{background:#e31a40;color:#fff;font-weight:700}.primary:hover{background:#ff3157}
 input{margin:0;cursor:pointer;height:18px;accent-color:#f12649;width:100%}
 input:disabled{opacity:.4;cursor:default}
 .vol{width:clamp(46px,6vw,106px)}
 .clock{margin-right:auto;font:13px Consolas,monospace;color:#f7dfe4;white-space:nowrap}
 .notice{top:50%;left:50%;transform:translate(-50%,-50%);max-width:90%;width:max-content;text-align:center;background:#111318ee;color:#fff;border:1px solid #ffffff1c;border-radius:12px;padding:12px 18px;box-shadow:0 16px 34px #000b;backdrop-filter:blur(18px);pointer-events:none}
 .off{display:none!important}
 .sleep .meta,.sleep .tools,.sleep section:hover .resize,.wall:not(.sleep) section:not(:hover) .tools,.wall:not(.sleep) section:not(:hover) .meta{opacity:0;pointer-events:none}
 .sleep{cursor:none}.meta,.tools{transition:opacity .18s}
 section.web .tools{display:none}section.web .meta{top:auto;bottom:10px;opacity:1;pointer-events:auto}
 .blank{display:grid;place-items:center;background:#0b0b0f;color:#8a7880}
 .drop-target{border-color:#ff4264!important;box-shadow:0 0 0 2px #ff426466,0 12px 32px #000d!important}
 .status-panel{position:absolute;z-index:2147483645;width:min(360px,calc(100vw - 28px));max-height:70vh;overflow:auto;background:#101216f5;border:1px solid #ffffff18;border-radius:13px;padding:12px;box-shadow:0 18px 50px #000b;backdrop-filter:blur(20px)}
 .status-panel h3{margin:0 0 8px;font-size:13px}.status-row{display:flex;gap:8px;align-items:center;border-top:1px solid #ffffff0d;padding:8px 0;font-size:12px}.status-row b{color:#ff6b87;min-width:24px}.status-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.status-ok{color:#75dda9}.status-warn{color:#ffc86b}.status-error{color:#ff8ca0}
 .meta{max-width:calc(100% - 16px);flex-wrap:wrap}.meta button{padding:3px 6px;font-size:12px}
 .status-row{display:grid;grid-template-columns:22px minmax(0,1fr) auto}
 .status-row small{grid-column:2/-1;color:#c9cbd1;font-size:12px}
 .status-panel,.top{cursor:default}
 .wall .meta:focus-within,.wall .tools:focus-within{opacity:1!important;pointer-events:auto!important}
 .maximized{border:0!important;box-shadow:none!important}
 @media(max-width:1100px){button{font-size:12px;padding:5px 7px}.tools{padding:22px 6px 6px}.clock{font-size:11px}.meta{top:56px;left:6px}.source-title{max-width:34vw}}
 `);
 const wall=put(root,'div','wall'),tiles=[];
 const brand=button(wall,'',dockWake,'拖动小球停靠到四边，点击展开控制条');
 brand.className='dock-brand';
 brand.setAttribute('aria-label','PlayWall 播放控制');
 put(brand,'span','mark','▶');
 const top=put(wall,'div','top'),statusPanel=put(wall,'div','status-panel off');
 const grip=put(top,'span','dock-label','PLAYWALL');
 const dockGuide=put(wall,'div','dock-guide off');
 grip.title='拖动控制条，双击恢复跟随小球';
 const layoutNames={relative:'相对位置',grid:'监控墙',wide:'横屏优先',portrait:'竖屏优先',square:'方形优先'};
 const keys={toggle:'Space',back:'ArrowLeft',forward:'ArrowRight',full:'KeyF',...settings.keys};
 const restoredTiles=saved.tiles||{};
 const sameList=Object.keys(restoredTiles).length===sources.length&&sources.every(s=>restoredTiles[s.token]);
 let manualLayout=sameList&&!!saved.manualLayout;
 let closed=false,fill=saved.fill??(settings.defaultFit!=='contain'),layoutMode=saved.layout||settings.layout;
 let sleep,interval,dockTimer,dragging=false,persistTimer,lastSnapshot='',statusSignature='',saveError=false;
 const state=new AbortController();
 const listen=(target,event,cb,opts={})=>target.addEventListener(event,cb,{...opts,signal:state.signal});
 const preset=(n,mode=layoutMode)=>{
  if(!n)return [];
  if(mode!=='relative'){
   const ratio={wide:16/9,portrait:9/16,square:1}[mode];
   const aspect=wall.clientWidth&&wall.clientHeight?wall.clientWidth/wall.clientHeight:innerWidth/innerHeight;
   let cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),w=100/cols,h=100/rows;
   if(ratio){
    // Fit equal, exact-aspect cells, maximizing the area of each one.
    let largest=0;
    for(let c=1;c<=n;c++){
     const r=Math.ceil(n/c),width=Math.min(100/c,100/r*ratio/aspect);
     if(width>largest){largest=w=width;h=w*aspect/ratio;cols=c;rows=r}
    }
   }
   return Array.from({length:n},(_,i)=>{
    const row=Math.floor(i/cols),count=ratio?Math.min(cols,n-row*cols):cols;
    return {x:(100-count*w)/2+i%cols*w,y:(100-rows*h)/2+row*h,w,h};
   });
  }
  if(n===1)return [{x:0,y:0,w:100,h:100}];
  if(n===2)return [{x:0,y:0,w:50,h:100},{x:50,y:0,w:50,h:100}];
  if(n===3)return [{x:0,y:0,w:50,h:50},{x:50,y:0,w:50,h:50},{x:25,y:50,w:50,h:50}];
  if(n===4)return [0,1,2,3].map(i=>({x:i%2*50,y:Math.floor(i/2)*50,w:50,h:50}));
  if(n===5)return [0,1,2,3,4].map(i=>i<3?({x:i*100/3,y:0,w:100/3,h:50}):({x:(i-3)*50,y:50,w:50,h:50}));
  const a=[];for(let i=0;i<n;i++)a.push({x:i%3*100/3,y:Math.floor(i/3)*50,w:100/3,h:50});return a;
 };
 function setBox(t,b){
  t.box={...b};
  Object.assign(t.el.style,{left:b.x+'%',top:b.y+'%',width:b.w+'%',height:b.h+'%',zIndex:t.z});
 }
 function arrange(reset=false){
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
   setBox(t,slots[best?.[i]??i]);
  });
  queuePersist();
 }
 function front(t){if(!t)return;t.z=1+Math.max(0,...tiles.map(x=>x.z||1));t.el.style.zIndex=t.z;queuePersist();}
 function maximize(t){if(!t)return;if(t.maximized){t.maximized=false;t.el.classList.remove('maximized');setBox(t,t.before||{x:0,y:0,w:100,h:100});}else{t.before={...t.box};t.maximized=true;t.el.classList.add('maximized');front(t);setBox(t,{x:0,y:0,w:100,h:100});}wake();}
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
  setBox(t,target.box);setBox(target,original);
  front(t);tip(t,'已交换视频位置，自动排布会保留这个顺序',1500);return true;
 }
 function beginAdjust(t,e,resize=false){
  if(t.maximized||e.button!==0||e.target.closest('button,input,.tools'))return;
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
  top.classList.toggle('side',!!vertical);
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
  if(!statusPanel.classList.contains('off')){
   const panel=dockArea(statusPanel);
   const start={x:pos.x+r.width-panel.width,y:pos.y+r.height+gap};
   place(statusPanel,avoid(start,panel,{...pos,width:r.width,height:r.height}));
  }
 }
 function dockWake(){
  clearTimeout(dockTimer);
  top.classList.remove('dock-collapsed');
  brand.setAttribute('aria-expanded','true');
  if(settings.autoHideMs>0&&!moving)dockTimer=setTimeout(()=>{
   if(moving||top.matches(':hover')||brand.matches(':hover,:focus-visible')||top.querySelector(':focus-visible'))return;
   top.classList.add('dock-collapsed');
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
   for(const el of [wall,top,statusPanel])observer.observe(el);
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
    time:v?.currentTime??t.restored?.time??t.source.time,
    volume:v?.volume??t.restored?.volume??t.source.volume,
    muted:v?.muted??t.restored?.muted??t.source.muted,
    paused:v?.paused??t.restored?.paused??true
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
  stream:'检测到实时媒体流，请使用原网站播放器。',
  iframe:'发现无法读取的内嵌网页，请在原标签页操作播放器。',
  missing:'未找到视频。请先在来源页播放，再更新视频。',
  unknown:'暂未取得可用地址，请在来源页播放后更新。',
  failed:'直连视频加载失败，地址可能失效，请回到来源页更新。'
 };
 function statusText(t){
  if(t.status==='error')return ['无法直控','status-error',t.reason||'请返回原标签页播放。'];
  if(t.web)return ['原网页模式','status-warn',t.reason];
  if(!t.initialized)return ['加载中','status-warn','正在读取视频信息'];
  if(t.playError)return ['播放受阻','status-error',t.playError];
  return [t.v.paused?'可控 · 已暂停':'可控 · 播放中','status-ok',''];
 }
 function renderStatus(){
  if(statusPanel.classList.contains('off'))return;
  const rows=tiles.map(t=>[t.title.textContent,...statusText(t)]);
  const signature=JSON.stringify([rows,saveError]);
  if(signature===statusSignature)return;
  statusSignature=signature;statusPanel.replaceChildren();
  put(statusPanel,'h3','','视频状态');
  if(saveError)put(statusPanel,'div','status-error','本次进度保存失败');
  rows.forEach(([title,text,style,detail],i)=>{
   const row=put(statusPanel,'div','status-row');
   put(row,'b','','0'+(i+1));put(row,'span','',title).title=title;
   put(row,'span',style,text);
   if(detail)put(row,'small','',detail);
  });
 }
 function available(t){return t.v&&!t.web}
 function play(t){
  if(!available(t))return tip(t,'请在这格的原网页中播放');
  const v=t.v;tip(t,'');
  t.playError='';
  v.play().catch(e=>{
   if(v!==t.v||e.name==='AbortError')return;
   t.playError=e.name==='NotAllowedError'?'浏览器限制自动播放，请点击播放。':'播放失败，请检查原网页。';
   tip(t,t.playError);renderStatus();
  });
 }
 function pause(t){if(available(t))t.v.pause()}
 function seek(t,pos){
  if(!available(t))return;
  const v=t.v;let low=0,high=v.duration;
  if(!Number.isFinite(high)&&v.seekable.length){low=v.seekable.start(0);high=v.seekable.end(v.seekable.length-1)}
  if(!Number.isFinite(high)||high<=0)return tip(t,'暂时不能跳转，可能是直播或尚未加载');
  try{v.currentTime=Math.min(high,Math.max(low,pos))}catch{tip(t,'此视频不支持跳转')}
 }
 function skip(t,n){if(available(t))seek(t,t.v.currentTime+n)}
 function toggle(t){if(available(t))t.v.paused?play(t):pause(t)}
 function update(t){
  const v=t.v;if(!available(t))return;
  t.pp.textContent=v.paused?'播放':'暂停';t.mute.textContent=v.muted||!v.volume?'开声':'静音';
  t.vol.value=v.muted?0:v.volume;
  t.clock.textContent=format(v.currentTime)+' / '+format(v.duration);
  t.seek.disabled=!Number.isFinite(v.duration)||v.duration<=0;
  if(!t.scrolling)t.seek.value=t.seek.disabled?0:v.currentTime/v.duration*1000;
  if(!v.paused)queuePersist();
 }
 function fit(t){
  if(!available(t))return;
  const use=t.fill===undefined?fill:t.fill;
  force(t.v,{'object-fit':use?'cover':'contain','object-position':'center'});
  queuePersist();
  if(t.ratio)t.ratio.textContent=use?'完整画面':'铺满';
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
  if(t.restore){t.restore();t.restore=null}
  t.v=null;
 }
 function frameMode(t,manual=false){
  if(t.v&&t.initialized)t.restored={time:t.v.currentTime,volume:t.v.volume,muted:t.v.muted,paused:t.v.paused};
  if(t.v&&!t.frame){t.v.pause();t.v.removeAttribute('src');t.v.load()}
  release(t);t.initialized=false;t.web=true;t.manual=manual;t.status='web';t.el.classList.add('web');t.switcher.textContent=extensionPage?'回原标签页':'提取视频';
  t.attempt=0;
  if(!t.frame){
   t.media.replaceChildren();
   const f=t.frame=put(t.media,'iframe');f.allow='autoplay; fullscreen';f.title='原视频网页';f.src=t.source.page;
  }
  if(!manual&&t.source.reason==='direct')t.status='error';
  t.reason=manual?'请直接使用网页播放器。':reasons[t.source.reason]||reasons.failed;
  tip(t,t.reason,3500);renderStatus();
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
  t.el.addEventListener('dblclick',e=>{if(!e.target.closest('button,input'))maximize(t)});
  const layer=button(meta,'置顶',()=>front(t),'置顶该视频');layer.style.padding='3px 6px';
  button(meta,'关闭',()=>removeTile(t),'关闭此视频').style.padding='3px 6px';
  t.switcher=button(meta,'原网页',()=>{
   if(extensionPage&&t.web){
    chrome.tabs.update(t.source.tabId,{active:true}).catch(()=>tip(t,'来源标签页已关闭。'));
    return;
   }
   if(!t.web)frameMode(t,true);else{t.manual=false;t.attempt=0;detect(t);if(!t.v)tip(t,'请先在原网页播放视频。如果仍无法识别，请使用网页自带控件。')}
  });
  const tool=t.tool=put(el,'div','tools');t.seek=range(tool,1000,1,'播放进度');
  t.seek.oninput=()=>{if(available(t)&&Number.isFinite(t.v.duration))seek(t,t.seek.value/1000*t.v.duration)};
  t.seek.onpointerdown=()=>t.scrolling=true;
  const line=put(tool,'div','line');t.pp=button(line,'播放',()=>toggle(t));t.pp.className='primary';
  button(line,'−'+settings.seekSeconds+' 秒',()=>skip(t,-settings.seekSeconds));button(line,'+'+settings.seekSeconds+' 秒',()=>skip(t,settings.seekSeconds));
  t.clock=put(line,'span','clock','00:00 / --:--');
  t.mute=button(line,'静音',()=>{if(available(t)){if(t.v.muted||!t.v.volume){t.v.muted=false;if(!t.v.volume)t.v.volume=.4}else t.v.muted=true;update(t)}});
  t.ratio=button(line,'完整画面',()=>{t.fill=!t.fill;fit(t)},'切换本格画面比例');
  t.vol=range(line,1,.01,'音量');t.vol.className='vol';
  t.vol.oninput=()=>{if(available(t)){t.v.volume=Number(t.vol.value);t.v.muted=!t.v.volume}};
  t.note=put(el,'div','notice off');
  const handle=put(el,'div','resize');handle.addEventListener('pointerdown',e=>beginAdjust(t,e,true));
  t.media.onclick=()=>{if(!(performance.now()<t.ignoreClickUntil))toggle(t)};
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
   if(extensionPage)document.body.textContent='暂无视频。在同一浏览器窗口打开视频网页，点击 PlayWall 加入。';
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
   if(t){t.source=source;t.title.textContent=source.title||new URL(source.page).hostname}
   else{make(source,i);changed=true}
  }
  tiles.sort((a,b)=>sources.indexOf(a.source)-sources.indexOf(b.source));
  tiles.forEach((t,i)=>t.number.textContent='0'+(i+1));
  if(changed)arrange();
  renderStatus();wake();return true;
 }
 function cycleLayout(){const modes=['relative','grid','wide','portrait','square'],i=modes.indexOf(layoutMode),next=modes[(i+1)%modes.length];layoutMode=next;layoutBtn.textContent='布局 · '+layoutNames[next];arrange()}
 function toggleStatus(){statusPanel.classList.toggle('off');renderStatus();positionDock();wake()}
 function close(){
  if(closed)return;closed=true;clearInterval(interval);clearTimeout(sleep);clearTimeout(dockTimer);persist();state.abort();
  if(document.fullscreenElement===host)document.exitFullscreen().catch(()=>{});
  tiles.forEach(dispose);
  host.remove();delete globalThis.__quadClose;delete globalThis.__quadSync;delete globalThis.__quadGetSources;
 }
 const all=fn=>tiles.forEach(fn);
 const group=cl=>put(top,'div','dock-group '+cl);
 const layoutGroup=group('layout-group');
 const layoutBtn=button(layoutGroup,'布局 · '+(layoutNames[layoutMode]||layoutMode),cycleLayout,'切换布局预设');
 button(layoutGroup,'自动排布',()=>arrange(),'按当前相对位置无叠加排布').className='primary';
 const playbackGroup=group('playback-group');
 button(playbackGroup,'全部播放',()=>all(play));
 button(playbackGroup,'全部暂停',()=>all(pause));
 const seekGroup=group('seek-group');
 button(seekGroup,'全部 −'+settings.seekSeconds+' 秒',()=>all(t=>skip(t,-settings.seekSeconds)));
 button(seekGroup,'全部 +'+settings.seekSeconds+' 秒',()=>all(t=>skip(t,settings.seekSeconds)));
 const viewGroup=group('view-group');
 button(viewGroup,'全部开声',()=>all(t=>{if(available(t)){t.v.muted=false;if(!t.v.volume)t.v.volume=.4}}));
 const fitBtn=button(viewGroup,fill?'完整画面':'铺满',()=>{
  fill=!fill;
  all(t=>{t.fill=fill;fit(t)});
  fitBtn.textContent=fill?'完整画面':'铺满';
});
 const full=button(viewGroup,'全屏',async()=>{
  try{if(document.fullscreenElement===host)await document.exitFullscreen();else await host.requestFullscreen({navigationUI:'hide'})}catch{tip(tiles[0],'全屏未成功，可以按 F11')}
 });
 const actionGroup=group('action-group');
 button(actionGroup,'状态',toggleStatus,'查看视频控制状态');
 button(actionGroup,'重置布局',()=>{
  layoutMode=settings.layout;layoutBtn.textContent='布局 · '+layoutNames[layoutMode];arrange(true);
 },'按默认布局和列表顺序排布');
 button(actionGroup,'关闭',()=>{close();if(extensionPage)window.close()});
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
  if(!manualLayout&&!dragging&&!tiles.some(t=>t.maximized)&&['wide','portrait','square'].includes(layoutMode))arrange();
 });
 listen(document,'visibilitychange',()=>{if(document.hidden)persist()});
 listen(document,'fullscreenchange',()=>{full.textContent=document.fullscreenElement===host?'退出全屏':'全屏';positionDock();wake()});
 listen(wall,'pointermove',wake);
 listen(wall,'pointerdown',()=>{dragging=true;wake()});
 const up=()=>{dragging=false;all(t=>t.scrolling=false);wake()};
 listen(window,'pointerup',up);listen(window,'pointercancel',up);listen(window,'blur',up);
 listen(window,'keydown',e=>{
  const target=root.activeElement||e.target;
  if(e.altKey||e.ctrlKey||e.metaKey||target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName))return;
  if(e.code==='Space'&&target?.tagName==='BUTTON'&&target.matches(':focus-visible')&&!e.shiftKey)return;
  const action=Object.keys(keys).find(k=>keys[k]&&keys[k]===e.code);
  if(!action)return;
  e.preventDefault();e.stopImmediatePropagation();wake();
  if(action==='full'){if(!e.repeat)full.click();return}
  const hovered=tiles.find(t=>t.el.matches(':hover'));
  const selected=hovered&&!e.shiftKey?[hovered]:tiles.filter(available);
  if(action==='toggle'){if(!e.repeat)selected.forEach(selected.some(t=>available(t)&&!t.v.paused)?pause:play)}
  else selected.forEach(t=>skip(t,action==='back'?-settings.seekSeconds:settings.seekSeconds))
 },{capture:true});
 listen(window,'pagehide',close);
 interval=setInterval(()=>{all(t=>{detect(t);update(t)});renderStatus()},250);
 wake();dockWake();return true;
};
