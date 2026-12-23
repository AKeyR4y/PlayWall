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
  if(it){const b=document.createElement('button');b.textContent='×';b.title='移除';b.setAttribute('aria-label','移除 '+it.title);b.disabled=busy;b.onclick=()=>run(async()=>{items.splice(i,1);await save();try{await sendToOpenPlayer(await collectSources())}catch{}});li.append(b)}
  $('list').append(li);
 }
 const present=items.some(x=>x.id===tab.id);
 $('add').textContent=present?'已加入 · 更新当前视频':'＋ 加入当前视频';
 $('add').disabled=busy||(!present&&items.length===6);
 $('clear').disabled=busy||!items.length;
 $('open').disabled=busy||!present;
 $('openCurrent').disabled=busy||!present;
}
async function save(){await chrome.storage.session.set({[key]:items})}
async function sendToOpenPlayer(sources){
 const pages=await chrome.tabs.query({url:chrome.runtime.getURL('player.html')});
 await Promise.all(pages.filter(t=>t.id).map(t=>chrome.tabs.sendMessage(t.id,{type:'playwall-sync',sources}).catch(()=>{})));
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
 function scan(root){
  for(const v of root.querySelectorAll('video')){
   const r=v.getBoundingClientRect();
   videos.push({v,size:r.width*r.height+(v.paused?0:1e7)+(v.videoWidth?1e6:0)});
  }
  for(const f of root.querySelectorAll('iframe')){try{if(f.contentDocument)scan(f.contentDocument)}catch{}}
 }
 scan(document);
 const v=videos.sort((a,b)=>b.size-a.size)[0]?.v;
 const url=v?.currentSrc||v?.src||'';
 const reason=!v?'missing':v.mediaKeys?'drm':v.srcObject?'stream':/^blob:/i.test(url)?'blob':/^https?:\/\//i.test(url)?'direct':'unknown';
 if(v)v.pause();
 return {title:document.title.slice(0,100)||location.hostname,page:location.href,
 src:reason==='direct'?url:'',reason,
 time:v?.currentTime||0,volume:v?.volume??0.5,found:!!v};
}
async function init(){
 [tab]=await chrome.tabs.query({currentWindow:true,active:true});
 key='window'+tab.windowId;
 const state=await chrome.storage.session.get(key);
 const ids=new Set((await chrome.tabs.query({currentWindow:true})).map(t=>t.id));
 items=(state[key]||[]).filter(x=>ids.has(x.id));
 for(const item of items)if(!item.page)try{item.page=(await chrome.tabs.get(item.id)).url||''}catch{}
 await save();
 draw();
 if(!/^https?:\/\//.test(tab.url||'')){
  $('open').disabled=$('add').disabled=true;message('请先切到视频所在的网页，再点扩展。');return;
 }
 const origin=new URL(tab.url).origin;
 $('add').onclick=()=>run(async()=>{
  const v=await execute(tab.id,readVideo,[origin]);
  if(!v)throw Error('请先关闭当前自由画布，再加入视频。');
  const entry={id:tab.id,origin,title:v.title,page:v.page};
  const i=items.findIndex(x=>x.id===tab.id);if(i===-1)items.push(entry);else items[i]=entry;
  await save();
  try{await sendToOpenPlayer(await collectSources())}catch{}
  message(!v.found?'未识别到标准视频，将尝试载入原网页。':items.length>=3?'已加入。现在可以打开三格以上的自由画布。':'已加入。可以切到下一个视频。');
 });
 $('clear').onclick=()=>run(async()=>{items=[];await save();await sendToOpenPlayer([])});
 async function collectSources(){
  if(await execute(tab.id,()=>!!globalThis.__quadClose))throw Error('当前页已打开自由画布，请先关闭它。');
  const sources=[];
  for(const [i,it] of items.entries()){
   let value;try{value=await execute(it.id,readVideo,[it.origin])}catch{}
   if(!value)throw Error('请检查第 '+(i+1)+' 格的页面，关闭已有四宫格后重新加入。');
   value.tabId=it.id;
   sources.push(value);
  }
  return sources;
 }
 $('open').onclick=()=>run(async()=>{
  const sources=await collectSources();
  await chrome.storage.session.set({playwallLaunch:{sources,createdAt:Date.now()}});
  await chrome.tabs.create({url:chrome.runtime.getURL('player.html')});
  window.close();
 });
 $('openCurrent').onclick=()=>run(async()=>{
  if(new Set(items.map(x=>x.origin)).size>1)throw Error('混合网站视频请使用“打开播放页”。当前页打开只支持同一网站。');
  const sources=await collectSources();
  const settings=(await chrome.storage.local.get('playwallSettings')).playwallSettings||{};
  await chrome.scripting.executeScript({target:{tabId:tab.id},files:['wall.js']});
  const ok=await execute(tab.id,(data,prefs)=>globalThis.__quadStart(data,{settings:prefs}),[sources,settings]);
  if(!ok)throw Error('无法打开自由画布，请刷新视频页后重试。');
  window.close();
 });
}
init().catch(e=>message(e.message));
