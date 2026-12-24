// Run with node --test tests/playwall.test.cjs and jsdom 26 available to Node.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM}=require('jsdom');
const read=name=>readFileSync(join(__dirname,'../PlayWall',name),'utf8');
const turn=()=>new Promise(resolve=>setImmediate(resolve));
const source=(tabId,extra={})=>({tabId,token:'item'+tabId,title:'Video '+tabId,
 page:'https://site.test/watch',origin:'https://site.test',src:'https://site.test/'+tabId+'.mp4',
 time:18,volume:.7,muted:false,reason:'direct',...extra});
function event(){
 const listeners=[];
 return {addListener:fn=>listeners.push(fn),removeListener:fn=>listeners.splice(listeners.indexOf(fn),1),emit:(...args)=>listeners.forEach(fn=>fn(...args))};
}
function storage(data={}){
 const onChanged=event();
 return {data,onChanged,get:async()=>structuredClone(data),
  set:async values=>{
   Object.assign(data,structuredClone(values));
   for(const key of Object.keys(values))onChanged.emit({[key]:{newValue:structuredClone(values[key])}});
  },
  remove:async keys=>{for(const key of [keys].flat()){delete data[key];onChanged.emit({[key]:{}})}}
 };
}
function browser(){
 const runtime={id:'test',onMessage:event(),sendMessage:m=>new Promise(resolve=>runtime.onMessage.emit(m,{id:'test'},resolve))};
 const chrome={runtime,storage:{session:storage(),local:storage()},
  tabs:{sendMessage:async(id,m)=>runtime.onMessage.emit(m,{id:runtime.id},()=>{}),getCurrent:async()=>({windowId:1}),get:async id=>({id,windowId:id>10?2:1}),
    onRemoved:event(),onDetached:event()},windows:{onRemoved:event()}};
 require('node:vm').runInNewContext(read('background.js'),{chrome,crypto,console});
 return chrome;
}
function page(t,chrome,file='player',url='chrome-extension://test/'+file+'.html'){
 const dom=new JSDOM(read(file+'.html'),{url,runScripts:'outside-only'});
 const w=dom.window;
 t.after(()=>w.close());
 w.chrome=chrome;
 const attach=w.Element.prototype.attachShadow;
 w.Element.prototype.attachShadow=function(opts){return w.root=attach.call(this,opts)};
 Object.defineProperties(w.HTMLMediaElement.prototype,{
  paused:{get(){return !this.playing}},duration:{get(){return 360}}
 });
 w.HTMLMediaElement.prototype.load=function(){};
 w.HTMLMediaElement.prototype.play=async function(){this.playing=true;this.dispatchEvent(new w.Event('play'))};
 w.HTMLMediaElement.prototype.pause=function(){this.playing=false;this.dispatchEvent(new w.Event('pause'))};
 for(const tag of w.document.querySelectorAll('script[src]'))
  require('node:vm').runInContext(read(tag.getAttribute('src')),dom.getInternalVMContext());
 return w;
}
const btn=(root,name)=>[...root.querySelectorAll('button')].find(b=>b.textContent.startsWith(name));
const boxes=w=>Array.from(w.root.querySelectorAll('section'),s=>
 ['left','top','width','height'].map(k=>parseFloat(s.style[k])));
