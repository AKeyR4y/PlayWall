'use strict';
const $=id=>document.getElementById(id);
let tab,items=[],key,busy=false;
function message(s){$('msg').textContent=s}
function draw(){
 $('count').textContent=items.length+' / 6';
 $('listMeta').textContent='已加入 '+items.length+' 个';
 $('list').replaceChildren();
 const visible=Math.max(1,Math.min(6,items.length+1));
 for(let i=0;i<visible;i++){
  const it=items[i],li=document.createElement('li'),n=document.createElement('b'),name=document.createElement('span');
  li.className=it?'filled':'empty';
  n.textContent='0'+(i+1);name.textContent=it?it.title:'添加第 '+(i+1)+' 个视频';name.title=name.textContent;
  li.append(n,name);
  if(it){const b=document.createElement('button');b.textContent='×';b.title='移除';b.setAttribute('aria-label','移除 '+it.title);b.disabled=busy;b.onclick=()=>run(async()=>{await change('remove',{tabId:it.tabId})});li.append(b)}
  $('list').append(li);
 }
 const present=items.some(x=>x.tabId===tab.id);
 $('add').textContent=present?'已加入 · 更新当前视频':'＋ 加入当前视频';
 $('add').disabled=!canAdd||busy||(!present&&items.length===6);
 $('clear').disabled=busy||!items.length;
 $('open').disabled=busy||!items.length;
 const same=canAdd&&items.every(s=>s.origin===new URL(tab.url).origin);
 $('openCurrent').disabled=busy||!present||!same;
 $('openCurrent').title=same?'在当前视频网页显示画布':'跨网站混播请使用“打开播放页”';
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
 try{await fn()}catch(e){message(e.message||'操作失败，请重试。')}finally{busy=false;draw()}
}
async function execute(id,func,args=[]){
 try{return (await chrome.scripting.executeScript({target:{tabId:id},func,args}))[0].result}
 catch{throw new Error('无法访问所选页面。请切回对应的视频标签页，点击扩展重新加入。')}
}
function readVideo(expected){
 if(location.origin!==expected||globalThis.__quadClose)return null;
 const videos=[];
 let inaccessible=false;
 function scan(root){
  for(const v of root.querySelectorAll('video')){
   const r=v.getBoundingClientRect();
   videos.push({v,size:r.width*r.height+(v.paused?0:1e7)+(v.videoWidth?1e6:0)});
  }
  for(const f of root.querySelectorAll('iframe')){try{if(f.contentDocument)scan(f.contentDocument);else inaccessible=true}catch{inaccessible=true}}
 }
 scan(document);
 const v=videos.sort((a,b)=>b.size-a.size)[0]?.v;
 const url=v?.currentSrc||v?.src||'';
 const reason=!v?(inaccessible?'iframe':'missing'):v.mediaKeys?'drm':
  /MediaSource/.test(v.srcObject?.constructor?.name||'')?'mse':v.srcObject?'stream':/^blob:/i.test(url)?'blob':/^https?:\/\//i.test(url)?'direct':'unknown';
 if(v)v.pause();
 return {title:document.title.slice(0,100)||location.hostname,page:location.href,
 src:reason==='direct'?url:'',reason,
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
 if(!canAdd)message('切到视频网页即可加入新视频。');
 $('add').onclick=()=>run(async()=>{
  const origin=new URL(tab.url).origin;
  const v=await execute(tab.id,readVideo,[origin]);
  if(!v)throw Error('请先关闭当前自由画布，再加入视频。');
  await change('add',{source:{...v,origin,tabId:tab.id}});
  message(v.src?'已加入，播放页会同步更新。':'已加入，将尝试原网页模式。请在播放页点“状态”查看原因。');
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
  await chrome.scripting.executeScript({target:{tabId:tab.id},files:['wall.js']});
  const ok=await execute(tab.id,(data,prefs)=>globalThis.__quadStart(data,{settings:prefs}),[items,settings]);
  if(!ok)throw Error('无法打开自由画布，请刷新视频页后重试。');
  window.close();
 });
}
init().catch(e=>message(e.message));
