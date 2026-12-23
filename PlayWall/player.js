'use strict';
(async()=>{
 const {windowId}=await chrome.tabs.getCurrent();
 const key='playlist:'+windowId, playbackKey='playback:'+windowId;
 const settings=(await chrome.storage.local.get('playwallSettings')).playwallSettings||{};
 const options={settings,playbackKey,windowId};
 function show(items,saved={}){
  if(globalThis.__quadSync){
   globalThis.__quadSync(items);
   return;
  }
  if(!items.length){
   document.body.textContent='暂无视频。在同一浏览器窗口打开视频网页，点击 PlayWall 加入。';
   return;
  }
  document.body.textContent='';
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
 document.body.textContent='PlayWall 页面加载失败，请刷新或重新打开。';
});
