'use strict';
const defaults={layout:'relative',defaultFit:'cover',autoHideMs:1500,seekSeconds:10,
 keys:{toggle:'Space',back:'ArrowLeft',forward:'ArrowRight',full:'KeyF'}};
const $=id=>document.getElementById(id);
const actions={toggle:'播放 / 暂停',back:'后退',forward:'快进',full:'全屏 / 退出全屏'};
for(const [id,name] of Object.entries(actions)){
 const label=document.createElement('label'),select=document.createElement('select');
 label.className='row';label.textContent=name;select.id=id;
 select.add(new Option('关闭',''));
 for(const [code,text] of Object.entries({Space:'空格',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'}))
  select.add(new Option(text,code));
 for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')select.add(new Option(letter,'Key'+letter));
 label.append(select);$('bindings').append(label);
}
PlayWallUI.decorate(document);
$('version').textContent='v'+(chrome.runtime.getManifest?.().version||'');
const tabs=[...document.querySelectorAll('[role=tab]')];
const help={
 dock:'拖动预览中的小球试试停靠位置。在播放页拖动六点手柄可移动控制条，双击手柄恢复跟随。',
 canvas:'预览使用三个示例视频。新画布使用这里的默认值，恢复播放时会保留上次的布局。',
 keys:'鼠标停在哪格，快捷键就控制哪格。按住 Shift 再按播放或跳转键，可同时控制所有可控视频。'
};
function activate(tab){
 for(const item of tabs){
  const selected=item===tab,id=item.getAttribute('aria-controls');
  item.tabIndex=selected?0:-1;
  item.setAttribute('aria-selected',String(selected));
  $(id).hidden=!selected;
  if(selected)$('help').textContent=help[id];
 }
}
tabs.forEach((tab,index)=>{
 tab.onclick=()=>activate(tab);
 tab.onkeydown=e=>{
  const next={ArrowLeft:(index+2)%3,ArrowRight:(index+1)%3,Home:0,End:2}[e.key];
  if(next===undefined)return;
  e.preventDefault();activate(tabs[next]);tabs[next].focus();
 };
});
activate(tabs[0]);
for(const name of ['grid','back','play','forward','sound','more'])$('mini').append(PlayWallUI.icon(name));
const cells=[...document.querySelectorAll('.tile')];
function preview(){
 const boxes=PlayWallUI.preset(3,$('layout').value,1.6);
 cells.forEach((el,i)=>{
  const {x,y,w,h}=boxes[i];
  Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
  el.firstChild.style.backgroundSize=$('defaultFit').value==='contain'?'contain':'cover';
 });
 const edge=$('edge').value,offset=5+.9*Number($('offset').value),mode=$('bar').value;
 const bx=edge==='left'?5:edge==='right'?95:offset;
 const by=edge==='top'?8:edge==='bottom'?92:offset;
 const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
 const place=(el,x,y)=>Object.assign(el.style,{left:x+'%',top:y+'%'});
 const ballX=clamp(bx,5,95),ballY=clamp(by,8,92);
 place($('ball'),ballX,ballY);
 const side=mode==='left'||mode==='right'||(mode==='custom'&&customBar?.vertical);
 $('mini').classList.toggle('side',!!side);
 const marginX=side?6:19,marginY=side?31:10;
 let x=50,y=50;
 if(mode==='custom'&&customBar){
  x=marginX+customBar.x*(100-2*marginX);
  y=marginY+customBar.y*(100-2*marginY);
 }else if(mode==='follow'){
  x=ballX;y=ballY;
 }else if(mode==='top'||mode==='bottom')y=mode==='top'?marginY:100-marginY;
 else x=mode==='left'?marginX:100-marginX;
 x=clamp(x,marginX,100-marginX);y=clamp(y,marginY,100-marginY);
 if(Math.abs(ballX-x)<marginX+4&&Math.abs(ballY-y)<marginY+6){
  if(edge==='left'||edge==='right')x=ballX+(edge==='left'?1:-1)*(marginX+4);
  else y=ballY+(edge==='top'?1:-1)*(marginY+6);
 }
 place($('mini'),x,y);
}
function editPosition(edge,offset){
 $('edge').value=edge;$('offset').value=offset;
 positionEdited=true;updateOffset();dirty();
}
const ballButton=$('ball');
ballButton.onkeydown=e=>{
 const edge={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'top',ArrowDown:'bottom'}[e.key];
 if(edge){e.preventDefault();editPosition(edge,$('offset').value)}
};
ballButton.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return;
 const area=$('stage').getBoundingClientRect();
 ballButton.setPointerCapture(e.pointerId);
 ballButton.parentNode.classList.add('dragging');
 ballButton.onpointermove=ev=>{
  if(ev.pointerId!==e.pointerId)return;
  const x=ev.clientX-area.left,y=ev.clientY-area.top;
  const d={top:y,right:area.width-x,bottom:area.height-y,left:x};
  const edge=Object.keys(d).sort((a,b)=>d[a]-d[b])[0];
  const offset=edge==='top'||edge==='bottom'?x/area.width:y/area.height;
  editPosition(edge,Math.round((offset*100-5)/.9));
 };
 ballButton.onlostpointercapture=()=>{
  ballButton.onpointermove=null;ballButton.parentNode.classList.remove('dragging');
 };
};
function display(prefs){
 for(const id of Object.keys(defaults)){
  if(id!=='keys')$(id).value=prefs[id]??defaults[id];
 }
 for(const id in actions)$(id).value=prefs.keys?.[id]??defaults.keys[id];
}
function report(message,error=false){
 preview();
 $('status').style.color=error?'#ff879e':'#75dda9';
 $('status').textContent=message;
}
let customBar,positionEdited=false,otherEdited=false;
function updateOffset(){
 $('offsetLabel').textContent=['top','bottom'].includes($('edge').value)?'距左边':'距顶部';
 $('percent').value=$('offset').value+'%';
}
function displayPosition(ball,bar){
 if(ball){
  $('edge').value=ball.edge;
  $('offset').value=Math.round(ball.offset*100);
  updateOffset();
 }
 if(bar){
  if(bar.mode==='custom')customBar=bar;
  $('bar').querySelector('[value="custom"]').hidden=!customBar;
  $('bar').value=bar.mode;
 }
 preview();
}
for(const id of ['edge','offset','bar'])$(id).oninput=()=>{
 positionEdited=true;
 updateOffset();
};
const initialPosition={playwallBall:{edge:'right',offset:.5},playwallBar:{mode:'follow'}};
async function resetPosition(){
 await chrome.storage.local.set(initialPosition);
 positionEdited=false;customBar=null;
 displayPosition(initialPosition.playwallBall,initialPosition.playwallBar);
}
$('resetDock').onclick=()=>resetPosition().then(()=>report(otherEdited?'位置已重置，其他修改尚未保存':'已重置悬浮位置'))
 .catch(()=>report('重置位置失败，请重试。',true));
chrome.storage.local.onChanged.addListener(changes=>{
 if(!positionEdited)displayPosition(changes.playwallBall?.newValue,changes.playwallBar?.newValue);
});
async function save(value){
 try{
  const changes={playwallSettings:value};
  if(value===defaults)Object.assign(changes,initialPosition);
  else if(positionEdited){
   changes.playwallBall={edge:$('edge').value,offset:Number($('offset').value)/100};
   changes.playwallBar=$('bar').value==='custom'?customBar:{mode:$('bar').value};
  }
  await chrome.storage.local.set(changes);
  positionEdited=false;
  if(value===defaults)customBar=null;
  displayPosition(changes.playwallBall,changes.playwallBar);
  otherEdited=false;display(value);
  report(value===defaults?'已恢复默认设置':'已保存');
 }catch{report('保存失败，请重试。',true)}
}
$('save').onclick=()=>{
 const keys=Object.fromEntries(Object.keys(actions).map(id=>[id,$(id).value]));
 const enabled=Object.values(keys).filter(Boolean);
 const conflicts=Object.keys(actions).filter(id=>keys[id]&&enabled.filter(k=>k===keys[id]).length>1);
 if(conflicts.length){
  activate($('keysTab'));
  for(const id of conflicts)$(id).setAttribute('aria-invalid','true');
  $(conflicts[0]).focus();
  return report('快捷键重复，请为每项选择不同按键。',true);
 }
 return save({layout:$('layout').value,defaultFit:$('defaultFit').value,
  autoHideMs:Number($('autoHideMs').value),seekSeconds:Number($('seekSeconds').value),keys});
};
$('reset').onclick=()=>$('confirm').showModal();
$('cancel').onclick=()=>$('confirm').close();
$('applyReset').onclick=()=>{
 $('confirm').close();clearConflicts();save(defaults);
};
function clearConflicts(){
 for(const id in actions)$(id).removeAttribute('aria-invalid');
}
function dirty(e){
 if(e&&!['edge','offset','bar'].includes(e.target.id))otherEdited=true;
 clearConflicts();preview();
 $('status').style.color='var(--body)';
 $('status').textContent='有未保存的修改';
}
document.addEventListener('input',dirty);
document.addEventListener('change',dirty);
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'){
  e.preventDefault();
  if(!$('confirm').open)$('save').click();
 }
});
chrome.storage.local.get(['playwallSettings','playwallBall','playwallBar']).then(s=>{
 display(s.playwallSettings||{});
 displayPosition(s.playwallBall,s.playwallBar);
})
 .catch(()=>report('读取设置失败，请刷新页面。',true));
