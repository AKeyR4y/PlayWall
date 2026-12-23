'use strict';
const defaults={layout:'relative',defaultFit:'cover',autoHideMs:1500,seekSeconds:10};
const $=id=>document.getElementById(id);
async function load(){const s=(await chrome.storage.local.get('playwallSettings')).playwallSettings||{};const v={...defaults,...s};$('layout').value=v.layout;$('fit').value=v.defaultFit;$('hide').value=String(v.autoHideMs);$('seek').value=String(v.seekSeconds)}
async function save(){const value={layout:$('layout').value,defaultFit:$('fit').value,autoHideMs:Number($('hide').value),seekSeconds:Number($('seek').value)};await chrome.storage.local.set({playwallSettings:value});$('status').textContent='已保存，新打开的播放页会使用这些设置。'}
$('save').onclick=save;$('reset').onclick=async()=>{await chrome.storage.local.set({playwallSettings:defaults});await load();$('status').textContent='已恢复默认设置。'};load();
