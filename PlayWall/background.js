'use strict';
// Serialize list edits so concurrent popup, player and tab events cannot overwrite one another.
let pending=Promise.resolve();
function enqueue(task){
 const result=pending.then(task);
 pending=result.catch(error=>console.warn('PlayWall',error.message));
 return result;
}
async function update({windowId,action,tabId,source}){
 const key='playlist:'+windowId, store=chrome.storage.session;
 const items=(await store.get(key))[key]||[];
 if(action==='add'){
  const tab=await chrome.tabs.get(source.tabId);
  if(tab.windowId!==windowId)throw Error('视频已移到其他窗口，请重新加入。');
  const index=items.findIndex(s=>s.tabId===source.tabId);
  if(index<0&&items.length>=6)throw Error('当前窗口最多加入 6 个视频。');
  const previous=items[index];
  source.token=previous&&previous.page===source.page&&previous.src===source.src&&previous.targetKey===source.targetKey
    ?previous.token:crypto.randomUUID();
  if(source.captureSuggested)source.captureRevision=crypto.randomUUID();
  items[index<0?items.length:index]=source;
 }else if(action==='remove'){
  const index=items.findIndex(s=>s.tabId===tabId);
  if(index<0)return items;
  items.splice(index,1);
 }else if(action==='clear')items.length=0;
 else throw Error('无效的列表操作');
 if(items.length)await store.set({[key]:items});
 else await store.remove([key,'playback:'+windowId]);
 return items;
}
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 if(message?.type==='open-settings'&&sender.id===chrome.runtime.id){
  chrome.runtime.openOptionsPage().then(()=>reply(true),()=>reply(false));
  return true;
 }
 if(message?.type!=='playlist'||sender.id!==chrome.runtime.id)return;
 enqueue(()=>update(message)).then(items=>reply({items}),error=>reply({error:error.message}));
 return true;
});
function removeSource(tabId,windowId){
 enqueue(async()=>{
  const key='playlist:'+windowId;
  const items=(await chrome.storage.session.get(key))[key]||[];
  if(!items.some(s=>s.tabId===tabId))return;
  const remaining=await update({windowId,action:'remove',tabId});
  // Only injected walls receive tabs.sendMessage. Standalone players observe storage.
  for(const s of remaining)chrome.tabs.sendMessage(s.tabId,{type:'source-closed',tabId}).catch(()=>{});
 });
}
chrome.tabs.onRemoved.addListener((tabId,info)=>removeSource(tabId,info.windowId));
chrome.tabs.onDetached.addListener((tabId,info)=>removeSource(tabId,info.oldWindowId));
chrome.windows.onRemoved.addListener(id=>enqueue(()=>chrome.storage.session.remove(['playlist:'+id,'playback:'+id])));
