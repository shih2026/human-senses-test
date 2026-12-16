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
function guide(){
 const [name,desc]=steps[step];
 $('instruction').textContent=desc;
 $('cue').textContent=name;
 $('guidePic').src='assets/'+['mushroom-laugh.png','mushroom-think.png','mushroom-jump.png','mushroom-think.png','mushroom-laugh.png','mushroom-laugh.png'][step];
 $('hand').style.transform='translateX('+(step===2?-8:0)+'px)';
}
const body=$('records').tBodies[0],cells=[[],[]],key='senses-ruler-record-v1';
let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
$('date').value=saved.date||new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
for(let i=0;i<5;i++){const row=body.insertRow();row.insertCell().textContent='第 '+(i+1)+' 次（cm）';for(let j=0;j<2;j++){const el=document.createElement('input');el.type='number';el.step='any';el.min='0';el.setAttribute('aria-label',`第${j+1}位同學第${i+1}次距離（公分）`);el.value=saved.data?.[j]?.[i]??'';cells[j].push(el);row.insertCell().append(el);el.oninput=update}}
const means=[null,null], estimates=saved.estimates||['',''];
const row=body.insertRow();
row.insertCell().textContent='平均距離（cm）';
const calculators=cells.map((col,j)=>{
 const cell=row.insertCell(), input=document.createElement('input'), out=document.createElement('div');
 input.type='number';
 input.min='0';
 input.step='any';
 input.setAttribute('aria-label','第 '+(j+1)+' 位同學平均距離（公分）');
 out.setAttribute('role','status');
 cell.append(input);
 const check=button(cell,'核對答案',()=>{
   if(input.validity.valid&&confirmMean(j,input.valueAsNumber))return;
   out.textContent='請再核對五筆距離的總和，並除以 5。';
 });
 const calc=button(cell,'計算機',()=>openCalculator(j));
 input.oninput=()=>{
   if(means[j]!==null){means[j]=null;estimates[j]='';persist()}
   out.textContent='';
 };
 input.addEventListener('keydown',event=>{if(event.key==='Enter')check.click()});
 cell.append(out);
 return {input,check,calc,out};
});
function confirmMean(j, answer){
 const col=cells[j];
 if(!col.every(input=>input.value!==''&&input.validity.valid))return false;
 const mean=col.reduce((sum,input)=>sum+input.valueAsNumber,0)/5;
 if(!Number.isFinite(answer)||Math.abs(answer-mean)>0.005000001)return false;
 means[j]=mean;
 calculators[j].input.value=mean.toFixed(2);
 calculators[j].out.textContent='平均距離正確，可以繼續查表。';
 return true;
}
let calcPerson, value='', subtotal=null, operation=null, calculated=false;
function openCalculator(j){
 calcPerson=j;value='';subtotal=null;operation=null;calculated=false;
 $('calcValue').textContent='0';$('calcHint').textContent='';$('calculator').hidden=false;
 $('calculator').querySelector('h2').textContent='平均距離計算機・第 '+(j+1)+' 位同學';
}
for(const key of ['7','8','9','+','4','5','6','÷','1','2','3','=','0','.','清除']){
 button($('calcKeys'),key,()=>{
   if(key==='清除'){value='';subtotal=null;operation=null;calculated=false}
   else if(['+','÷','='].includes(key)){
     if(value!==''&&operation){
       const operand=Number(value);
       if(operation==='÷'&&operand===0){value='';$('calcHint').textContent='除數不能是 0，請重新輸入。';return}
       value=String(operation==='+'?subtotal+operand:subtotal/operand);
     }
     if(key==='='){operation=null;calculated=true}
     else if(value!==''){subtotal=Number(value);operation=key;value='';calculated=false}
   }else{
     if(calculated){value='';calculated=false}
     if(key!=='.'||!value.includes('.'))value+=key==='.'&&!value?'0.':key;
   }
   $('calcHint').textContent='';
   $('calcValue').textContent=value||String(subtotal??0);
 });
}
$('closeCalc').onclick=()=>$('calculator').hidden=true;
$('saveMean').onclick=()=>{
 if(!calculated||!confirmMean(calcPerson,Number(value))){
   $('calcHint').textContent='請先用等號算出五筆總和除以 5 的結果，再核對輸入的數字。';return;
 }
 $('calculator').hidden=true;
};
function persist(){
 try{localStorage.setItem(key,JSON.stringify({date:$('date').value,data:cells.map(c=>c.map(e=>e.value)),estimates}))}catch{}
}
function update(){
 cells.forEach((col,j)=>{
   const valid=col.filter(e=>e.value!==''&&e.validity.valid).length;
   const controls=calculators[j];
   controls.input.disabled=controls.check.disabled=controls.calc.disabled=valid!==5;
   if(valid!==5)controls.input.value='';
   if(means[j]===null)calculators[j].out.textContent=valid+'／5 筆';
 });
 persist();
}
cells.forEach((col,j)=>col.forEach(input=>input.oninput=()=>{means[j]=null;estimates[j]='';calculators[j].input.value='';update()}));
$('date').oninput=persist;update();
const lookupCells=[];
for(let d=2;d<=60;d+=2){
 const cell=document.createElement('span'), time=document.createElement('strong');
 time.textContent=Math.sqrt(d/490).toFixed(2)+' 秒';
 cell.append(d+' cm',time);$('lookup').append(cell);lookupCells.push(cell);
}
function showComparison(){
 $('averages').replaceChildren();
 lookupCells.forEach(cell=>cell.classList.remove('selected'));
 $('lookupHint').textContent='請點選已算出的平均距離。';
 means.forEach((mean,j)=>{
   const group=document.createElement('div'), label=document.createElement('label'), input=document.createElement('input');
   group.append('第'+(j+1)+'位同學　');
   const select=button(group,mean===null?'尚未計算':mean.toFixed(2)+' cm',()=>{
     const distance=Number(mean.toFixed(2));
     const lo=Math.floor(distance/2)*2, hi=Math.ceil(distance/2)*2;
     lookupCells.forEach((cell,i)=>cell.classList.toggle('selected',(i+1)*2===lo||(i+1)*2===hi));
     $('lookupHint').textContent=distance<2||distance>60?'這個平均距離超出查表範圍，可用自由落體公式估算，再填入秒數。':lo===hi?'讀取框內距離下方的秒數，再填進這位同學的反應時間。':'框起的兩格夾住平均距離，請在兩格秒數之間估計並填入。';
     input.disabled=false;input.focus();
   });
   select.disabled=mean===null;
   input.type='number';input.min='0';input.step='any';input.disabled=true;input.value=estimates[j]||'';
   input.oninput=()=>{estimates[j]=input.value;persist()};
   label.append(' 反應時間（秒） ',input);group.append(label);
   const say=feedback(group);
   button(group,'核對秒數',()=>{
     const t=d=>Number(Math.sqrt(d/490).toFixed(2));
     const d=Number(mean?.toFixed(2));
     const chart=d>=2&&d<=60;
     const low=t(chart?Math.floor(d/2)*2:d), high=t(chart?Math.ceil(d/2)*2:d);
     say(input.value!==''&&input.valueAsNumber>=low&&input.valueAsNumber<=high
       ?'查表正確！':'再看框內距離下方的秒數。若框住兩格，請填兩個秒數之間的估計值。');
   }).disabled=mean===null;
   $('averages').append(group);
 });
}
$('more').onclick=()=>$('physics').showModal();$('close').onclick=()=>$('physics').close();
let state='idle',timer,frame,t0;
function stop(msg){clearTimeout(timer);cancelAnimationFrame(frame);state='idle';$('start').disabled=$('who').disabled=false;$('catcher').disabled=true;$('result').textContent=msg}
// Calibrate only the screen simulation. The real ruler lookup uses standard gravity.
const simulatedDropCm = seconds => 490 * seconds ** 2 * (2 / 3);
$('start').onclick=()=>{if(state!=='idle')return;const col=cells[$('who').selectedIndex];if(col.every(e=>e.value!=='')){stop('這位同學已有五筆。可切換同學，或先清空想重測的那一格。');return}state='waiting';$('stick').style.transform='none';$('start').disabled=$('who').disabled=true;$('catcher').disabled=false;$('result').textContent='準備好，請注視尺。';timer=setTimeout(()=>{frame=requestAnimationFrame(t=>{state='falling';t0=t;function draw(now){const y=simulatedDropCm((now-t0)/1000);$('stick').style.transform='translateY('+y*3.125+'px)';if(y>=96){stop('尺已落出觀察窗。這次不計入，請再試一次。');return}frame=requestAnimationFrame(draw)}draw(t)})},2000+Math.random()*4000)};
$('catcher').onclick=()=>{if(state==='waiting'){stop('尺還沒動！請重新開始，看到它移動再接。');return}if(state!=='falling')return;const t=(performance.now()-t0)/1000,d=simulatedDropCm(t);if(d>=96){stop('這次漏接，請重試。');return}const col=cells[$('who').selectedIndex],i=col.findIndex(e=>e.value==='');if(i<0){stop('紀錄已填滿。');return}col[i].value=d.toFixed(1);means[$('who').selectedIndex]=null;calculators[$('who').selectedIndex].input.value='';estimates[$('who').selectedIndex]='';update();stop('反應時間 '+t.toFixed(3)+' 秒，校正後的模擬距離 '+d.toFixed(1)+' 公分，已填入第 '+(i+1)+' 次。螢幕與輸入裝置也會影響計時。')};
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
 ['（1）安安做此實驗時，是由腦的何處發布命令而產生接尺的反應？',['大腦','脊髓','小腦','腦幹'],0,'安安需要看見、判斷，再主動夾尺。'],
 ['（2）若安安受測5次，尺滑落的距離分別為：30cm、28cm、26cm、24cm、22cm，根據下表推測其平均反應時間應為幾秒？',['0.20秒','0.21秒','0.22秒','0.23秒'],3,'先將五次距離加總並除以 5，再找表中對應的秒數。'],
 ['（3）在上述的反應過程中，正確的神經傳導路徑為何？',['眼內受器→感覺神經元→脊髓→大腦→運動神經元→手指肌肉','眼內受器→運動神經元→大腦→脊髓→感覺神經元→手指肌肉','眼內受器→感覺神經元→脊髓→大腦→脊髓→運動神經元→手指肌肉',path.join('→')],3,'視覺訊息先送往腦部，運動指令再經脊髓傳往手指。'],
 ['（4）下列何種反應的神經傳導路徑，和本實驗的最為相似？',['吸到胡椒鹽而打噴嚏','腳踩尖物迅速彈起','看到蚊子停在腳上吸血，用手拍打','手碰到熱水杯迅速縮回'],2,'找出看見目標後，經判斷才主動做的動作。'],
 ['（5）經由此實驗可發現接尺的反應時間會愈來愈短，依據此結果可以提出什麼結論？',['接尺時的受器是眼睛','接尺動作需要藉由神經系統的運作來完成','接尺可以經由學習，反應時間愈來愈短','接尺動作的反應路徑不需要經過大腦'],2,'觀察五次數據的趨勢，想想哪個推論直接用到了這個變化。']
].forEach(([q,o,i,h])=>{
 const options=o.map((value,k)=>'('+String.fromCharCode(65+k)+') '+value);
 choice('questions',q,options,[i],h,'答對了！'+options[i]);
});
const secondQuestion=$('questions').children[1];
const reference=document.createElement('table');
for(const values of [['尺滑落的距離（cm）',20,22,24,26,28,30],['反應時間（秒）','0.20','0.21','0.22','0.23','0.24','0.25']]){
 const row=reference.insertRow();
 values.forEach(value=>row.insertCell().textContent=value);
}
secondQuestion.querySelector('legend').after(reference);
const names=['紅','藍','綠','紫'], english=['RED','BLUE','GREEN','PURPLE'];
const inks=['#c02632','#154fb8','#107442','#8131a0'];
const conditions=['中文字義與墨色相同','中文字義與墨色不同','英文字義與墨色不同'];
const round=$('round'), scores=[];
let mode=0, n=0, onset=0, trials=[], active=false, elapsed=0;
function roundIntro(){
 $('roundIntro').textContent=mode<3
   ? '第 '+(mode+1)+' 輪：'+conditions[mode]+'。請選字的墨水顏色，答對才會進到下一題。'
   : '讀字常會自動發生。當字義和墨色不同，辨認墨色可能變慢。英文熟悉度和前幾輪的練習也可能影響秒數。';
}
roundIntro();
function trial(){
 const ink=trials[n], word=mode===0?ink:(ink+1+Math.floor(Math.random()*3))%4;
 $('word').style.color=inks[ink];$('word').textContent=(mode===2?english:names)[word];
 $('count').textContent=(n+1)+'／20';$('colorHint').textContent='';
}
names.forEach((name,i)=>button($('colors'),name,()=>{
 if(!active)return;
 if(i!==trials[n]){$('colorHint').textContent='再看一次字的墨水顏色。';return}
 if(++n<20){trial();return}
 elapsed=(performance.now()-onset)/1000;
 pauseRound();$('run').disabled=true;$('reflection').hidden=false;
}));
$('run').onclick=async()=>{
 trials=Array.from({length:20},(_,i)=>i%4);
 for(let i=19;i>0;i--){const j=Math.floor(Math.random()*(i+1));[trials[i],trials[j]]=[trials[j],trials[i]]}
 n=0;trial();round.showModal();
 try{await round.requestFullscreen()}catch{}
 if(round.open){active=true;onset=performance.now()}
};
$('leaveRound').onclick=()=>pauseRound();
round.addEventListener('cancel',e=>{e.preventDefault();pauseRound()});
for(const rating of ['沒有','有一點','很明顯'])button($('ratings'),rating,()=>{
 scores.push([elapsed.toFixed(2)+' 秒',rating]);
 mode++;$('reflection').hidden=true;$('run').disabled=false;$('run').hidden=mode===3;$('repeat').hidden=mode!==3;roundIntro();
 const table=document.createElement('table');
 for(const [label,values] of [['測驗條件',conditions],['完成秒數',scores.map(s=>s[0])],['受干擾程度',scores.map(s=>s[1])]]){
   const row=table.insertRow();
   [label,...conditions.map((_,i)=>values[i]??'—')].forEach(value=>row.insertCell().textContent=value);
 }
 $('scores').replaceChildren(table);
});
$('repeat').onclick=()=>{
 mode=0;scores.length=0;$('scores').replaceChildren();
 $('repeat').hidden=true;$('run').hidden=false;roundIntro();
};
function showRecordCopy(){
 const table=$('recordCopy');
 table.replaceChildren();
 const rows=[['項目','第一位同學','第二位同學']];
 for(let i=0;i<5;i++)rows.push(['第 '+(i+1)+' 次（cm）',...cells.map(col=>col[i].value||'—')]);
 rows.push(['平均距離（cm）',...means.map(mean=>mean?.toFixed(2)??'—')]);
 rows.push(['反應時間（秒）',...estimates.map(value=>value||'—')]);
 rows.forEach((values,i)=>{
   const row=table.insertRow();
   values.forEach(value=>{
     const cell=document.createElement(i===0?'th':'td');cell.textContent=value;row.append(cell);
   });
 });
}
const reactionTests=makeReactionTests();
const screens=[
 {id:"intro",title:"實驗流程"},
 ...steps.map(([title],part)=>({id:'steps',title,part})),
 {id:'sim',title:'螢幕接尺台'},{id:'book',title:'結果紀錄'},{id:'compare',title:'計算與查表'},{id:'transcribe',title:'抄寫實驗紀錄'},
 ...Array.from($('activities').children,(f,part)=>({id:'talk',title:f.querySelector('legend').textContent,part})),
 ...Array.from($('questions').children,(f,part)=>({id:'quiz',title:f.querySelector('legend').textContent,part})),
 {id:'stroopIntro',title:'認識史特魯普效應'},
 {id:'stroop',title:'史特魯普效應測驗'},
 ...reactionTests.screens,
 {id:"whack",title:"敲蘑菇"}
];
let page=0;
function pauseRound(){
 active=false;
 if(document.fullscreenElement===round)document.exitFullscreen().catch(()=>{});
 if(round.open)round.close();
}
const whack=makeWhackGame();
const menu=$('menu'), form=menu.querySelector('form'), choices=menu.querySelector('.menu-choices');
const accessKey='ruler-extension-access';
let unlock={};
try{unlock=JSON.parse(localStorage.getItem(accessKey))||{}}catch{}
function allowed(role){return Date.now()<Number(unlock[role])}
function extension(id){return id==='whack'||id.startsWith('stroop')||id.startsWith('reaction-')}
function canPlay(){return allowed('student')||allowed('teacher')}
function display(i){
 const entry=screens[i];if(!entry)return;
 if(extension(entry.id)&&!canPlay()){
   openRulerMenu('請輸入學生或老師密碼，解鎖延伸活動。');return;
 }
 whack.stop();
 reactionTests.pause();
 pauseRound();
 if(state!=='idle')stop('離開觀察窗，本次不計入。');
 page=i;document.querySelectorAll('main > section').forEach(s=>s.hidden=s.id!==entry.id);
 document.querySelector('.intro').hidden=i!==0;
 if(entry.id==='steps'){step=entry.part;guide()}
 for(const [id,host] of [['talk','activities'],['quiz','questions']]){
   if(entry.id===id)Array.from($(host).children).forEach((f,j)=>f.hidden=j!==entry.part);
 }
 if(entry.id==='compare')showComparison();
 if(entry.id==='transcribe')showRecordCopy();
 reactionTests.refresh(entry.id);
 $('progress').textContent='實驗進度　'+(i+1)+' ／ '+screens.length;
 $('prev').disabled=i===0;$('next').textContent=i===screens.length-1?'回到第一步':'下一步 →';
 window.scrollTo(0,0);
}
$('prev').onclick=()=>display(page-1);$('next').onclick=()=>display((page+1)%screens.length);
function refresh(){
 form.hidden=allowed('teacher');
 choices.replaceChildren();let last;
 screens.forEach(({id,title},i)=>{
   const reaction=id.startsWith('reaction-')||id==='whack';
   const stroop=id==='stroopIntro'||id==='stroop';
   const group=reaction?'reaction':stroop?'stroop':id;
   if(group!==last){
     const h=document.createElement('h3');
     if(reaction)h.textContent='反應測試';
     else if(stroop)h.textContent='史特魯普效應Stroop Effect';
     else h.textContent=id==='intro'?'開始探究':$(id).querySelector('h2').textContent;
     choices.append(h);
     last=group;
   }
   const permitted=()=>extension(id)?canPlay():allowed('teacher')||['intro','book','compare','transcribe'].includes(id);
   const entry=button(choices,title,()=>{
     if(!permitted()){refresh();return}
     menu.close();display(i);
   });
   entry.disabled=!permitted();
 });
}
function openRulerMenu(message=''){
 whack.stop();reactionTests.pause();pauseRound();
 if(state!=='idle')stop('開啟目錄，本次不計入。');
 form.reset();menu.querySelector('.menu-error').textContent=message;refresh();
 if(!menu.open)menu.showModal();
 menu.scrollTop=0;
}
$('contents').onclick=()=>openRulerMenu();
form.onsubmit=event=>{
 event.preventDefault();
 const password=form.querySelector('input').value;
 const role=password==='ruler'?'student':password==='rulertest'?'teacher':null;
 if(!role){menu.querySelector('.menu-error').textContent='密碼不正確';return}
 unlock[role]=Date.now()+35*60000;
 try{localStorage.setItem(accessKey,JSON.stringify(unlock))}catch{}
 form.reset();menu.querySelector('.menu-error').textContent='已解鎖';refresh();
};
window.setInterval(()=>{
 if(extension(screens[page].id)&&!canPlay()){
   display(screens.findIndex(entry=>entry.id==='transcribe'));
   openRulerMenu('解鎖時間已到，請重新輸入密碼。');
 }
},1000);
menu.querySelector('.close').onclick=()=>menu.close();
for(const [title,description,id] of [
 ['接尺步驟','學會雙人接尺','steps'],['實際測試','操作螢幕落尺','sim'],
 ['結果紀錄','填寫距離、計算平均','book'],['史特魯普效應','比較三輪顏色測驗','stroop']
]){
 const card=document.createElement('div');card.className='flowCard';card.textContent=title;
 $('flow').append(card);
 const caption=document.createElement('small');caption.textContent=description;card.append(caption);
 const icon=document.createElement('img');icon.alt='';
 icon.src='assets/'+({steps:'mushroom-jump.png',sim:'mushroom-laugh.png',book:'mushroom-think.png',stroop:'mushroom-jump.png'})[id];
 card.prepend(icon);
}
display(0);
