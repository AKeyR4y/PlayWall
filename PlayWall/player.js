'use strict';
(async()=>{
 try{
  const state=await chrome.storage.session.get('playwallLaunch');
  const launch=state.playwallLaunch;
  if(!launch||!Array.isArray(launch.sources)||!launch.sources.length){
   document.body.textContent='没有可播放的视频，请从 PlayWall 扩展重新打开。';
   return;
  }
  const settings=(await chrome.storage.local.get('playwallSettings')).playwallSettings||{};
  const saved=(await chrome.storage.session.get('playwallPlaybackState')).playwallPlaybackState||{};
  if(typeof globalThis.__quadStart!=='function'||!globalThis.__quadStart(launch.sources,{settings,saved})){
   document.body.textContent='PlayWall 无法初始化，请关闭此页后重试。';
   return;
  }
  await chrome.storage.session.remove('playwallLaunch');
 }catch{
  document.body.textContent='PlayWall 页面加载失败，请从扩展重新打开。';
 }
})();
let tabWatch;
async function removeClosedSourceTabs(){
 if(typeof globalThis.__quadGetSources!=='function'||typeof globalThis.__quadSync!=='function')return;
 const current=globalThis.__quadGetSources();
 const alive=[];
 for(const source of current){
  if(!source.tabId){alive.push(source);continue;}
  try{await chrome.tabs.get(source.tabId);alive.push(source)}catch{}
 }
 if(alive.length!==current.length)globalThis.__quadSync(alive);
}
setTimeout(()=>{removeClosedSourceTabs();tabWatch=setInterval(removeClosedSourceTabs,2000)},1000);
chrome.runtime.onMessage.addListener(message=>{
 if(message?.type==='playwall-sync'&&Array.isArray(message.sources)&&typeof globalThis.__quadSync==='function'){
  globalThis.__quadSync(message.sources);
 }
});
