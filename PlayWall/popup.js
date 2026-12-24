'use strict';
const $=id=>document.getElementById(id);
let tab,items=[],key,busy=false;
const {icon,decorate}=PlayWallUI;
decorate(document);
let messageTimer;
function message(text,style='error'){
 clearTimeout(messageTimer);messageTimer=null;
 $('msg').textContent=text;
 $('msg').className=text?style:'';
 if(text)messageTimer=setTimeout(()=>message(''),4500);
 else $('msg').textContent=$('msg').dataset.hint||'';
}
function draw(){
 const present=items.some(x=>x.tabId===tab.id),full=items.length>=6&&!present;
 const origin=canAdd?new URL(tab.url):null;
 const same=canAdd&&items.every(s=>s.origin===origin.origin);
 $('count').textContent=items.length+' / 6';
 $('empty').hidden=!!items.length;
 const previous=new Set([...$('list').children].map(li=>li.dataset.token));
 const focused=document.activeElement.closest('li')?.dataset.token;
 $('list').replaceChildren();
 for(const [i,it] of items.entries()){
  const li=document.createElement('li'),n=document.createElement('b'),info=document.createElement('div');
  const title=document.createElement('span'),meta=document.createElement('small');
  li.dataset.token=it.token;
  if(it.tabId===tab.id)li.classList.add('current');
  if(!previous.has(it.token))li.classList.add('enter');
  n.textContent='0'+(i+1);
  info.className='info';title.className='title';
  title.textContent=title.title=it.title||new URL(it.page).hostname;
  const mode=it.captureSuggested?'视频区域捕获':it.src?'直连':'原网页模式';
  meta.textContent=[it.tabId===tab.id?'当前页':'',new URL(it.page).hostname,mode].filter(Boolean).join(' · ');
  meta.className=it.captureSuggested?'mode-capture':'';
  info.append(title,meta);
  const b=document.createElement('button');
  b.className='plain';b.append(icon('close'));b.title='移除';
  b.setAttribute('aria-label','移除 '+title.textContent);b.disabled=busy;
  b.onclick=()=>run(async()=>{
   await change('remove',{tabId:it.tabId});
   return ()=>($('list').children[Math.min(i,items.length-1)]?.querySelector('button')||$('add')).focus();
  });
  li.append(n,info,b);$('list').append(li);
  if(focused===it.token&&!busy)b.focus();
 }
 $('symbol').replaceChildren(icon(present?'reset':full?'check':'plus'));
 $('addLabel').textContent=present?'更新当前视频':full?'播放列表已满':'加入当前视频';
 $('origin').textContent=full?'移除一项后可继续添加':origin?'非直连时捕获标签页画面和声音':'请先切到视频网页';
 $('add').disabled=!canAdd||busy||full;
 $('add').querySelector('kbd').hidden=$('add').disabled;
 $('clear').disabled=busy||!items.length;
 $('open').disabled=busy||!items.length;
 const captured=items.some(s=>s.captureSuggested);
 $('openCurrent').disabled=busy||!present||!same||captured;
 $('openCurrent').title=captured?'标签页捕获请使用独立播放页':!present?'请先加入当前网页的视频':same?'在当前网页显示画布':'当前页打开仅支持同源视频';
 $('msg').dataset.hint=items.length&&!same?'独立播放页支持跨网站混播。':'每个窗口最多 6 个视频，列表仅在本次会话保留。';
 if(!messageTimer)message('');
}
let canAdd=false;
async function change(action,fields={}){
 const result=await chrome.runtime.sendMessage({type:'playlist',windowId:tab.windowId,action,...fields});
 if(!result?.items)throw Error(result?.error||'列表更新失败，请重试。');
 items=result.items;
}
async function run(fn){
 if(busy)return;
 busy=true;message('');draw();
 let after;
 try{after=await fn()}catch(e){message(e.message||'操作失败，请重试。')}finally{busy=false;draw();if(typeof after==='function')after()}
}
async function execute(id,func,args=[]){
 try{return (await chrome.scripting.executeScript({target:{tabId:id},func,args}))[0].result}
 catch{throw new Error('无法访问所选页面。请切回对应的视频标签页，点击扩展重新加入。')}
}
function readVideo(expected){
 if(location.origin!==expected||globalThis.__quadClose)return null;
 const videos=[];
 let inaccessible=false;
 const adPattern=/(^|[\s_-])(ad|ads|advert|advertisement|commercial|promo|sponsor|preroll|midroll)([\s_-]|$)|广告|广告位|推广|赞助|前贴片|中插/i;
 function candidateContext(v){
  const parts=[];
  for(let node=v,depth=0;node&&depth<5;node=node.parentElement,depth++){
   for(const key of ['id','class','aria-label','title','data-ad','data-testid']){
    const value=key==='class'?node.className:node.getAttribute?.(key);
    if(typeof value==='string')parts.push(value);
   }
  }
  return parts.join(' ');
 }
 function scan(root){
  for(const v of root.querySelectorAll('video')){
   const r=v.getBoundingClientRect();
   const area=Math.max(1,r.width*r.height);
   const context=candidateContext(v),ad=adPattern.test(context);
   const player=/jwplayer|video-js|plyr|dplayer|art-video|html5-video|player/i.test(context);
   const main=v.closest('#bilibili-player,.bpx-player-video-wrap,.bpx-player-container,#movie_player,.html5-main-video');
   const score=Math.log(area+1)*100+(v.paused?0:12)+(v.videoWidth?20:0)+(player?90:0)+(main&&area>1?180:0);
   videos.push({v,ad,score});
  }
  for(const f of root.querySelectorAll('iframe')){try{if(f.contentDocument)scan(f.contentDocument);else inaccessible=true}catch{inaccessible=true}}
 }
 scan(document);
 const picked=videos.filter(item=>!item.ad).sort((a,b)=>b.score-a.score)[0];
 const v=picked?.v;
 const url=v?.currentSrc||v?.src||'';
 const reason=!v?(inaccessible?'iframe':'missing'):v.mediaKeys?'drm':
  /MediaSource/.test(v.srcObject?.constructor?.name||'')?'mse':v.srcObject?'stream':/^blob:/i.test(url)?'blob':/^https?:\/\//i.test(url)?'direct':'unknown';
 if(v&&reason==='direct')v.pause();
 const captureSuggested=!!v&&reason!=='direct'&&reason!=='drm';
 let targetKey;
 if(captureSuggested){
  // Keep the precise element in this tab's isolated world. Never serialize the media URL for a blob.
  const old=globalThis.__playWallTarget;
  targetKey=old?.video===v&&old.page===location.href?old.key:crypto.getRandomValues(new Uint32Array(4)).join('-');
  globalThis.__playWallTarget={video:v,key:targetKey,page:location.href};
  if(!old&&chrome.runtime.onConnect)chrome.runtime.onConnect.addListener(port=>{
   const target=globalThis.__playWallTarget;
   if(port.name!=='playwall:'+target.key||port.sender?.id!==chrome.runtime.id)return;
   const video=target.video,events=new AbortController(),opts={signal:events.signal};
   let timer,last='',restoreStage=null;
   // Keep Bilibili's video attached to its player. Only the background tab gets
   // this temporary viewport-sized presentation, never a browser fullscreen request.
   function setStage(enabled){
    if(!enabled){
     restoreStage?.();restoreStage=null;return;
    }
    if(restoreStage||video.ownerDocument!==document||document.fullscreenElement||
       video.hasAttribute('popover')||!video.showPopover||!/(^|\.)bilibili\.com$/i.test(location.hostname))return;
    const props={
     transition:'none',animation:'none',display:'block',position:'fixed',
     top:'0',left:'0',right:'0',bottom:'0',width:'100vw',height:'100vh',
     'max-width':'none','max-height':'none','min-width':'0','min-height':'0',
     'box-sizing':'border-box','border-width':'0',margin:'0',padding:'0',
     'object-fit':'contain','object-position':'center',transform:'none',
     background:'black',opacity:'1',visibility:'visible','pointer-events':'none'
    };
    const style=video.style,previous=[];
    const empty=!video.hasAttribute('style');
    restoreStage=()=>{
     try{video.hidePopover()}catch{}
     if(video.getAttribute('popover')==='manual')video.removeAttribute('popover');
     // Preserve unrelated style updates made by the site during playback.
     for(const [name,value,priority,applied] of previous.reverse()){
      if(style.getPropertyValue(name)!==applied||style.getPropertyPriority(name)!=='important')continue;
      if(value)style.setProperty(name,value,priority);
      else style.removeProperty(name);
     }
     if(empty&&!style.cssText)video.removeAttribute('style');
    };
    try{
     video.setAttribute('popover','manual');
     video.showPopover();
     for(const [name,value] of Object.entries(props)){
      const oldValue=style.getPropertyValue(name),priority=style.getPropertyPriority(name);
      style.setProperty(name,value,'important');
      previous.push([name,oldValue,priority,style.getPropertyValue(name)]);
     }
     const r=video.getBoundingClientRect();
     if(Math.abs(r.width-innerWidth)>2||Math.abs(r.height-innerHeight)>2)setStage(false);
    }catch{setStage(false)}
   }
   function cleanup(){events.abort();clearInterval(timer);setStage(false)}
   function stop(){cleanup();port.disconnect()}
   function valid(){
    return globalThis.__playWallTarget.key===target.key&&video.isConnected&&!video.mediaKeys&&
     location.href.split('#')[0]===target.page.split('#')[0];
   }
   function send(error=''){
    if(events.signal.aborted)return;
    if(!valid())return stop();
    const r=video.getBoundingClientRect();
    let x=r.left,y=r.top,width=r.width,height=r.height;
    // Convert same-origin subframe coordinates into top-level CSS pixels.
    for(let win=video.ownerDocument.defaultView;win&&win!==window;win=win.parent){
     const frame=win.frameElement;
     if(!frame)return stop();
     const box=frame.getBoundingClientRect();
     const sx=box.width/(frame.offsetWidth||1),sy=box.height/(frame.offsetHeight||1);
     x=box.left+(x+frame.clientLeft)*sx;y=box.top+(y+frame.clientTop)*sy;
     width*=sx;height*=sy;
    }
    if(video.videoWidth&&video.videoHeight&&video.ownerDocument.defaultView.getComputedStyle(video).objectFit==='contain'){
     const scale=Math.min(width/video.videoWidth,height/video.videoHeight);
     x+=(width-video.videoWidth*scale)/2;y+=(height-video.videoHeight*scale)/2;
     width=video.videoWidth*scale;height=video.videoHeight*scale;
    }
    const info={rect:{x,y,width,height,vw:innerWidth,vh:innerHeight},
     currentTime:video.currentTime,duration:Number.isFinite(video.duration)?video.duration:null,
     paused:video.paused,staged:!!restoreStage,error};
    const signature=JSON.stringify(info);
    if(last!==signature){last=signature;port.postMessage(info)}
   }
   port.onDisconnect.addListener(cleanup);
   port.onMessage.addListener(async msg=>{
    if(!valid())return stop();
    try{
     if(msg.action==='stage'||msg.action==='unstage')setStage(msg.action==='stage');
     if(msg.action==='play')await video.play();
     if(msg.action==='pause')video.pause();
     if(msg.action==='seek'&&Number.isFinite(msg.time)&&Number.isFinite(video.duration))
      video.currentTime=Math.max(0,Math.min(video.duration,msg.time));
     if(msg.action==='center')video.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
     send();
    }catch{send('请在来源标签页操作播放器。')}
   });
   for(const name of ['timeupdate','durationchange','play','pause','seeked','resize'])
    video.addEventListener(name,()=>send(),opts);
   window.addEventListener('resize',()=>send(),opts);
   window.addEventListener('scroll',()=>send(),{...opts,capture:true});
   window.addEventListener('pagehide',stop,opts);
   timer=setInterval(()=>send(),750);
   send();
  });
 }
 return {title:document.title.slice(0,100)||location.hostname,page:location.href,
 src:reason==='direct'?url:'',reason,
 captureSuggested,targetKey,
 adSkipped:videos.some(item=>item.ad)&&!!picked&&!picked.ad,
 muted:!!v?.muted,time:v?.currentTime||0,volume:v?.volume??0.5,found:!!v};
}

