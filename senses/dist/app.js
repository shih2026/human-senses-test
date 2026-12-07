'use strict';
const app=document.querySelector('#app'), notice=document.querySelector('#notice');
const key='senses-field-lab-v1', duration=45*60000;
const names=['三盆水溫覺','正片後像','負片後像','視覺錯覺','辣椒與痛覺','回顧與繳交'];
let state, disposers=[], submitting=false;
function clearView(){for(const fn of disposers.splice(0))fn();app.replaceChildren();document.body.classList.remove('focus');}
function save(){if(state)state.layoutVersion=2;if(state && Date.now()<state.expiry)try{localStorage.setItem(key,JSON.stringify(state));}catch{notice.textContent='目前瀏覽器無法暫存，請保持本頁開啟。';}}
function expired(){if(!state||Date.now()<state.expiry)return false;reset();notice.textContent='45 分鐘已到，本機草稿已清除。';return true;}
function reset(){state=null;localStorage.removeItem(key);submitting=false;notice.textContent='';home();}
function home(){clearView();app.innerHTML='<section class="hero"><div class="hero-copy"><p class="eyebrow">國中自然科學　／　神經系統</p><h1>人體感覺<br>實驗手冊</h1><p>跟著 mushroom 動手測試，記下雙手與雙眼告訴你的事。</p><button class="primary" id="start">開始實驗</button></div><img class="hero-art" src="assets/hero.svg" alt="mushroom 準備好實驗器材"></section><section class="stations"><h2>今天的探究路線</h2><div class="route">'+names.map((n,i)=>'<span class="station-chip"><small>'+String(i+1).padStart(2,'0')+'</small> '+n+'</span>').join('')+'</div><p>兩人一組，各自記錄。開始後，草稿保留 45 分鐘。</p></section>';document.querySelector('#start').onclick=()=>{state={id:crypto.randomUUID(),expiry:Date.now()+duration,index:0,answers:{}};notice.textContent='';save();draw();};}
function next(){if(expired())return;if(state.extra&&state.index===window.touchPages.length-1){reset();return;}state.index++;save();draw();}
function draw(){if(expired())return;clearView();const p=state.extra?window.touchPages[state.index]:window.pages[state.index],station=p?.station||6;app.innerHTML='<div class="stepbar"><span>'+(state.extra?'延伸活動　兩點觸覺':'第 '+station+' 站　'+names[station-1])+'</span><span id="clock"></span><button type="button" class="secondary" id="restart">重新開始</button></div><section class="card"><h1 tabindex="-1"></h1><div id="experiment"></div><nav class="actions"><button class="secondary" id="back">上一步</button><button class="primary" id="advance" disabled>下一頁</button></nav></section>';app.querySelector('#restart').onclick=()=>{if(!submitting&&confirm('要清除這份草稿，回到首頁嗎？'))reset();};app.querySelector('h1').textContent=p?.title||'我的實驗紀錄';app.querySelector('h1').focus();const box=app.querySelector('#experiment'),advance=app.querySelector('#advance'),back=app.querySelector('#back');back.disabled=state.index===0;back.onclick=()=>{if(submitting||expired())return;state.index--;save();draw();};advance.onclick=next;const ready=v=>advance.disabled=!v;if(p && [1,2].includes(station) && (state.index===0 || window.pages[state.index-1]?.station!==station)){const tip=document.createElement('aside');tip.className='assistant';tip.innerHTML='<img width="48" height="48" src="assets/mushroom.png" alt="mushroom"><span>'+({1:'先把甲盆溫熱水、乙盆室溫水、丙盆涼水排好，再開始操作。',2:'這次換你控制翻頁速度。',5:'找位同伴，猜點數時把視線移開。'})[station]+'</span>';box.append(tip);}if(p)p.render({box,data:state,save,ready,cleanup:fn=>disposers.push(fn)});else review(box,advance);if(state.extra&&state.index===window.touchPages.length-1)advance.textContent="完成延伸活動";tick();window.scrollTo(0,0);}
function review(box,advance){const summary=document.createElement('dl');for(const item of window.senseSummary(state)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=item.label;dd.textContent=item.value;summary.append(dt,dd);}box.append(summary);const fields=[['class_code','班級',Array.from({length:21},(_,i)=>String(701+i)).concat('其他')],['seat','座號',Array.from({length:30},(_,i)=>String(i+1).padStart(2,'0'))],['student_name','姓名',null]];
for(const [key,label,options] of fields){
 const wrapper=document.createElement('label'),field=document.createElement(options?'select':'input');wrapper.textContent=label;field.setAttribute('aria-label',label);
 if(options){field.add(new Option('請選擇',''));for(const value of options)field.add(new Option(value,value));}else field.maxLength=40;
 field.value=state[key]||'';field.oninput=()=>{state[key]=field.value;save();check()};wrapper.append(field);box.append(wrapper);
}
function check(){advance.disabled=submitting||!fields.every(([key])=>state[key]?.trim());}advance.textContent='確認繳交';check();const status=document.createElement('p');status.setAttribute('role','status');box.append(status);const download=document.createElement('button');download.className='secondary';download.textContent='下載我的紀錄';download.onclick=()=>{if(expired())return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.download='人體感覺實驗紀錄.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};box.append(download);
advance.onclick=async()=>{if(expired()||submitting)return;const id=state.id;submitting=true;check();app.querySelector('#back').disabled=true;try{const result=await window.submitSenses({submission_id:id,class_code:state.class_code.trim(),seat:state.seat,student_name:state.student_name.trim(),answers:state.answers,touch_trials:state.answers.touch_trials||[]});if(state?.id!==id)return;reset();clearView();app.innerHTML='<section class="card"><h1>實驗紀錄已收件</h1><p id="receipt"></p><button id="extra" class="primary">開始延伸活動・兩點觸覺</button><button id="finish" class="secondary">回到首頁</button></section>';app.querySelector('#receipt').textContent='收件編號 '+result.receipt+'　'+(result.sheet_status==='synced'?'試算表已同步':'試算表同步中');app.querySelector('#finish').onclick=home;app.querySelector('#extra').onclick=startExtra;}catch(e){if(state?.id===id){status.textContent=e.message;submitting=false;check();app.querySelector('#back').disabled=false;}}};}
function startExtra(){state={id:crypto.randomUUID(),expiry:Date.now()+duration,index:0,extra:true,answers:{}};save();draw();}
const menu=document.querySelector('#menu');
document.querySelector('#contents').onclick=()=>{menu.showModal();menu.querySelector('input').value='';menu.querySelector('.menu-error').textContent='';};
menu.querySelector('.unlock').onclick=()=>{
 if(menu.querySelector('input').value!=='feelgood'){menu.querySelector('.menu-error').textContent='密碼不正確';return;}
 menu.querySelector('form').hidden=true;const choices=menu.querySelector('.menu-choices');choices.replaceChildren();
 for(const [i,name] of [...names,'延伸活動・兩點觸覺'].entries()){
  const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{if(submitting)return;menu.close();if(i===6){if(state&&!state.extra&&!confirm('進入延伸活動將清除目前的主線草稿。確定繼續？'))return;startExtra();return;}if(!state||state.extra||Date.now()>=state.expiry)state={id:crypto.randomUUID(),expiry:Date.now()+duration,answers:{}};
 state.index=i===5?window.pages.length:window.pages.findIndex(p=>p.station===i+1);save();draw();};choices.append(b);
 }
};
menu.addEventListener('close',()=>{menu.querySelector('form').hidden=false;menu.querySelector('.menu-choices').replaceChildren();});
menu.querySelector('form').onsubmit=e=>{e.preventDefault();menu.querySelector('.unlock').click();};
menu.querySelector('.close').onclick=()=>menu.close();
function tick(){if(!state||expired())return;const minutes=Math.ceil((state.expiry-Date.now())/60000);const el=document.querySelector('#clock');if(el)el.textContent='草稿剩 '+minutes+' 分鐘';if(minutes<=5&&!state.warned){state.warned=true;notice.textContent='草稿剩不到 5 分鐘，請留意繳交時間。';save();}}
try{state=JSON.parse(localStorage.getItem(key));}catch{}if(state?.answers && !state.layoutVersion && Number.isInteger(state.index)){
 const old=state.index;
 const station=old<5?1:old<10?2:old<13?3:old<17?4:old<20?3:old<26?5:6;
 state.index=old<10?old:station===6?window.pages.length:window.pages.findIndex(p=>p.station===station);
 delete state.reflection;delete state.student_code;save();
}
if(state&&Number.isInteger(state.index)&&state.index>=0&&state.index<=window.pages.length&&state.answers&&Number.isFinite(state.expiry))draw();else home();setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
