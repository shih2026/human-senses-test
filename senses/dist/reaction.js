'use strict';

function makeReactionTests(){
 const target='mushroom-jump.png';
 const distractors=['mushroom-think.png','mushroom-laugh.png'];
 const definitions=[
   ['顏色反應','紅圓變成綠圓時，立刻按觀察區。'],
   ['蘑菇反應','紅圓變成跳躍蘑菇時，立刻按觀察區。'],
   ['蘑菇辨識','只在跳躍蘑菇出現時按觀察區。看到其他蘑菇就等它消失。']
 ];
 const nodes=new Map();
 const outcomes=[];
 let cancelCurrent=()=>{};
 const seconds=value=>value.toFixed(3)+' 秒';
 const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;

 function drawTrend(canvas, times){
   const ctx=canvas.getContext('2d');
   const valid=times.filter(value=>value!==null);
   const max=Math.max(0.1,Math.ceil(Math.max(0,...valid)*10)/10);
   const x=i=>64+i*119;
   const y=value=>160-value/max*125;
   ctx.clearRect(0,0,560,195);
   ctx.font='14px system-ui';
   ctx.fillStyle='#4b5b4e';
   ctx.fillText('秒',12,18);
   for(const value of [0,max/2,max]){
     ctx.fillText(value.toFixed(2),8,y(value)+4);
     ctx.strokeStyle='#cdd8c9';ctx.beginPath();ctx.moveTo(58,y(value));ctx.lineTo(546,y(value));ctx.stroke();
   }
   for(let i=0;i<5;i++)ctx.fillText(String(i+1),x(i)-4,184);
   if(valid.length){
     ctx.setLineDash([5,5]);ctx.strokeStyle='#878e58';ctx.beginPath();
     ctx.moveTo(58,y(mean(valid)));ctx.lineTo(546,y(mean(valid)));ctx.stroke();ctx.setLineDash([]);
   }
   ctx.strokeStyle=ctx.fillStyle='#356447';ctx.lineWidth=2.5;
   times.forEach((value,i)=>{
     if(value===null)return;
     if(i>0&&times[i-1]!==null){
       ctx.beginPath();ctx.moveTo(x(i-1),y(times[i-1]));ctx.lineTo(x(i),y(value));ctx.stroke();
     }
     ctx.beginPath();ctx.arc(x(i),y(value),5,0,Math.PI*2);ctx.fill();
   });
   canvas.setAttribute('aria-label',times.length?times.map((value,i)=>'第 '+(i+1)+' 次 '+(value===null?'未反應':seconds(value))).join('，'):'尚無反應時間');
 }

 function compare(host){
   host.replaceChildren();
   if(!outcomes[1]||!outcomes[2])return;
   const [simple,selective]=outcomes.slice(1);
   const table=document.createElement('table');
   for(const values of [
     ['紀錄','蘑菇反應','蘑菇辨識'],
     ['平均反應時間',... [simple,selective].map(r=>r.times.length?seconds(mean(r.times)):'無有效紀錄')],
     ['有效反應',simple.times.length+'／5',selective.times.length+'／5'],
     ['錯誤率','—',selective.rate]
   ]){
     const row=table.insertRow();
     values.forEach(value=>row.insertCell().textContent=value);
   }
   const note=document.createElement('p');
   if(simple.times.length&&selective.times.length){
     const difference=mean(selective.times)-mean(simple.times);
     note.textContent='加入干擾圖後，平均反應'+(Math.abs(difference)<0.0005?'時間相同。':(difference>0?'慢了 ':'快了 ')+seconds(Math.abs(difference))+'。');
   }else note.textContent='兩組都需要至少一次有效反應才能比較秒數。';
   host.append(table,note);
 }

 const screens=definitions.map(([title,instruction],mode)=>{
   const id='reaction-'+mode;
   const section=document.createElement('section');
   section.id=id;section.hidden=true;
   section.innerHTML='<h2></h2><div class="mush-talk"><img src="assets/mushroom-think.png" alt="蘑菇小助手"><p></p></div><div class="reaction-example"></div><button class="reaction-start">開始測試</button><div class="reaction-progress" hidden><strong></strong><progress aria-label="測試進度"></progress><span></span></div><p class="reaction-status" role="status"></p><button class="reaction-pad" hidden><span></span><img alt=""><strong class="reaction-reading" hidden></strong></button><figure class="reaction-trend" hidden><figcaption>每次反應時間 <small>虛線為目前平均</small></figcaption><canvas width="560" height="195" role="img"></canvas></figure><div class="reaction-result"></div><div class="reaction-comparison"></div>';
   document.querySelector('main > nav').before(section);
   section.querySelector('h2').textContent=title;
   section.querySelector('.mush-talk p').textContent=instruction+' 每組會出現五次目標。';
   const example=section.querySelector('.reaction-example');
   const start=section.querySelector('.reaction-start');
   const pad=section.querySelector('.reaction-pad');
   const dot=pad.querySelector('span'), picture=pad.querySelector('img');
   const status=section.querySelector('.reaction-status');
   const result=section.querySelector('.reaction-result');
   const comparison=section.querySelector('.reaction-comparison');
   const progress=section.querySelector('.reaction-progress');
   const trend=section.querySelector('.reaction-trend');
   const reading=section.querySelector('.reaction-reading');
   function updateProgress(){
     const valid=times.filter(value=>value!==null);
     progress.querySelector('strong').textContent=index+'／'+schedule.length;
     const bar=progress.querySelector('progress');bar.max=schedule.length;bar.value=index;
     progress.querySelector('span').textContent=valid.length?'平均 '+seconds(mean(valid)):'平均 —';
     drawTrend(trend.querySelector('canvas'),times);
   }
   let phase='idle' , timer, frame, index, onset, schedule, times, errors, misses;
   for(const file of mode===2?[target,...distractors]:mode===1?[target]:[]){
     const img=new Image();img.src='assets/'+file;
     img.alt=file===target?'目標：跳躍蘑菇':'干擾蘑菇';
     example.append(img);
   }
   function clear(){clearTimeout(timer);cancelAnimationFrame(frame)}
   function stop(){
     clear();phase='idle';pad.hidden=true;start.disabled=false;
   }
   function finish(){
     stop();
     const valid=times.filter(t=>t!==null);
     const rate=(100*(errors+misses)/schedule.length).toFixed(0)+'%';
     outcomes[mode]={times:valid,rate};
     status.textContent='測試完成。';
     const list=document.createElement('ol');
     list.className='reaction-times';
     times.forEach((value,i)=>{
       const item=document.createElement('li');
       item.textContent='第 '+(i+1)+' 次　'+(value===null?'未反應':seconds(value));
       list.append(item);
     });
     const summary=document.createElement('dl');
     summary.className='reaction-summary';
     for(const [label,value] of [
       ['平均',valid.length?seconds(mean(valid)):'—'],
       ['最快',valid.length?seconds(Math.min(...valid)):'—'],
       ['最慢',valid.length?seconds(Math.max(...valid)):'—'],
       ['有效次數',valid.length+'／5']
     ]){
       const card=document.createElement('div'), term=document.createElement('dt'), stat=document.createElement('dd');
       term.textContent=label;stat.textContent=value;card.append(term,stat);summary.append(card);
     }
     const prompt=document.createElement('p');prompt.textContent='和你的同學比較看看吧！';
     result.append(summary,list);
     if(mode===2){
       const report=document.createElement('p');
       report.textContent='錯誤率 '+rate+'（誤按 '+errors+' 次、漏按 '+misses+' 次，共 '+schedule.length+' 次呈現）。';
       result.append(report);
       compare(comparison);
     }
     result.append(prompt);start.textContent='再測一次';
   }
   function next(){
     clear();
     updateProgress();reading.hidden=true;
     if(index===schedule.length){finish();return}
     phase='waiting';dot.hidden=false;dot.className='reaction-red';picture.hidden=true;
     pad.setAttribute('aria-label','紅圓，等待目標');
     status.textContent='已完成 '+index+'／'+schedule.length+' 次呈現';
     timer=setTimeout(()=>{
       frame=requestAnimationFrame(timestamp=>{
         const stimulus=schedule[index];
         onset=timestamp;
         phase=stimulus==='target'?'target':'distractor';
         if(mode===0)dot.className='reaction-green';
         else{
           dot.hidden=true;picture.hidden=false;
           picture.src='assets/'+(phase==='target'?target:stimulus);
         }
         pad.setAttribute('aria-label',phase==='target'?'目標出現，請按':'干擾蘑菇，請等待');
         if(mode===2)timer=setTimeout(()=>{
           if(phase==='target'){times.push(null);misses++}
           index++;next();
         },1800);
       });
     },1100+Math.random()*2500);
   }
   start.onclick=()=>{
     schedule=Array(5).fill('target');
     if(mode===2){
       schedule.push(...Array.from({length:5},(_,i)=>distractors[i%2]));
       for(let i=schedule.length-1;i>0;i--){
         const j=Math.floor(Math.random()*(i+1));
         [schedule[i],schedule[j]]=[schedule[j],schedule[i]];
       }
     }
     index=errors=misses=0;times=[];
     result.replaceChildren();comparison.replaceChildren();
     start.disabled=true;progress.hidden=trend.hidden=pad.hidden=false;pad.focus();
     cancelCurrent=()=>{
       if(phase==='idle')return;
       stop();status.textContent='測試已暫停，請重新開始這一組。';
     };
     next();
   };
   pad.onclick=()=>{
     if(phase==='waiting'){
       next();status.textContent='按早了，這次重新等待。';return;
     }
     if(phase==='target'){
       const time=(performance.now()-onset)/1000;
       times.push(time);index++;clear();phase='feedback';
       dot.hidden=picture.hidden=true;reading.hidden=false;
       reading.textContent=seconds(time);status.textContent='第 '+times.length+' 次反應 '+seconds(time);
       pad.setAttribute('aria-label','本次反應 '+seconds(time));
       updateProgress();
       timer=setTimeout(next,900);
     }else if(phase==='distractor'){
       errors++;index++;next();
       status.textContent='這是干擾蘑菇。等跳躍蘑菇出現再按。';
     }
   };
   pad.addEventListener('keydown',event=>{if(event.repeat)event.preventDefault()});
   nodes.set(id,comparison);
   return {id,title};
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCurrent()});
 return {
   screens,
   pause(){cancelCurrent()},
   refresh(id){if(id==='reaction-2')compare(nodes.get(id))}
 };
}
