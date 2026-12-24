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
  const mode=it.captureError?'捕获失败':it.captureId?'标签页捕获':it.src?'直连':'原网页模式';
  meta.textContent=[it.tabId===tab.id?'当前页':'',new URL(it.page).hostname,mode].filter(Boolean).join(' · ');
  meta.className=it.captureError?'mode-error':it.captureId?'mode-capture':'';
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
 $('origin').textContent=full?'移除一项后可继续添加':origin?origin.hostname+' · 加入后原视频会暂停':'请先切到视频网页';
 $('add').disabled=!canAdd||busy||full;
 $('add').querySelector('kbd').hidden=$('add').disabled;
 $('clear').disabled=busy||!items.length;
 $('open').disabled=busy||!items.length;
 $('openCurrent').disabled=busy||!present||!same;
 $('openCurrent').title=!present?'请先加入当前网页的视频':same?'在当前网页显示画布':'当前页打开仅支持同源视频';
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
   const area=Math.max(1,r.width*r.height,v.videoWidth*v.videoHeight);
   const context=candidateContext(v),ad=adPattern.test(context);
   const player=/jwplayer|video-js|plyr|dplayer|art-video|html5-video|player/i.test(context);
   const score=Math.log(area+1)*100+(v.paused?0:12)+(v.videoWidth?20:0)+(player?90:0)-(ad?100000:0);
   videos.push({v,ad,score});
  }
  for(const f of root.querySelectorAll('iframe')){try{if(f.contentDocument)scan(f.contentDocument);else inaccessible=true}catch{inaccessible=true}}
 }
 scan(document);
 const usable=videos.filter(item=>!item.ad),pool=usable.length?usable:videos;
 const picked=pool.sort((a,b)=>b.score-a.score)[0];
 const v=picked?.v;
 const url=v?.currentSrc||v?.src||'';
 const reason=!v?(inaccessible?'iframe':'missing'):v.mediaKeys?'drm':
  /MediaSource/.test(v.srcObject?.constructor?.name||'')?'mse':v.srcObject?'stream':/^blob:/i.test(url)?'blob':/^https?:\/\//i.test(url)?'direct':'unknown';
 if(v&&reason==='direct')v.pause();
 return {title:document.title.slice(0,100)||location.hostname,page:location.href,
 src:reason==='direct'?url:'',reason,
 captureSuggested:!!v&&reason!=='direct',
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
  await change('add',{source:{...v,origin,tabId:tab.id}});
  const saved=items.find(s=>s.tabId===tab.id);
  message(v.adSkipped?'已跳过疑似广告视频，播放页会自动同步。':saved?.captureId?'已加入标签页捕获模式，播放页会自动同步。':saved?.captureError?'标签页捕获失败，将显示原网页回退。':v.src?'列表已更新，播放页会自动同步。':'将尝试原网页模式，可在「更多 → 状态与诊断」查看原因。','done');
 });
 $('clear').onclick=()=>run(()=>change('clear'));
 $('open').onclick=()=>run(async()=>{
  await change('refresh-capture');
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
