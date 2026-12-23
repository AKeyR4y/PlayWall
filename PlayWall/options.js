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
async function save(value){
 try{
  await chrome.storage.local.set({playwallSettings:value});
  display(value);
  report(value===defaults?'已恢复默认设置':'已保存，下次打开画布时生效');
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
chrome.storage.local.get('playwallSettings').then(s=>display(s.playwallSettings||{}))
 .catch(()=>report('读取设置失败，请刷新页面。',true));
