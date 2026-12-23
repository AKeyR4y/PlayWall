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
function display(prefs){
 for(const id of Object.keys(defaults)){
  if(id!=='keys')$(id).value=prefs[id]??defaults[id];
 }
 for(const id in actions)$(id).value=prefs.keys?.[id]??defaults.keys[id];
}
function report(message,error=false){
 $('status').style.color=error?'#ff879e':'#75dda9';
 $('status').textContent=message;
}
let customBar,positionEdited=false;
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
$('resetDock').onclick=()=>resetPosition().then(()=>report('已重置悬浮位置'))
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
  display(value);
  report(value===defaults?'已恢复默认设置':'已保存');
 }catch{report('保存失败，请重试。',true)}
}
$('save').onclick=()=>{
 const keys=Object.fromEntries(Object.keys(actions).map(id=>[id,$(id).value]));
 const enabled=Object.values(keys).filter(Boolean);
 if(new Set(enabled).size!==enabled.length)return report('快捷键重复，请为每项选择不同按键。',true);
 return save({layout:$('layout').value,defaultFit:$('defaultFit').value,
  autoHideMs:Number($('autoHideMs').value),seekSeconds:Number($('seekSeconds').value),keys});
};
$('reset').onclick=()=>save(defaults);
document.addEventListener('change',()=>report('有未保存的修改'));
chrome.storage.local.get(['playwallSettings','playwallBall','playwallBar']).then(s=>{
 display(s.playwallSettings||{});
 displayPosition(s.playwallBall,s.playwallBar);
})
 .catch(()=>report('读取设置失败，请刷新页面。',true));