// jsdom doesn't lay out elements. Supply dimensions while exercising real handlers.
function dockFixture(w){
 const ball=w.root.querySelector('.dock-brand'),bar=w.root.querySelector('.top');
 const grip=bar.querySelector('.dock-label');
 for(const el of [ball,bar]){
  Object.defineProperties(el,{
   offsetWidth:{get:()=>el===ball?44:Math.min(w.innerWidth-24,el.classList.contains('side')?248:600)},
   offsetHeight:{get:()=>el===ball?44:el.classList.contains('side')?230:w.innerWidth<624?148:50},
   offsetLeft:{get:()=>parseFloat(el.style.left)},offsetTop:{get:()=>parseFloat(el.style.top)}
  });
 }
 function drag(handle,x,y,end='pointerup'){
  const el=handle===grip?bar:ball;
  const fire=(target,type,left,top)=>target.dispatchEvent(new w.MouseEvent(type,
   {bubbles:true,clientX:left+15,clientY:top+15,button:0}));
  fire(handle,'pointerdown',el.offsetLeft,el.offsetTop);
  fire(w,'pointermove',x,y);
  fire(w,end,x,y);
 }
 w.dispatchEvent(new w.Event('resize'));
 return {ball,bar,grip,drag};
}
test('idle ball tucks exactly halfway on all edges, wakes on hover and stays out during drag',async t=>{
 const chrome=browser();
 chrome.storage.session.data['playlist:1']=[source(1)];
 const w=page(t,chrome);
 let timeout;
 const schedule=w.setTimeout.bind(w);
 w.setTimeout=(fn,ms,...args)=>{
  if(ms===1500){timeout=fn;return 0}
  return schedule(fn,ms,...args);
 };
 await turn();
 const {ball,bar}=dockFixture(w);
 for(const edge of ['left','right','top','bottom']){
  await chrome.storage.local.set({playwallBall:{edge,offset:.33}});
  const original=[ball.offsetLeft,ball.offsetTop,bar.offsetLeft,bar.offsetTop];
  ball.dispatchEvent(new w.MouseEvent('pointerleave'));
  timeout();
  assert.equal(ball.getAttribute('aria-expanded'),'false');
  assert.ok(bar.classList.contains('dock-collapsed'));
  const x=ball.offsetLeft+ball.offsetWidth/2+parseFloat(ball.style.getPropertyValue('--tuck-x'));
  const y=ball.offsetTop+ball.offsetHeight/2+parseFloat(ball.style.getPropertyValue('--tuck-y'));
  if(edge==='left'||edge==='right')assert.equal(x,edge==='left'?0:w.innerWidth);
  else assert.equal(y,edge==='top'?0:w.innerHeight);
  ball.dispatchEvent(new w.MouseEvent('pointerenter'));
  assert.equal(ball.getAttribute('aria-expanded'),'true');
  assert.ok(!bar.classList.contains('dock-collapsed'));
  assert.deepEqual([ball.offsetLeft,ball.offsetTop,bar.offsetLeft,bar.offsetTop],original);
 }
 timeout();
 ball.dispatchEvent(new w.MouseEvent('focusin'));
 assert.equal(ball.getAttribute('aria-expanded'),'true');
 ball.dispatchEvent(new w.MouseEvent('pointerdown',{button:0}));
 timeout();
 assert.equal(ball.getAttribute('aria-expanded'),'true');
 w.dispatchEvent(new w.MouseEvent('pointercancel'));
});
test('disabling automatic collapse keeps the ball and toolbar visible',async t=>{
 const chrome=browser();
 chrome.storage.local.data.playwallSettings={autoHideMs:0};
 chrome.storage.session.data['playlist:1']=[source(1)];
 const w=page(t,chrome);await turn();
 const {ball,bar}=dockFixture(w);
 let scheduled=false;
 w.setTimeout=()=>{scheduled=true};
 ball.dispatchEvent(new w.MouseEvent('pointerleave'));
 bar.dispatchEvent(new w.MouseEvent('pointerleave'));
 assert.equal(scheduled,false);
 assert.equal(ball.getAttribute('aria-expanded'),'true');
 assert.ok(!bar.classList.contains('dock-collapsed'));
});
test('ball snaps to each edge, toolbar follows, cancel restores and refresh remembers',async t=>{
 const chrome=browser(),local=chrome.storage.local.data;
 chrome.storage.session.data['playlist:1']=[source(1),source(2)];
 const w=page(t,chrome);await turn();
 const {ball,bar,drag}=dockFixture(w);
 const original=boxes(w);
 for(const [edge,x,y] of [['bottom',470,720],['right',974,140],['left',0,190],['top',650,0]]){
  drag(ball,x,y);
  assert.equal(local.playwallBall.edge,edge);
  assert.ok(ball.offsetLeft+44<=bar.offsetLeft||bar.offsetLeft+bar.offsetWidth<=ball.offsetLeft||
   ball.offsetTop+44<=bar.offsetTop||bar.offsetTop+bar.offsetHeight<=ball.offsetTop);
 }
 drag(ball,0,420,'pointercancel');
 assert.equal(local.playwallBall.edge,'top');
 assert.equal(ball.offsetLeft,650);assert.equal(ball.offsetTop,12);
 assert.deepEqual(boxes(w),original);
 w.dispatchEvent(new w.Event('pagehide'));
 const next=page(t,chrome);await turn();
 const restored=dockFixture(next);
 assert.equal(restored.ball.offsetLeft,650);assert.equal(restored.ball.offsetTop,12);
});
test('custom toolbar is independent, fits resized fullscreen and can return to follow',async t=>{
 const chrome=browser();
 chrome.storage.session.data['playlist:1']=[source(1)];
 const w=page(t,chrome);await turn();
 const {ball,bar,grip,drag}=dockFixture(w);
 drag(grip,120,280);
 assert.equal(chrome.storage.local.data.playwallBar.mode,'custom');
 drag(ball,230,0);
 assert.deepEqual([bar.offsetLeft,bar.offsetTop],[120,280]);
 w.innerWidth=390;w.innerHeight=480;
 w.document.dispatchEvent(new w.Event('fullscreenchange'));
 assert.ok(bar.offsetLeft>=0&&bar.offsetLeft+bar.offsetWidth<=390);
 assert.ok(bar.offsetTop>=0&&bar.offsetTop+bar.offsetHeight<=480);
 grip.dispatchEvent(new w.MouseEvent('dblclick'));
 assert.equal(chrome.storage.local.data.playwallBar.mode,'follow');
 assert.equal(bar.offsetTop,ball.offsetTop+52);
});
test('position settings apply to live walls and reset independently from playback',async t=>{
 const chrome=browser();
 chrome.storage.session.data['playlist:1']=[source(1)];
 const w=page(t,chrome),prefs=page(t,chrome,'options');await turn();
 const {ball,bar,grip,drag}=dockFixture(w);
 const el=id=>prefs.document.getElementById(id);
 el('edge').value='left';el('offset').value='25';el('bar').value='bottom';
 el('offset').dispatchEvent(new prefs.Event('input'));
 el('seekSeconds').value='15';
 el('save').click();await turn();
 assert.equal(ball.offsetLeft,12);assert.equal(ball.offsetTop,187);
 assert.equal(bar.offsetTop,w.innerHeight-62);
 drag(grip,200,100);
 assert.equal(el('bar').value,'custom');
 el('resetDock').click();await turn();
 assert.equal(ball.offsetLeft,w.innerWidth-56);assert.equal(el('bar').value,'follow');
 assert.equal(chrome.storage.local.data.playwallSettings.seekSeconds,15);
});
test('all five layouts, 1–6 tiles, both screen orientations',t=>{
 const w=page(t,browser(),'options');
 w.eval(read('wall.js'));
 for(const [iw,ih] of [[1920,1080],[720,1280]]){
  w.innerWidth=iw;w.innerHeight=ih;
  for(const [layout,ratio] of Object.entries({relative:0,grid:0,wide:16/9,portrait:9/16,square:1})){
   for(let n=1;n<=6;n++){
    assert.ok(w.__quadStart(Array.from({length:n},(_,i)=>source(i)),{settings:{layout}}));
    btn(w.root,'自动排布').click();
    const tiles=boxes(w);
    assert.equal(tiles.length,n);
    tiles.forEach(([x,y,a,b],i)=>{
     assert.ok(x>=-1e-6&&y>=-1e-6&&x+a<=100.000001&&y+b<=100.000001);
     if(ratio)assert.ok(Math.abs(a*iw/(b*ih)-ratio)<1e-5);
     for(const [u,v,c,d] of tiles.slice(0,i))
      assert.ok(u+c<=x+1e-5||x+a<=u+1e-5||v+d<=y+1e-5||y+b<=v+1e-5);
    });
    w.__quadClose();
   }
  }
 }
});
test('refresh restores layout, fit, playing, zero time/volume and muted state',async t=>{
 const chrome=browser(),data=chrome.storage.session.data;
 data['playlist:1']=[source(1),source(2)];
 const w=page(t,chrome);await turn();
 const v=w.root.querySelector('video');v.onloadedmetadata();
 w.root.querySelector('.choice').click();
 btn(w.root,'横屏优先').click();
 btn(w.root,'完整画面').click();
 v.currentTime=0;v.volume=0;v.muted=true;await v.play();
 const prev=boxes(w);
 w.dispatchEvent(new w.Event('pagehide'));
 assert.equal(data['playback:1'].layout,'wide');
 const fresh=page(t,chrome);await turn();
 const video=fresh.root.querySelector('video');video.onloadedmetadata();
 assert.deepEqual(boxes(fresh),prev);
 assert.equal(video.style.objectFit,'contain');
 assert.deepEqual([video.currentTime,video.volume,video.muted,video.paused],[0,0,true,false]);
});
test('playlist sync, same URL tabs, other windows, close, empty and refill',async t=>{
 const chrome=browser(),w=page(t,chrome);await turn();
 const add=id=>chrome.runtime.sendMessage({type:'playlist',action:'add',source:source(id),windowId:id>10?2:1});
 await Promise.all([add(1),add(2),add(11)]);
 const main=w.root.querySelector('video');
 assert.equal(boxes(w).length,2);
 chrome.tabs.onRemoved.emit(2,{windowId:1});await turn();
 assert.equal(boxes(w).length,1);
 assert.equal(w.root.querySelector('video'),main);
 w.root.querySelector('.meta [title="关闭此视频"]').click();await turn();
 assert.equal(w.__quadSync,undefined);
 assert.equal(chrome.storage.session.data['playlist:2'].length,1);
 await add(3);assert.equal(boxes(w).length,1);
 assert.equal(w.root.querySelector('video').src,source(3).src);
});
test('settings reject conflicts and apply the custom jump key and step',async t=>{
 const chrome=browser(),prefs=page(t,chrome,'options');await turn();
 const el=id=>prefs.document.getElementById(id);
 el('forward').value='Space';el('save').click();
 assert.match(el('status').textContent,/重复/);
 el('forward').value='KeyL';el('seekSeconds').value='30';el('save').click();await turn();
 chrome.storage.session.data['playlist:1']=[source(1)];
 const w=page(t,chrome);await turn();
 const video=w.root.querySelector('video');video.onloadedmetadata();
 w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'ArrowRight'}));
 assert.equal(video.currentTime,18);
 w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyL'}));
 assert.equal(video.currentTime,48);
});
test('diagnostics distinguish loading, direct playback and fallback sources',async t=>{
 const chrome=browser();
 chrome.storage.session.data['playlist:1']=[source(1),...['blob','mse','iframe','drm'].map((reason,i)=>source(i+2,{src:'',reason}))];
 const w=page(t,chrome);await turn();
 btn(w.root,'更多操作').click();
 btn(w.root,'状态').click();
 const panel=w.root.querySelector('.status-panel');
 for(const hint of ['加载中','blob','MediaSource','内嵌网页','受保护'])assert.ok(panel.textContent.includes(hint));
 const v=w.root.querySelector('video');v.onloadedmetadata();await v.play();
 assert.match(panel.textContent,/播放中/);
 v.onerror();assert.match(panel.textContent,/加载失败/);
});
test('popup adds just the active source, reuses player, removes and clears across origins',async t=>{
 const chrome=browser(),calls=[];
 let active=1;
 chrome.tabs.query=async()=>[{id:active,windowId:1,url:'https://site'+active+'.test/play'}];
 chrome.scripting={executeScript:async({target,args})=>{
  calls.push(target.tabId);
  return [{result:source(target.tabId,{page:args[0]+'/play'})}];
 }};
 chrome.runtime.getURL=name=>'chrome-extension://test/'+name;
 chrome.runtime.getContexts=async()=>[{tabId:98}];
 chrome.tabs.update=async id=>calls.push(id);
 const a=page(t,chrome,'popup');await turn();
 a.document.getElementById('add').click();await turn();
 active=2;
 const b=page(t,chrome,'popup');await turn();
 const player=page(t,chrome);await turn();
 const el=id=>b.document.getElementById(id);
 el('add').click();await turn();
 assert.equal(boxes(player).length,2);
 assert.equal(el('openCurrent').disabled,true);
 b.close=()=>{};
 el('open').click();await turn();
 assert.deepEqual(calls,[1,2,98]);
 b.document.querySelector('li button').click();await turn();
 assert.equal(boxes(player).length,1);
 assert.equal(el('openCurrent').disabled,false);
 el('clear').click();await turn();
 assert.equal(player.__quadSync,undefined);
});
test('current page respects origin, swap starts from the original box and closed tabs disappear',async t=>{
 const chrome=browser();
 const w=page(t,chrome,'options','https://site.test/watch');
 w.eval(read('wall.js'));
 assert.equal(w.__quadStart([source(3,{page:'https://other.test'})]),false);
 const items=[source(1),source(2)];
 chrome.storage.session.data['playlist:1']=items;
 assert.ok(w.__quadStart(items));
 w.root.querySelector('.wall').getBoundingClientRect=()=>({width:1000,height:500});
 const tiles=[...w.root.querySelectorAll('section')];
 tiles.forEach(tile=>tile.getBoundingClientRect=()=>{
  const left=parseFloat(tile.style.left)*10;
  return {left,right:left+500,top:0,bottom:500};
 });
 function pointer(target,type,x){
  target.dispatchEvent(new w.MouseEvent(type,{bubbles:true,clientX:x,clientY:200,button:0}));
 }
 pointer(tiles[0],'pointerdown',200);
 pointer(w,'pointermove',700);
 pointer(w,'pointerup',700);
 btn(w.root,'自动排布').click();
 assert.deepEqual(boxes(w).map(b=>b[0]),[50,0]);
 chrome.tabs.onRemoved.emit(2,{windowId:1});await turn();
 assert.equal(boxes(w).length,1);
 w.__quadClose();
});
test('source scan reports iframe, blob, MediaSource, DRM, stream and direct video',async t=>{
 const chrome=browser();
 chrome.tabs.query=async()=>[{id:1,windowId:1,url:'https://site.test/watch'}];
 const w=page(t,chrome,'popup','https://site.test/watch');await turn();
 const doc=w.document;
 const scan=()=>w.readVideo(w.location.origin);
 assert.equal(scan().reason,'missing');
 const f=doc.createElement('iframe');
 Object.defineProperty(f,'contentDocument',{value:null});
 doc.body.append(f);
 assert.equal(scan().reason,'iframe');
 const video=doc.createElement('video');
 doc.body.append(video);
 video.src='blob:https://site.test/item';
 assert.equal(scan().reason,'blob');
 video.srcObject=new class MediaSourceHandle {};
 assert.equal(scan().reason,'mse');
 video.srcObject={};
 assert.equal(scan().reason,'stream');
 video.srcObject=null;
 video.src='https://media.test/item.mp4';
 Object.defineProperty(video,'mediaKeys',{value:{},configurable:true});
 assert.equal(scan().reason,'drm');
 assert.equal(scan().src,'');
 delete video.mediaKeys;
 await video.play();
 assert.equal(scan().src,video.src);
 assert.equal(video.paused,true);
});
test('source scan skips ad video candidates and extension fallback does not create refused iframe',async t=>{
 const chrome=browser();
 chrome.tabs.query=async()=>[{id:1,windowId:1,url:'https://njavtv.com/watch'}];
 const w=page(t,chrome,'popup','https://njavtv.com/watch');await turn();
 const ad=w.document.createElement('video'),main=w.document.createElement('video');
 ad.className='video-ad preroll';main.className='main-player';
 ad.src='https://ads.test/ad.mp4';main.src='blob:https://njavtv.com/main';
 ad.getBoundingClientRect=()=>({width:1280,height:720});main.getBoundingClientRect=()=>({width:640,height:360});
 w.document.body.append(ad,main);
 const selected=w.readVideo(w.location.origin);
 assert.equal(selected.reason,'blob');
 assert.equal(selected.adSkipped,true);
 const player=page(t,chrome);
 assert.ok(player.__quadStart([source(1,{page:'https://njavtv.com/watch',src:'',reason:'blob'})]));
 assert.equal(player.root.querySelectorAll('iframe').length,0);
 assert.ok(player.root.querySelector('.fallback-message'));
});
test('crop excludes site chrome across letterboxing, zoom, portrait and playback tile sizes',async t=>{
 const w=page(t,browser());await turn();
 const crop=w.PlayWallCapture.geometry;
 const r={x:160,y:120,width:960,height:540,vw:1600,vh:900};
 for(const [fw,fh] of [[1600,900],[1920,1080],[1280,960],[2400,900]]){
  for(const [tw,th] of [[1024,1076],[480,270],[800,230]]){
   for(const fill of [true,false]){
    const box=crop(r,fw,fh,tw,th,fill);
    const scale=Math.min(fw/1600,fh/900),zoom=parseFloat(box.width)/fw;
    const left=parseFloat(box.left)+((fw-scale*1600)/2+160*scale)*zoom;
    const top=parseFloat(box.top)+((fh-scale*900)/2+120*scale)*zoom;
    const desired=(fill?Math.max:Math.min)(tw/960,th/540);
    assert.ok(Math.abs(left-(tw-960*desired)/2)<1e-6);
    assert.ok(Math.abs(top-(th-540*desired)/2)<1e-6);
    const [a,b,c,d]=box.clipPath.slice(6,-1).split(' ').map(parseFloat);
    assert.ok(Math.abs(parseFloat(box.width)-b-d-960*desired)<1e-6);
    assert.ok(Math.abs(parseFloat(box.height)-a-c-540*desired)<1e-6);
   }
  }
 }
 assert.equal(crop({...r,y:-80},1280,720,100,100,false),null);
 assert.equal(crop(r,0,0,100,100,false),null);
});
test('single video fullscreen restores the grid and leaves the other player running',async t=>{
 const chrome=browser();
 chrome.storage.session.data['playlist:1']=[source(1),source(2)];
 const w=page(t,chrome);await turn();
 const doc=w.document,host=w.root.host,tiles=[...w.root.querySelectorAll('section')];
 const videos=tiles.map(tile=>tile.querySelector('video'));
 const previous=boxes(w);
 for(const v of videos){v.onloadedmetadata();await v.play()}
 function setFullscreen(element){
  doc.fullscreenElement=element;
  doc.dispatchEvent(new w.Event('fullscreenchange'));
 }
 host.requestFullscreen=async()=>setFullscreen(host);
 doc.exitFullscreen=async()=>setFullscreen(null);
 btn(tiles[1],'单格全屏').click();await turn();
 assert.equal(doc.fullscreenElement,host);
 assert.equal(tiles[0].inert,true);assert.equal(videos[0].paused,false);
 assert.equal(tiles[1].classList.contains('solo-video'),true);
 assert.equal(videos[1].style.objectFit,'contain');
 setFullscreen(null);
 assert.equal(videos[1].style.objectFit,'cover');
 assert.equal(tiles[0].inert,false);
 assert.deepEqual(boxes(w),previous);
 setFullscreen(host);
 btn(tiles[0],'单格全屏').click();
 btn(tiles[0],'退出单格全屏').click();
 assert.equal(doc.fullscreenElement,host);
 assert.deepEqual(boxes(w),previous);
 setFullscreen(null);
 host.requestFullscreen=async()=>{throw Error('blocked')};
 btn(tiles[1],'单格全屏').click();await turn();
 assert.equal(tiles[1].classList.contains('solo-video'),true);
 w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'Escape'}));
 assert.equal(tiles[1].classList.contains('solo-video'),false);
});
test('two captured players use their own source clocks, controls, viewport and cleanup',async t=>{
 const chrome=browser(),targets=[],requested=[],stopped=[];
 chrome.tabs.onActivated=event();
 chrome.tabs.get=async id=>({id,windowId:1,active:false});
 chrome.tabs.query=async()=>[{id:1,windowId:1,url:'https://www.bilibili.com/video/test'}];
 chrome.tabCapture={getMediaStreamId:async({targetTabId})=>{
  requested.push(targetTabId);return 'stream-'+targetTabId;
 }};
 for(const id of [1,2]){
  const onConnect=event();
  const src=page(t,{...chrome,runtime:{...chrome.runtime,onConnect}},'popup','https://www.bilibili.com/video/test'+id);
  await turn();
  src.innerWidth=1600;src.innerHeight=900;
  const video=src.document.createElement('video');
  const player=src.document.createElement('div');player.id='bilibili-player';
  player.append(video);src.document.body.append(player);
  const rect={left:160,top:120,width:960,height:540};
  // First player lacks popover support and uses the original crop. Second supports staging.
  if(id===2){
   video.style.setProperty('width','960px','important');
   video.showPopover=()=>{video.staged=true};
   video.hidePopover=()=>{video.staged=false};
   Object.defineProperties(video,{videoWidth:{value:1920},videoHeight:{value:1080}});
  }
  video.getBoundingClientRect=()=>video.staged&&video.style.width==='100vw'?
   {left:0,top:0,width:src.innerWidth,height:src.innerHeight}:rect;
  video.src='blob:https://www.bilibili.com/test'+id;
  video.currentTime=30*id;await video.play();
  const item=src.readVideo(src.location.origin);
  await chrome.runtime.sendMessage({type:'playlist',action:'add',windowId:1,source:{...item,tabId:id}});
  targets[id]={src,video,rect,onConnect};
 }
 assert.deepEqual(requested,[]);
 chrome.tabs.connect=(id,{name})=>{
  const toPlayer=event(),toSource=event(),onDisconnect=event();
  const src={name,sender:{id:chrome.runtime.id},onMessage:toSource,onDisconnect,
   postMessage:m=>toPlayer.emit(structuredClone(m)),disconnect:()=>onDisconnect.emit()};
  queueMicrotask(()=>targets[id].onConnect.emit(src));
  return {...src,onMessage:toPlayer,postMessage:m=>toSource.emit(m)};
 };
 const w=page(t,chrome);
 Object.defineProperty(w.navigator,'mediaDevices',{value:{getUserMedia:async c=>{
  const id=c.video.mandatory.chromeMediaSourceId;
  assert.equal(c.audio.mandatory.chromeMediaSourceId,id);
  const track={stop:()=>stopped.push(id),addEventListener(){}};
  return {id,getTracks:()=>[track],getVideoTracks:()=>[track]};
 }}});
 await turn();
 assert.deepEqual(requested,[1,2]);
 const tiles=[...w.root.querySelectorAll('section')];
 for(const [i,tile] of tiles.entries()){
  const v=tile.querySelector('video');
  assert.equal(v.srcObject.id,'stream-'+(i+1));
  Object.defineProperties(v,{videoWidth:{value:1600},videoHeight:{value:900}});
  Object.defineProperties(v.parentElement,{clientWidth:{value:480},clientHeight:{value:270}});
  v.onloadedmetadata();
  assert.equal(v.style.left,i?'0px':'-80px');assert.equal(v.style.top,i?'0px':'-60px');
  assert.equal(v.style.visibility,'visible');
 }
 const original=targets[2].video;
 assert.equal(original.staged,true);
 assert.equal(original.style.height,'100vh');
 chrome.tabs.onActivated.emit({windowId:1,tabId:2});
 assert.equal(original.staged,false);
 assert.equal(original.style.width,'960px');
 assert.equal(original.style.getPropertyPriority('width'),'important');
 assert.equal(original.hasAttribute('popover'),false);
 chrome.tabs.onActivated.emit({windowId:1,tabId:77});
 assert.equal(original.staged,true);
 btn(tiles[1],'整页').click();assert.equal(original.staged,false);
 btn(tiles[1],'仅视频').click();assert.equal(original.staged,true);
 const tile=tiles[0],v=tile.querySelector('video');
 assert.equal(tile.querySelector('.clock').textContent,'00:30 / 06:00');
 btn(tile,'暂停').click();await turn();
 assert.equal(targets[1].video.paused,true);assert.equal(targets[2].video.paused,false);
 assert.equal(v.paused,false);
 btn(tile,'快进').click();assert.equal(targets[1].video.currentTime,40);
 const seek=tile.querySelector('input');seek.value=500;seek.oninput();
 assert.equal(targets[1].video.currentTime,180);
 assert.equal(targets[2].video.currentTime,60);
 btn(tile,'整页').click();assert.equal(v.style.left,'0px');
 btn(tile,'仅视频').click();
 const {src,rect}=targets[1];rect.top=90;src.dispatchEvent(new src.Event('scroll'));
 assert.equal(v.style.top,'-45px');
 rect.top=-120;src.dispatchEvent(new src.Event('scroll'));
 assert.equal(v.style.visibility,'hidden');
 src.dispatchEvent(new src.Event('pagehide'));
 assert.deepEqual(stopped,['stream-1']);
 assert.ok(tile.querySelector('.fallback-message'));
 w.__quadClose();assert.deepEqual(stopped,['stream-1','stream-2']);
 assert.equal(original.staged,false);assert.equal(original.style.width,'960px');
 assert.equal(original.style.height,'');
});
test('capture failures and late streams release their connections without showing the page',async t=>{
 const chrome=browser(),ports=[],errors=[];
 chrome.tabs.connect=()=>{
  const port={onMessage:event(),onDisconnect:event(),disconnect(){this.closed=true}};
  ports.push(port);return port;
 };
 const w=page(t,chrome);await turn();
 const info={rect:{vw:1000,vh:700,x:100,y:50,width:800,height:450}};
 const connect=()=>w.PlayWallCapture.connect(source(1),w.document.createElement('video'),()=>{},err=>errors.push(err));
 chrome.tabCapture={getMediaStreamId:async()=>{throw Error('denied')}};
 connect();ports[0].onMessage.emit(info);await turn();
 assert.ok(ports[0].closed);assert.match(errors[0],/无法捕获/);
 let resolve,stopped=0;
 chrome.tabCapture.getMediaStreamId=async()=>'one-use';
 Object.defineProperty(w.navigator,'mediaDevices',{value:{getUserMedia:()=>new Promise(r=>resolve=r)}});
 const session=connect();ports[1].onMessage.emit(info);await turn();
 session.close();
 resolve({getTracks:()=>[{stop:()=>stopped++},{stop:()=>stopped++}]});await turn();
 assert.equal(stopped,2);assert.equal(errors.length,1);
});
test('compact controls toggle playback, audio and configured jumps across videos',async t=>{
 const chrome=browser();
 chrome.storage.session.data['playlist:1']=[source(1),source(2)];
 chrome.storage.local.data.playwallSettings={seekSeconds:15};
 const w=page(t,chrome);await turn();
 const dock=w.root.querySelector('.top'),videos=[...w.root.querySelectorAll('video')];
 videos.forEach(v=>v.onloadedmetadata());
 assert.equal(dock.querySelectorAll('button').length,9);
 for(const b of dock.querySelectorAll('button'))assert.ok(b.getAttribute('aria-label'));
 btn(dock,'全部播放').click();
 assert.ok(videos.every(v=>!v.paused));
 btn(dock,'全部暂停').click();
 assert.ok(videos.every(v=>v.paused));
 btn(dock,'全部静音').click();
 assert.ok(videos.every(v=>v.muted));
 btn(dock,'全部开声').click();
 assert.ok(videos.every(v=>!v.muted));
 btn(dock,'全部快进 15').click();
 assert.ok(videos.every(v=>v.currentTime===33));
 btn(dock,'全部后退 15').click();
 assert.ok(videos.every(v=>v.currentTime===18));
});
test('menus hold the dock open, support keyboard navigation and return focus on Escape',async t=>{
 const chrome=browser();
 chrome.storage.session.data['playlist:1']=[source(1)];
 const w=page(t,chrome);await turn();
 const {bar,ball}=dockFixture(w);
 let timeout;
 const schedule=w.setTimeout.bind(w);
 w.setTimeout=(fn,ms,...args)=>ms===1500?(timeout=fn,0):schedule(fn,ms,...args);
 const choice=bar.querySelector('.choice');
 choice.click();timeout();
 assert.equal(ball.getAttribute('aria-expanded'),'true');
 assert.equal(w.root.activeElement.textContent,'相对位置');
 const key=code=>w.dispatchEvent(new w.KeyboardEvent('keydown',{code}));
 key('ArrowDown');
 assert.equal(w.root.activeElement.textContent,'监控墙');
 key('Escape');
 assert.equal(w.root.activeElement,choice);
 assert.equal(choice.getAttribute('aria-expanded'),'false');
 choice.click();btn(w.root,'方形优先').click();
 assert.equal(choice.textContent,'方形优先');
 choice.click();btn(w.root,'重置布局').click();
 assert.equal(choice.textContent,'相对位置');
 btn(bar,'更多操作').click();btn(w.root,'状态与诊断').click();
 assert.equal(w.root.activeElement.title,'关闭状态面板');
 w.root.querySelector('.wall').dispatchEvent(new w.MouseEvent('pointerdown',{bubbles:true}));
 assert.ok(w.root.querySelector('.status-panel').classList.contains('off'));
});
test('preview edits stay local until saved, conflicts open the shortcut tab',async t=>{
 const chrome=browser(),w=page(t,chrome,'options');await turn();
 const el=id=>w.document.getElementById(id);
 const ball=el('ball');
 ball.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowLeft'}));
 assert.equal(el('edge').value,'left');
 assert.equal(ball.style.left,'5%');
 assert.equal(chrome.storage.local.data.playwallBall,undefined);
 el('canvasTab').click();
 el('layout').value='portrait';el('layout').dispatchEvent(new w.Event('input',{bubbles:true}));
 const tile=w.document.querySelector('.tile');
 assert.ok(Math.abs(parseFloat(tile.style.width)*1.6/parseFloat(tile.style.height)-9/16)<1e-5);
 el('full').value='Space';el('save').click();
 assert.equal(el('keys').hidden,false);
 assert.equal(w.document.querySelectorAll('[aria-invalid=true]').length,2);
 el('full').value='KeyF';el('full').dispatchEvent(new w.Event('input',{bubbles:true}));
 w.document.dispatchEvent(new w.KeyboardEvent('keydown',{ctrlKey:true,code:'KeyS'}));await turn();
 assert.equal(chrome.storage.local.data.playwallBall.edge,'left');
 assert.equal(chrome.storage.local.data.playwallSettings.layout,'portrait');
});
test('empty player can refill, and the popup shows capacity without blank rows',async t=>{
 const chrome=browser();
 chrome.tabs.query=async()=>[{id:7,windowId:1,url:'https://site.test/new'}];
 const w=page(t,chrome),popup=page(t,chrome,'popup');await turn();
 assert.equal(w.document.body.hidden,false);
 assert.equal(popup.document.getElementById('empty').hidden,false);
 const items=Array.from({length:6},(_,i)=>source(i+1));
 await chrome.storage.session.set({'playlist:1':items});
 assert.equal(w.document.body.hidden,true);
 assert.equal(popup.document.querySelectorAll('li').length,6);
 assert.ok(popup.document.getElementById('add').disabled);
 await chrome.storage.session.remove('playlist:1');
 assert.equal(w.document.body.hidden,false);
 assert.equal(popup.document.querySelectorAll('li').length,0);
 assert.ok(!popup.document.getElementById('add').disabled);
});
