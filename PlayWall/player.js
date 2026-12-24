'use strict';
(async()=>{
 PlayWallUI.decorate(document);
 document.getElementById('settings').onclick=()=>chrome.runtime.openOptionsPage();
 const {windowId}=await chrome.tabs.getCurrent();
 const key='playlist:'+windowId, playbackKey='playback:'+windowId;
 const settings=(await chrome.storage.local.get('playwallSettings')).playwallSettings||{};
 const options={settings,playbackKey,windowId};
 function show(items,saved={}){
  if(globalThis.__quadSync){
   globalThis.__quadSync(items);
   return;
  }
  document.body.hidden=!!items.length;
  if(!items.length)return;
  if(!globalThis.__quadStart(items,{...options,saved}))throw Error('无法创建播放画布');
 }
 let updated=false;
 chrome.storage.session.onChanged.addListener(changes=>{
  if(!changes[key])return;
  updated=true;
  show(changes[key].newValue||[]);
 });
 const state=await chrome.storage.session.get([key,playbackKey]);
 if(!updated)show(state[key]||[],state[playbackKey]);
})().catch(error=>{
 console.error(error);
 document.body.hidden=false;
 document.querySelector('h1').textContent='加载失败';
 document.querySelector('p').textContent='请刷新或重新打开播放页。';
});
