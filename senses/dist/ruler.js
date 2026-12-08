'use strict';
const $=id=>document.getElementById(id);
const steps=[
 ['懸直','兩人一組，準備至少 30 公分的尺。主試者捏住大刻度的一端，讓 0 公分朝下。'],
 ['對齊','受試者把手靠桌邊，拇指、食指相距約 2 公分，指尖上緣對準 0，不碰尺。'],
 ['接住','主試者不預告就鬆手。受試者注視直尺，一看到尺動就夾住。'],
 ['讀數','保持手指位置，讀出手指上緣的刻度。例如上緣在 18 公分，就記 18。漏接請重做。'],
 ['重複','從零刻度重新對齊，共取得五次有效距離。把五次相加除以五，再查表。'],
 ['交換','交換主試者和受試者，維持相同的尺與起點，完成第二位同學的五次紀錄。']];
let step=0;
function guide(){const [name,desc]=steps[step];$('instruction').textContent='🍄 '+(step+1)+'／6　'+desc;$('cue').textContent=name;$('demo').className=[0,1,5].includes(step)?'align':'drop';$('hand').className=step===2?'pinch':'align'}
const body=$('records').tBodies[0],cells=[[],[]],key='senses-ruler-record-v1';
let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
$('date').value=saved.date||new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
for(let i=0;i<5;i++){const row=body.insertRow();row.insertCell().textContent='第 '+(i+1)+' 次（cm）';for(let j=0;j<2;j++){const el=document.createElement('input');el.type='number';el.step='any';el.min='0';el.setAttribute('aria-label',`第${j+1}位同學第${i+1}次距離（公分）`);el.value=saved.data?.[j]?.[i]??'';cells[j].push(el);row.insertCell().append(el);el.oninput=update}}
const outputs=['平均距離（cm）','推估時間（秒）'].map(label=>{const r=body.insertRow();r.insertCell().textContent=label;return [r.insertCell(),r.insertCell()]});
function update(){cells.forEach((col,j)=>{const valid=col.filter(e=>e.value!==''&&e.validity.valid);const avg=valid.reduce((s,e)=>s+e.valueAsNumber,0)/5;outputs[0][j].textContent=valid.length===5?avg.toFixed(2):valid.length+'／5 筆';outputs[1][j].textContent=valid.length===5?Math.sqrt(avg/490).toFixed(2):'—'});try{localStorage.setItem(key,JSON.stringify({date:$('date').value,data:cells.map(c=>c.map(e=>e.value))}))}catch{}}
$('date').oninput=update;update();
for(let d=2;d<=60;d+=2){const s=document.createElement('span');s.textContent=d+' cm → '+Math.sqrt(d/490).toFixed(2)+' 秒';$('lookup').append(s)}
$('more').onclick=()=>$('physics').showModal();$('close').onclick=()=>$('physics').close();
let state='idle',timer,frame,t0;
function stop(msg){clearTimeout(timer);cancelAnimationFrame(frame);state='idle';$('start').disabled=$('who').disabled=false;$('catcher').disabled=true;$('result').textContent='🍄 '+msg}
$('start').onclick=()=>{if(state!=='idle')return;const col=cells[$('who').selectedIndex];if(col.every(e=>e.value!=='')){stop('這位同學已有五筆。可切換同學，或先清空想重測的那一格。');return}state='waiting';$('stick').style.transform='none';$('start').disabled=$('who').disabled=true;$('catcher').disabled=false;$('result').textContent='準備好，請注視尺。';timer=setTimeout(()=>{frame=requestAnimationFrame(t=>{state='falling';t0=t;function draw(now){const y=490*((now-t0)/1000)**2;$('stick').style.transform='translateY('+Math.min(165,2+y*1.7)+'px)';if(y>=96){stop('尺已落出觀察窗。這次不計入，請再試一次。');return}frame=requestAnimationFrame(draw)}draw(t)})},2000+Math.random()*4000)};
$('catcher').onclick=()=>{if(state==='waiting'){stop('尺還沒動！請重新開始，看到它移動再接。');return}if(state!=='falling')return;const t=(performance.now()-t0)/1000,d=490*t*t;if(d>=96){stop('這次漏接，請重試。');return}const col=cells[$('who').selectedIndex],i=col.findIndex(e=>e.value==='');col[i].value=d.toFixed(1);update();stop('反應時間 '+t.toFixed(3)+' 秒，換算距離 '+d.toFixed(1)+' 公分，已填入第 '+(i+1)+' 次。螢幕與輸入裝置也會影響計時。')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state!=='idle')stop('已暫停，本次不計入。')});
function field(host,title){const f=document.createElement('fieldset'),l=document.createElement('legend');l.textContent=title;f.append(l);$(host).append(f);return f}
function feedback(f){const p=document.createElement('p');p.className='feedback';p.setAttribute('role','status');f.append(p);return txt=>{p.replaceChildren();if(txt){const img=document.createElement('img');img.src='assets/mushroom-think.png';img.alt='蘑菇小助手';p.append(img,document.createTextNode(txt))}}}
function button(parent,label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b}
function order(title,items,hint,answer){const f=field('activities',title),bank=document.createElement('div'),line=document.createElement('p');f.append(bank,line);let seq=[],note;const redraw=()=>{bank.replaceChildren();for(let k of items.map((_,i)=>(i+2)%items.length)){button(bank,items[k],()=>{seq.push(k);note('');redraw()}).disabled=seq.includes(k)}line.textContent=seq.map(k=>items[k]).join(' → ')||'依訊息傳遞的先後點選詞卡。'};button(f,'退回一格',()=>{seq.pop();note('');redraw()});button(f,'核對順序',()=>note(seq.length===items.length&&seq.every((k,i)=>k===i)?'可抄寫：'+answer:hint));note=feedback(f);redraw()}
const path=['眼內受器','感覺神經元','大腦','脊髓','運動神經元','手指肌肉'];
order('一、從看見尺落下到伸手接住',path,'先想想哪個器官接收光，再找出負責判斷的部位。',path.join(' → ')+'。');
function choice(host,title,options,correct,hint,answer){const f=field(host,title),many=correct.length>1,inputs=options.map((s,i)=>{const l=document.createElement('label'),e=document.createElement('input');e.type=many?'checkbox':'radio';e.name=title;e.onchange=()=>note('');l.append(e,' '+s);f.append(l);return e});button(f,'核對答案',()=>note(inputs.every((e,i)=>e.checked===correct.includes(i))?answer:hint));const note=feedback(f)}
choice('activities','二、哪些因素可能造成反應時間差異？（多選）',['專心程度','神經訊息傳遞的路徑長短','神經傳導速度','紀錄表的紙張顏色'],[0,1,2],'想一想，哪些因素會影響察覺尺動或傳遞訊息？','可抄寫：請填入兩人的實測秒數，寫出是否相同。專心程度、神經傳導速度與傳遞路徑長短都可能影響結果；單次比較無法確定原因。');
order('三、手碰到燙鍋時，縮手反射怎麼保護你？',['皮膚受器','感覺神經元','脊髓','運動神經元','手臂肌肉'],'從接收熱刺激的皮膚開始，找出縮手反射的中樞。','皮膚受器 → 感覺神經元 → 脊髓 → 運動神經元 → 手臂肌肉。迅速縮手可縮短接觸時間，減少傷害。');
[
 ['1. 看見尺滑落後，哪裡發出接尺指令？',['大腦','脊髓','小腦','腦幹'],0,'安安需要看見、判斷，再主動夾尺。'],
 ['2. 先平均五次距離，再查表，約是幾秒？',['0.20 秒','0.21 秒','0.22 秒','0.23 秒'],3,'先算（30＋28＋26＋24＋22）÷ 5，再找相同公分數的那一格。'],
 ['3. 哪一條接尺路徑合理？',['眼 → 脊髓 → 大腦 → 手指','眼 → 運動神經元 → 大腦 → 手指','眼 → 感覺神經元 → 脊髓 → 大腦 → 脊髓 → 手指',path.join(' → ')],3,'視覺訊息先送往腦部，運動指令再經脊髓傳往手指。'],
 ['4. 哪個動作與接尺的傳導路徑最相似？',['吸入胡椒打噴嚏','踩到尖物立刻縮腳','看見蚊子後伸手拍打','碰到熱杯立刻縮手'],2,'找出看見目標後，經判斷才主動做的動作。'],
 ['5. 安安五次的距離逐次縮短，這支持哪個推論？',['眼睛是受器','必須由神經系統控制','練習可能縮短接尺反應時間','接尺不需經過大腦'],2,'觀察五次數據的趨勢，想想哪個推論直接用到了這個變化。']
].forEach(([q,o,i,h])=>choice('questions',q,o,[i],h,'答對了！'+o[i]+'。'));
const names=['紅','藍','綠','紫'],english=['RED','BLUE','GREEN','PURPLE'],inks=['#c02632','#154fb8','#107442','#8131a0'];let trials=[],n,hits,total,onset,mode,active=false;const scores=[];
const buttons=names.map((s,i)=>button($('colors'),s,()=>answerColor(i)));
function showTrial(){const ink=trials[n],word=mode===0?ink:(ink+1+Math.floor(Math.random()*3))%4;$('word').style.color=inks[ink];$('word').textContent=(mode===2?english:names)[word];$('count').textContent='第 '+(n+1)+'／8 題　請選墨色';buttons.forEach(b=>b.disabled=true);requestAnimationFrame(()=>{if(!active)return;onset=performance.now();buttons.forEach(b=>b.disabled=false)})}
function answerColor(i){if(!active)return;total+=performance.now()-onset;hits+=Number(i===trials[n]);if(++n<8){showTrial();return}active=false;scores[mode]=hits+'／8 題正確，平均 '+(total/8000).toFixed(2)+' 秒／題';$('scores').replaceChildren();scores.forEach((s,k)=>{const p=document.createElement('p');p.textContent=$('condition').options[k].text+'：'+s;$('scores').append(p)});$('word').textContent='完成！';$('count').textContent='可切換條件再測一次。';buttons.forEach(b=>b.disabled=true);$('condition').disabled=$('run').disabled=false}
buttons.forEach(b=>b.disabled=true);$('run').onclick=()=>{mode=$('condition').selectedIndex;active=true;n=hits=total=0;trials=[0,1,2,3,0,1,2,3];for(let k=7;k>0;k--){let j=Math.floor(Math.random()*(k+1));[trials[k],trials[j]]=[trials[j],trials[k]]}$('condition').disabled=$('run').disabled=true;showTrial()};

