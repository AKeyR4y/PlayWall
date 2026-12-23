'use strict';
globalThis.__quadStart=function(sources){
 const extensionPage=location.protocol==='chrome-extension:';
 const options=arguments[1]||{},settings={layout:'relative',defaultFit:'cover',autoHideMs:1500,seekSeconds:10,...(options.settings||{})},saved=options.saved||{};
 if(globalThis.__quadClose||!Array.isArray(sources)||!sources.length||sources.length>12||(!extensionPage&&sources.some(x=>new URL(x.page).origin!==location.origin)))return false;
 const host=document.createElement('div'),root=host.attachShadow({mode:'closed'});
 const put=(parent,tag,cl='',txt='')=>{const e=document.createElement(tag);e.className=cl;e.textContent=txt;parent.append(e);return e};
 const button=(parent,text,fn,title=text)=>{const e=put(parent,'button','',text);e.type='button';e.title=title;e.onclick=fn;return e};
 const range=(parent,max,step,label)=>{const e=put(parent,'input');e.type='range';e.min=0;e.max=max;e.step=step;e.title=label;e.setAttribute('aria-label',label);return e};
 const force=(el,props)=>{for(const [k,v] of Object.entries(props))el.style.setProperty(k,v,'important')};
 force(host,{all:'initial',display:'block',position:'fixed',inset:'0',margin:'0',padding:'0',border:'none',width:'100vw',height:'100vh','z-index':'2147483647',background:'#000','color-scheme':'dark'});
 put(root,'style','',`
 *{box-sizing:border-box}
 :host{font-family:"MiSans-Medium","MiSans Medium","MiSans","Microsoft YaHei UI","Noto Sans CJK SC",sans-serif}
 .wall{position:absolute;inset:0;z-index:2147483647;background:#08090b;overflow:hidden;font:14px/1.45 "MiSans-Medium","MiSans Medium","MiSans","Microsoft YaHei UI",sans-serif;color:#f5f7fa;direction:ltr;text-align:left;isolation:isolate}
 section{position:absolute;overflow:hidden;isolation:isolate;background:#08090b;border:1px solid #ffffff10;box-shadow:0 8px 24px #000b;touch-action:none}
 section:hover{border-color:#ff4d6d66;box-shadow:0 12px 32px #000d,0 0 0 1px #ff4d6d24}
 .media,video,iframe{display:block;position:absolute;inset:0;width:100%;height:100%;border:0}
 .top,.tools,.meta,.notice,.resize{position:absolute;z-index:3}
 .top{position:fixed!important;z-index:2147483647!important;top:14px;right:14px;left:auto;transform:none;display:flex;align-items:center;gap:5px;background:#0c0e12e8;border:1px solid #ffffff16;box-shadow:0 18px 46px #000b,0 0 0 1px #ff4d6d0e;padding:6px;border-radius:16px;backdrop-filter:blur(24px) saturate(140%);max-width:calc(100vw - 28px);flex-wrap:wrap;justify-content:center;width:max-content;transition:top .28s ease,right .28s ease,transform .28s ease,width .28s ease,height .28s ease,border-radius .28s ease,opacity .18s ease}
 .top::before{content:"";position:absolute;inset:1px;border-radius:inherit;pointer-events:none;background:linear-gradient(135deg,#ffffff08,transparent 42%)}
 .dock-brand{position:relative;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:11px;background:linear-gradient(145deg,#ff5574,#d71940);color:#fff;box-shadow:0 7px 18px #df163f55,0 0 0 4px #ff4d6d12;font-size:17px;flex:0 0 auto}
 .dock-brand::after{content:"";position:absolute;width:8px;height:8px;right:7px;top:7px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff}
 .dock-label{font-weight:700;letter-spacing:.045em;color:#fff;padding:0 5px 0 2px;white-space:nowrap}
 .dock-group{display:flex;align-items:center;gap:5px;position:relative}
 .dock-group+.dock-group{margin-left:6px;padding-left:11px}
 .dock-group+.dock-group::before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:1px;background:#ffffff14}
 .top button{position:relative;background:#17191e;color:#e8ebf0;border:1px solid #ffffff0d;border-radius:9px;box-shadow:none;padding:6px 9px;font-size:12px;transition:background .16s,transform .16s,border-color .16s}
 .top button:hover{background:#24272f;border-color:#ff4d6d66;transform:translateY(-1px)}
 .top button.primary{background:linear-gradient(135deg,#ff3b5c,#db153b);color:#fff;border-color:#ff7188;font-weight:700;box-shadow:0 7px 18px #e0193d44}
 .top button.primary:hover{background:linear-gradient(135deg,#ff5974,#ed234b)}
 .top.dock-collapsed{top:50%;right:14px;transform:translateY(-50%);width:48px;height:48px;padding:4px;border-radius:50%;overflow:visible;gap:0}
 .top.dock-collapsed:hover{right:14px;width:max-content;height:auto;border-radius:16px;padding:6px;transform:translateY(-50%)}
 .top.dock-collapsed>*:not(.dock-brand){display:none}
 .top.dock-collapsed:hover>*:not(.dock-brand){display:initial}
 .top.dock-collapsed:hover .dock-group{display:flex}
 .top.dock-collapsed .dock-brand{width:40px;height:40px;border-radius:50%;font-size:18px;box-shadow:0 8px 24px #e0193d66,0 0 0 4px #ff4d6d18}
 .top.dock-collapsed:hover .dock-brand{width:36px;height:36px;border-radius:11px}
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
 .status-panel{position:fixed;z-index:2147483647;top:78px;right:14px;width:min(360px,calc(100vw - 28px));max-height:70vh;overflow:auto;background:#101216f5;border:1px solid #ffffff18;border-radius:13px;padding:12px;box-shadow:0 18px 50px #000b;backdrop-filter:blur(20px)}
 .status-panel h3{margin:0 0 8px;font-size:13px}.status-row{display:flex;gap:8px;align-items:center;border-top:1px solid #ffffff0d;padding:8px 0;font-size:12px}.status-row b{color:#ff6b87;min-width:24px}.status-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.status-ok{color:#75dda9}.status-warn{color:#ffc86b}.status-error{color:#ff8ca0}
 .maximized{border:0!important;box-shadow:none!important}
 @media(max-width:1100px){button{font-size:12px;padding:5px 7px}.tools{padding:22px 6px 6px}.clock{font-size:11px}.meta{top:56px;left:6px}.source-title{max-width:34vw}.top{right:12px;top:12px;max-width:calc(100vw - 24px)}.top.dock-collapsed{right:12px}.top.dock-collapsed:hover{right:12px}}
 `);
 const wall=put(root,'div','wall'),top=put(wall,'div','top'),statusHost=put(wall,'div','status-panel off'),tiles=[];
 statusPanel=statusHost;
 const brand=put(top,'div','dock-brand','▶');brand.title='PlayWall 播放器控制';
 const label=put(top,'span','dock-label','PLAYWALL');
 let closed=false,fill=settings.defaultFit!=='contain',layoutMode=settings.layout||'relative',sleep,interval,dockTimer,dragging=false,persistTimer,statusPanel;
 const state=new AbortController();
 const listen=(target,event,cb,opts={})=>target.addEventListener(event,cb,{...opts,signal:state.signal});
 const preset=(n,mode=layoutMode)=>{
  if(mode==='wide'){
   const cols=n<=4?n:Math.ceil(n/2),rows=Math.ceil(n/cols),a=[];for(let i=0;i<n;i++)a.push({x:i%cols*100/cols,y:Math.floor(i/cols)*100/rows,w:100/cols,h:100/rows});return a;
  }
  if(mode==='portrait'){
   const cols=Math.min(2,n),rows=Math.ceil(n/cols),a=[];for(let i=0;i<n;i++)a.push({x:i%cols*100/cols,y:Math.floor(i/cols)*100/rows,w:100/cols,h:100/rows});return a;
  }
  if(mode==='square'){
   const cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),a=[];for(let i=0;i<n;i++)a.push({x:i%cols*100/cols,y:Math.floor(i/cols)*100/rows,w:100/cols,h:100/rows});return a;
  }
  if(n===1)return [{x:0,y:0,w:100,h:100}];
  if(n===2)return [{x:0,y:0,w:50,h:100},{x:50,y:0,w:50,h:100}];
  if(n===3)return [{x:0,y:0,w:50,h:50},{x:50,y:0,w:50,h:50},{x:25,y:50,w:50,h:50}];
  if(n===4)return [0,1,2,3].map(i=>({x:i%2*50,y:Math.floor(i/2)*50,w:50,h:50}));
  if(n===5)return [0,1,2,3,4].map(i=>i<3?({x:i*100/3,y:0,w:100/3,h:50}):({x:(i-3)*50,y:50,w:50,h:50}));
  const a=[];for(let i=0;i<n;i++)a.push({x:i%3*100/3,y:Math.floor(i/3)*50,w:100/3,h:50});return a;
 };
 function setBox(t,b){t.box={x:Math.max(-50,Math.min(100,b.x)),y:Math.max(-50,Math.min(100,b.y)),w:Math.max(5,Math.min(150,b.w)),h:Math.max(5,Math.min(150,b.h))};Object.assign(t.el.style,{left:t.box.x+'%',top:t.box.y+'%',width:t.box.w+'%',height:t.box.h+'%',zIndex:t.z||1});}
 function arrange(){
  const slots=preset(tiles.length,layoutMode),n=tiles.length;
  if(!n)return;
  const points=tiles.map(t=>({x:Math.max(0,Math.min(1,(t.box.x+t.box.w/2)/100)),y:Math.max(0,Math.min(1,(t.box.y+t.box.h/2)/100))}));
  const chosen=new Array(n),used=new Set();let bestCost=Infinity,best=null;
  const search=(i,cost)=>{
   if(cost>=bestCost)return;
   if(i===n){bestCost=cost;best=chosen.slice();return;}
   for(let j=0;j<n;j++)if(!used.has(j)){
    const sx=(slots[j].x+slots[j].w/2)/100,sy=(slots[j].y+slots[j].h/2)/100;
    used.add(j);chosen[i]=j;search(i+1,cost+(points[i].x-sx)**2+(points[i].y-sy)**2);used.delete(j);
   }
  };
  if(n<=8)search(0,0);
  else best=points.map(p=>{let pick=0,dist=Infinity;slots.forEach((s,j)=>{if(used.has(j))return;const d=(p.x-(s.x+s.w/2)/100)**2+(p.y-(s.y+s.h/2)/100)**2;if(d<dist){dist=d;pick=j}});used.add(pick);return pick});
  tiles.forEach((t,i)=>{t.maximized=false;t.el.classList.remove('maximized');setBox(t,slots[best?.[i]??i]||{x:0,y:0,w:100,h:100});});
  front(tiles[tiles.length-1]);
 }
 function front(t){if(!t)return;t.z=1+Math.max(0,...tiles.map(x=>x.z||1));t.el.style.zIndex=t.z;}
 function maximize(t){if(!t)return;if(t.maximized){t.maximized=false;t.el.classList.remove('maximized');setBox(t,t.before||{x:0,y:0,w:100,h:100});}else{t.before={...t.box};t.maximized=true;t.el.classList.add('maximized');front(t);setBox(t,{x:0,y:0,w:100,h:100});}wake();}
 function dropTarget(t,x,y){
  if(!t||t.maximized)return null;
  const own=t.el.getBoundingClientRect(),cx=(own.left+own.right)/2,cy=(own.top+own.bottom)/2;
  return tiles.find(other=>other!==t&&!other.maximized&&(()=>{const r=other.el.getBoundingClientRect();return cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom})())
   ||tiles.find(other=>other!==t&&!other.maximized&&(()=>{const r=other.el.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom})())
   ||null;
 }
 function markDropTarget(target){tiles.forEach(t=>t.el.classList.toggle('drop-target',t===target));}
 function swapAtDrop(t,target){
  markDropTarget(null);
  if(!t||!target)return false;
  const a={...t.box},b={...target.box};setBox(t,b);setBox(target,a);
  const ia=tiles.indexOf(t),ib=tiles.indexOf(target);
  if(ia>=0&&ib>=0)[tiles[ia],tiles[ib]]=[tiles[ib],tiles[ia]];
  front(t);tip(t,'已交换视频位置，自动排布会保留这个顺序',1500);return true;
 }
 function beginAdjust(t,e,resize=false){
  if(e.button!==0||e.target.closest('button,input'))return;
  e.preventDefault();e.stopPropagation();front(t);dragging=true;
  const sx=e.clientX,sy=e.clientY,b={...t.box},r=wall.getBoundingClientRect();let moved=false;
  const move=ev=>{const dx=(ev.clientX-sx)/r.width*100,dy=(ev.clientY-sy)/r.height*100;moved=moved||Math.abs(ev.clientX-sx)>4||Math.abs(ev.clientY-sy)>4;setBox(t,resize?{x:b.x,y:b.y,w:b.w+dx,h:b.h+dy}:{x:b.x+dx,y:b.y+dy,w:b.w,h:b.h});if(!resize)markDropTarget(moved?dropTarget(t,ev.clientX,ev.clientY):null);queuePersist();wake();};
  const end=ev=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);if(!resize&&moved)swapAtDrop(t,dropTarget(t,ev.clientX,ev.clientY));else markDropTarget(null);dragging=false;wake();};
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',end,{once:true});
 }
 function dockWake(){
  clearTimeout(dockTimer);top.classList.remove('dock-collapsed');
  if(settings.autoHideMs>0)dockTimer=setTimeout(()=>{if(!top.matches(':hover'))top.classList.add('dock-collapsed')},settings.autoHideMs);
 }
 function wake(){
  wall.classList.remove('sleep');clearTimeout(sleep);
  sleep=setTimeout(()=>{if(!dragging)wall.classList.add('sleep')},2200);
 }
 function tip(t,s,ms=2200){
  clearTimeout(t.timer);t.note.textContent=s;t.note.classList.toggle('off',!s);
  if(s&&ms)t.timer=setTimeout(()=>t.note.classList.add('off'),ms);
 }
 function format(x){
  if(!Number.isFinite(x))return '--:--';
  const n=Math.floor(Math.max(x,0)),pad=v=>String(v).padStart(2,'0');
  return (n>=3600?Math.floor(n/3600)+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60);
 }
 function stateKey(source){return String(source.tabId||source.page||'')}
 function queuePersist(){
  if(!extensionPage||!globalThis.chrome?.storage?.session)return;
  if(persistTimer)return;
  persistTimer=setTimeout(async()=>{persistTimer=null;try{const value={};tiles.forEach(t=>{if(!t.source)return;value[stateKey(t.source)]={box:{...t.box},time:t.v?.currentTime||t.source.time||0,volume:t.v?.volume??t.source.volume??.5,muted:!!t.v?.muted,paused:!!t.v?.paused,fill:t.fill}});await chrome.storage.session.set({playwallPlaybackState:value})}catch{}},400);
 }
 function statusText(t){if(t.web&&t.v)return ['可控制','status-ok'];if(t.web)return ['原网页模式','status-warn'];if(t.status==='error')return ['无法直接控制','status-error'];if(t.v)return [t.v.paused?'已暂停':'播放中','status-ok'];return ['加载中','status-warn']}
 function renderStatus(){if(!statusPanel)return;statusPanel.replaceChildren();put(statusPanel,'h3','', '视频状态');tiles.forEach((t,i)=>{const row=put(statusPanel,'div','status-row'),n=put(row,'b','',`0${i+1}`),name=put(row,'span','',t.source?.title||'未命名'),state=put(row,'span',statusText(t)[1],statusText(t)[0]);state.style.marginLeft='auto';state.style.flex='0 0 auto'});}
 function available(t){return t.v&&!t.web}
 function play(t){
  if(!available(t))return tip(t,'请在这格的原网页中播放');
  const v=t.v;tip(t,'');
  v.play().catch(e=>{if(v===t.v&&e.name!=='AbortError')tip(t,'无法播放，请点“原网页”检查播放器')});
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
  queuePersist();
 }
 function fit(t){
  if(!available(t))return;
  const use=t.fill===undefined?fill:t.fill;
  force(t.v,{'object-fit':use?'cover':'contain','object-position':'center'});
  if(t.ratio)t.ratio.textContent=use?'完整画面':'铺满';
}
 function initVideo(t,v){
  t.v=v;t.web=false;t.status='ready';t.el.classList.remove('web');t.switcher.textContent='原网页';t.tool.classList.remove('off');
  fit(t);tip(t,'');
  if(!t.initialized){
   t.initialized=true;
   try{const restored=saved[stateKey(t.source)],volume=restored?.volume??t.source.volume;v.volume=Math.min(1,Math.max(.05,volume));v.muted=restored?.muted??false;
    const time=restored?.time??t.source.time;if(time>0&&Number.isFinite(v.duration)&&time<v.duration)v.currentTime=time;
    if(restored?.paused===false)v.play().catch(()=>{});
   }catch{}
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
  if(t.v&&!t.frame){t.source.time=t.v.currentTime||t.source.time;t.v.pause();t.v.removeAttribute('src');t.v.load()}
  release(t);t.initialized=false;t.web=true;t.manual=manual;t.status='web';t.el.classList.add('web');t.switcher.textContent='提取视频';
  t.attempt=0;
  if(!t.frame){
   t.media.replaceChildren();
   const f=t.frame=put(t.media,'iframe');f.allow='autoplay; fullscreen';f.title='原视频网页';f.src=t.source.page;
  }
  const reason=t.source.reason;tip(t,manual?'可直接操作网页播放器，播放后点“提取视频”':reason==='drm'?'检测到 DRM 播放器，请使用原网页控件':reason==='blob'?'检测到 blob 视频，将尝试原网页模式':reason==='stream'?'检测到媒体流，将尝试原网页模式':'正在载入原网页，必要时请在格内点播放',3500);renderStatus();
 }
 function detect(t){
  if(!t.frame||t.manual)return;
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
  if(++t.attempt===24){t.status='error';tip(t,'未识别到可控视频。请在格内播放，或返回原标签页。',4200);renderStatus()}
 }
 function make(source,i){
  const el=put(wall,'section');
  if(!source){el.className='blank';el.textContent='未加入视频';return}
  const restored=saved[stateKey(source)],t={source,el,media:put(el,'div','media'),box:restored?.box||{x:0,y:0,w:100,h:100},z:i+1,fill:restored?.fill??fill,status:'loading'};tiles.push(t);
  setBox(t,t.box.x===0&&t.box.y===0&&t.box.w===100&&t.box.h===100?(preset(sources.length,layoutMode)[i]||t.box):t.box);
  const meta=put(el,'div','meta');put(meta,'span','num','0'+(i+1));put(meta,'span','source-title',source.title||new URL(source.page).hostname);
  t.el.addEventListener('pointerdown',e=>beginAdjust(t,e,false));
  t.el.addEventListener('dblclick',e=>{if(!e.target.closest('button,input'))maximize(t)});
  const layer=button(meta,'置顶',()=>front(t),'置顶该视频');layer.style.padding='3px 6px';
  button(meta,'关闭',()=>removeTile(t),'关闭此视频').style.padding='3px 6px';
  t.switcher=button(meta,'原网页',()=>{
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
  t.media.onclick=()=>toggle(t);
  if(!source.src||!/^https?:\/\//i.test(source.src)){frameMode(t);return}
  const v=t.v=put(t.media,'video');v.preload='auto';v.playsInline=true;
  v.onloadedmetadata=()=>{if(t.v===v)initVideo(t,v)};
  v.onerror=()=>{if(!closed&&v===t.v)frameMode(t)};
  fit(t);tip(t,'正在加载视频…',5000);v.src=source.src;
 }
 async function removeStoredSource(source){
  if(!extensionPage||!globalThis.chrome?.storage?.session||!source)return;
  try{
   const all=await chrome.storage.session.get(null),updates={};
   for(const [k,value] of Object.entries(all))if(Array.isArray(value)){
    const next=value.filter(item=>source.tabId?item.id!==source.tabId:(item.page||'')!==source.page);
    if(next.length!==value.length)updates[k]=next;
   }
   if(Object.keys(updates).length)await chrome.storage.session.set(updates);
  }catch{}
 }
 function removeTile(t){
  const i=tiles.indexOf(t);if(i<0)return;
  if(t.v)t.v.pause();if(!t.frame&&t.v){t.v.removeAttribute('src');t.v.load()}release(t);clearTimeout(t.timer);t.el.remove();tiles.splice(i,1);removeStoredSource(t.source);
  const si=sources.findIndex(s=>s.page===t.source.page);if(si>=0)sources.splice(si,1);
  if(!tiles.length){close();return;}
  arrange();queuePersist();wake();
 }
 function sync(next){
  if(!Array.isArray(next))return false;
  const incoming=next.slice(0,12);
  if(!incoming.length){close();return true;}
  for(const t of [...tiles])if(!incoming.some(s=>s.page===t.source.page))removeTile(t);
  for(const s of incoming){
   const t=tiles.find(x=>x.source.page===s.page);
   if(t)t.source=s;else make(s,tiles.length);
  }
  sources.splice(0,sources.length,...incoming);arrange();return true;
 }
 const layoutNames={relative:'相对位置',grid:'标准网格',wide:'横屏优先',portrait:'竖屏优先',square:'接近方形'};
 function cycleLayout(){const modes=['relative','grid','wide','portrait','square'],i=modes.indexOf(layoutMode),next=modes[(i+1)%modes.length];layoutMode=next;layoutBtn.textContent='布局 · '+layoutNames[next];arrange()}
 function toggleStatus(){statusPanel.classList.toggle('off');renderStatus();wake()}
 function close(){
  if(closed)return;closed=true;clearInterval(interval);clearTimeout(sleep);clearTimeout(dockTimer);clearTimeout(persistTimer);queuePersist();state.abort();
  if(document.fullscreenElement===host)document.exitFullscreen().catch(()=>{});
  for(const t of tiles){clearTimeout(t.timer);if(t.v)t.v.pause();if(!t.frame&&t.v){t.v.removeAttribute('src');t.v.load()}release(t)}
  host.remove();delete globalThis.__quadClose;delete globalThis.__quadStart;delete globalThis.__quadSync;delete globalThis.__quadGetSources;
 }
 const all=fn=>tiles.forEach(fn);
 const group=cl=>put(top,'div','dock-group '+cl);
 const layoutGroup=group('layout-group');
 const layoutBtn=button(layoutGroup,'布局 · '+(layoutNames[layoutMode]||layoutMode),cycleLayout,'切换布局预设');
 button(layoutGroup,'自动排布',arrange,'按当前相对位置无叠加排布').className='primary';
 const playbackGroup=group('playback-group');
 button(playbackGroup,'全部播放',()=>all(play));
 button(playbackGroup,'全部暂停',()=>all(pause));
 const seekGroup=group('seek-group');
 button(seekGroup,'全部 −'+settings.seekSeconds+' 秒',()=>all(t=>skip(t,-settings.seekSeconds)));
 button(seekGroup,'全部 +'+settings.seekSeconds+' 秒',()=>all(t=>skip(t,settings.seekSeconds)));
 const viewGroup=group('view-group');
 button(viewGroup,'全部开声',()=>all(t=>{if(available(t)){t.v.muted=false;if(!t.v.volume)t.v.volume=.4}}));
 const fitBtn=button(viewGroup,'完整画面',()=>{
  fill=!fill;
  all(t=>{t.fill=fill;fit(t)});
  fitBtn.textContent=fill?'完整画面':'铺满四格';
});
 const full=button(viewGroup,'全屏',async()=>{
  try{if(document.fullscreenElement===host)await document.exitFullscreen();else await host.requestFullscreen({navigationUI:'hide'})}catch{tip(tiles[0],'全屏未成功，可以按 F11')}
 });
 const actionGroup=group('action-group');
 button(actionGroup,'状态',toggleStatus,'查看视频控制状态');
 button(actionGroup,'重置布局',arrange,'恢复自动布局');
 button(actionGroup,'关闭',close);
 listen(top,'pointerenter',dockWake);listen(top,'pointerdown',dockWake);listen(top,'pointerleave',()=>{clearTimeout(dockTimer);if(settings.autoHideMs>0)dockTimer=setTimeout(()=>top.classList.add('dock-collapsed'),settings.autoHideMs)});
 listen(brand,'click',dockWake);
 document.documentElement.append(host);
 globalThis.__quadClose=close;
 globalThis.__quadSync=sync;
 globalThis.__quadGetSources=()=>sources.slice();
 sources.forEach((source,i)=>make(source,i));
 listen(document,'fullscreenchange',()=>{full.textContent=document.fullscreenElement===host?'退出全屏':'全屏';wake()});
 listen(wall,'pointermove',wake);
 listen(wall,'pointerdown',()=>{dragging=true;wake()});
 const up=()=>{dragging=false;all(t=>t.scrolling=false);wake()};
 listen(window,'pointerup',up);listen(window,'pointercancel',up);listen(window,'blur',up);
 listen(window,'keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target!==host&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(!['Space','ArrowLeft','ArrowRight','KeyF'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();wake();
  if(e.code==='KeyF'){if(!e.repeat)full.click();return}
  const hovered=tiles.find(t=>t.el.matches(':hover'));
  const group=hovered&&!e.shiftKey?[hovered]:tiles.filter(available);
  if(e.code==='Space'){if(!e.repeat)group.forEach(group.some(t=>available(t)&&!t.v.paused)?pause:play)}
  else group.forEach(t=>skip(t,e.code==='ArrowLeft'?-settings.seekSeconds:settings.seekSeconds))
 },{capture:true});
 listen(window,'pagehide',close);
 interval=setInterval(()=>all(t=>{detect(t);update(t)}),250);
 wake();dockWake();return true;
};
