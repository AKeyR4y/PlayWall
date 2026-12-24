'use strict';
// Convert CSS pixels from the source tab to a clipped rectangle in the captured
// frame, then center that rectangle in the playback tile. Both can be letterboxed.
globalThis.PlayWallCapture=(()=>{
 function geometry(rect,fw,fh,tw,th,fill){
  if(!rect||![fw,fh,tw,th,rect.width,rect.height,rect.vw,rect.vh].every(n=>Number.isFinite(n)&&n>0))return null;
  const {x,y,width,height,vw,vh}=rect;
  if(!Number.isFinite(x+y)||x< -1||y< -1||x+width>vw+1||y+height>vh+1)return null;
  const scale=Math.min(fw/vw,fh/vh);
  const left=(fw-vw*scale)/2+x*scale,top=(fh-vh*scale)/2+y*scale;
  const w=width*scale,h=height*scale;
  const zoom=(fill?Math.max:Math.min)(tw/w,th/h);
  const inset=[top,fw-left-w,fh-top-h,left].map(n=>Math.max(0,n*zoom)+'px');
  return {
   width:fw*zoom+'px',height:fh*zoom+'px',
   left:(tw-w*zoom)/2-left*zoom+'px',top:(th-h*zoom)/2-top*zoom+'px',
   clipPath:'inset('+inset.join(' ')+')'
  };
 }
 function connect(source,video,onState,onError){
  let port,stream,timeout,closed=false,started=false;
  const bili=/(^|\.)bilibili\.com$/i.test(new URL(source.page).hostname);
  let whole=false,background=false,revision=0;
  function updateStage(){
   if(!closed&&bili&&stream)port.postMessage({action:background&&!whole?'stage':'unstage'});
  }
  function onActivated(info){
   if(info.windowId!==sourceWindow)return;
   revision++;
   background=info.tabId!==source.tabId;
   updateStage();
  }
  let sourceWindow;
  async function watchSource(){
   if(!bili||closed||!chrome.tabs.onActivated)return;
   // Watch before the second read so a quick switch cannot leave a foreground tab enlarged.
   try{
    const tab=await chrome.tabs.get(source.tabId);
    if(closed)return;
    sourceWindow=tab.windowId;
    chrome.tabs.onActivated.addListener(onActivated);
    const current=await chrome.tabs.get(source.tabId);
    if(!revision&&!closed){background=current.active===false;updateStage()}
   }catch{fail('来源标签页已关闭。')}
  }
  function close(){
   if(closed)return;
   closed=true;clearTimeout(timeout);
   if(bili)chrome.tabs.onActivated?.removeListener(onActivated);
   port?.disconnect();
   stream?.getTracks().forEach(track=>track.stop());
   video.srcObject=null;
  }
  function fail(text){
   if(closed)return;
   close();onError(text);
  }
  async function start(){
   started=true;
   try{
    // Request the single-use ID only after the exact source document responds.
    const id=await chrome.tabCapture.getMediaStreamId({targetTabId:source.tabId});
    if(closed)return;
    const mandatory={chromeMediaSource:'tab',chromeMediaSourceId:id};
    stream=await navigator.mediaDevices.getUserMedia({audio:{mandatory},video:{mandatory}});
    if(closed){stream.getTracks().forEach(track=>track.stop());return}
    for(const track of stream.getVideoTracks())
     track.addEventListener('ended',()=>fail('标签页捕获已结束，请在来源页重新加入。'),{once:true});
    video.srcObject=stream;
    watchSource();
   }catch{fail('无法捕获此标签页，请切回来源页点击「更新当前视频」。')}
  }
  const client={close,setWhole(value){whole=value;updateStage()},send(action,time){
   if(!closed)port.postMessage({action,time});
  }};
  port=chrome.tabs.connect(source.tabId,{frameId:0,name:'playwall:'+source.targetKey});
  port.onDisconnect.addListener(()=>{
   void chrome.runtime.lastError;
   fail('来源页或播放器已更换，请在来源页更新视频。');
  });
  timeout=setTimeout(()=>fail('来源播放器没有响应，请在来源页重新加入。'),5000);
  port.onMessage.addListener(info=>{
   if(closed)return;
   clearTimeout(timeout);
   onState(info);
   if(!started){
    const {x,y,width,height,vw,vh}=info.rect;
    if(width>0&&height>0&&width<=vw&&height<=vh&&(x<0||y<0||x+width>vw||y+height>vh))
     client.send('center');
    start();
   }
  });
  return client;
 }
 return {geometry,connect};
})();