const screens=[
 ...steps.map(([title],part)=>({id:'steps',title,part})),
 {id:'sim',title:'螢幕接尺台'},{id:'book',title:'填寫實驗紀錄'},{id:'compare',title:'計算與查表'},
 ...Array.from($('activities').children,(f,part)=>({id:'talk',title:f.querySelector('legend').textContent,part})),
 ...Array.from($('questions').children,(f,part)=>({id:'quiz',title:f.querySelector('legend').textContent,part})),
 {id:'stroop',title:'史特魯普效應測驗'}
];
let page=0;
function pauseRound(){
 if(!active)return;active=false;buttons.forEach(b=>b.disabled=true);
 $('condition').disabled=$('run').disabled=false;$('word').textContent='準備好了嗎？';
 $('count').textContent='這一輪已中止，請重新開始計時。';
}
function display(i){
 pauseRound();
 const entry=screens[i];if(!entry)return;
 if(state!=='idle')stop('離開觀察窗，本次不計入。');
 page=i;document.querySelectorAll('main > section').forEach(s=>s.hidden=s.id!==entry.id);
 document.querySelector('.intro').hidden=i!==0;
 if(entry.id==='steps'){step=entry.part;guide()}
 for(const [id,host] of [['talk','activities'],['quiz','questions']]){
   if(entry.id===id)Array.from($(host).children).forEach((f,j)=>f.hidden=j!==entry.part);
 }
 if(entry.id==='compare')$('averages').textContent=cells.map((_,j)=>['第一位','第二位'][j]+'同學：'+(outputs[1][j].textContent==='—'?'尚未滿五筆':outputs[0][j].textContent+' cm，約 '+outputs[1][j].textContent+' 秒')).join('　／　');
 $('progress').textContent='實驗進度　'+(i+1)+' ／ '+screens.length;
 $('prev').disabled=i===0;$('next').textContent=i===screens.length-1?'回到第一步':'下一步 →';
 window.scrollTo(0,0);
}
$('prev').onclick=()=>display(page-1);$('next').onclick=()=>display((page+1)%screens.length);
const menu=$('menu'),form=menu.querySelector('form'),choices=menu.querySelector('.menu-choices'),menuKey='senses-menu-until';let until=0;
function refresh(){try{until=Number(localStorage.getItem(menuKey))||until}catch{}const open=Date.now()<until;form.hidden=open;choices.replaceChildren();let last;
 screens.forEach(({id,title},i)=>{if(id!==last){const h=document.createElement('h3');h.textContent=$(id).querySelector('h2').textContent;choices.append(h);last=id}const free=['book','compare','stroop'].includes(id);const b=button(choices,title,()=>{if(!free&&Date.now()>=until){refresh();return}menu.close();display(i)});b.disabled=!free&&!open;});
}
$('contents').onclick=()=>{pauseRound();if(state!=='idle')stop('開啟目錄，本次不計入。');form.reset();menu.querySelector('.menu-error').textContent='';refresh();menu.showModal();menu.scrollTop=0};
form.onsubmit=e=>{e.preventDefault();if(form.querySelector('input').value!=='feelgood'){menu.querySelector('.menu-error').textContent='密碼不正確';return}until=Date.now()+45*60000;try{localStorage.setItem(menuKey,String(until))}catch{}refresh()};
menu.querySelector('.close').onclick=()=>menu.close();
display(0);