async function init(){
 $('options').onclick=()=>chrome.runtime.openOptionsPage();
 [tab]=await chrome.tabs.query({currentWindow:true,active:true});
 key='playlist:'+tab.windowId;
 canAdd=/^https?:\/\//.test(tab.url||'');
 chrome.storage.session.onChanged.addListener(changes=>{
  if(changes[key]){items=changes[key].newValue||[];draw()}
 });
 items=(await chrome.storage.session.get(key))[key]||[];
 draw();
 document.addEventListener('keydown',e=>{
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='KeyA'&&!e.repeat){e.preventDefault();$('add').click()}
 });
 $('add').onclick=()=>run(async()=>{
  const origin=new URL(tab.url).origin;
  const v=await execute(tab.id,readVideo,[origin]);
  if(!v)throw Error('请先关闭当前自由画布，再加入视频。');
  if(v.reason==='missing')throw Error('没有识别到主视频，请等正片开始播放后再加入。');
  await change('add',{source:{...v,origin,tabId:tab.id}});
  message(v.captureSuggested?'已加入，请保留来源标签页。独立播放页会裁切到主视频。':v.src?'列表已更新，播放页会自动同步。':'未获取到可播放视频，请检查来源播放器。',v.captureSuggested||v.src?'done':'error');
 });
 $('clear').onclick=()=>run(()=>change('clear'));
 $('open').onclick=()=>run(async()=>{
  const url=chrome.runtime.getURL('player.html');
  const pages=await chrome.runtime.getContexts({contextTypes:['TAB'],windowIds:[tab.windowId],documentUrls:[url]});
  if(pages.length)await chrome.tabs.update(pages[0].tabId,{active:true});
  else await chrome.tabs.create({url,windowId:tab.windowId});
  window.close();
 });
 $('openCurrent').onclick=()=>run(async()=>{
  if(items.some(s=>s.origin!==new URL(tab.url).origin))throw Error('混合网站视频请使用“打开播放页”。');
  if(await execute(tab.id,()=>!!globalThis.__quadClose))throw Error('请先关闭现有画布。');
  const settings=(await chrome.storage.local.get('playwallSettings')).playwallSettings||{};
  await chrome.scripting.executeScript({target:{tabId:tab.id},files:['ui.js','wall.js']});
  const ok=await execute(tab.id,(data,prefs)=>globalThis.__quadStart(data,{settings:prefs}),[items,settings]);
  if(!ok)throw Error('无法打开自由画布，请刷新视频页后重试。');
  window.close();
 });
}
init().catch(e=>message(e.message));
