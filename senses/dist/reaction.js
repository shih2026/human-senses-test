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
   section.innerHTML='<h2></h2><div class="mush-talk"><img src="assets/mushroom-think.png" alt="蘑菇小助手"><p></p></div><div class="reaction-example"></div><button class="reaction-start">開始測試</button><p class="reaction-status" role="status"></p><button class="reaction-pad" hidden><span></span><img alt=""></button><div class="reaction-result"></div><div class="reaction-comparison"></div>';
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
   let phase='idle', timer, frame, index, onset, schedule, times, errors, misses;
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
       if(value!==null){
         const bar=document.createElement('span');
         bar.className='reaction-bar';bar.setAttribute('aria-hidden','true');
         bar.style.width=(100*value/Math.max(0.001,...valid))+'%';
         item.append(bar);
       }
       list.append(item);
     });
     const summary=document.createElement('p');
     summary.textContent=valid.length?'平均 '+seconds(mean(valid))+' ／ 最快 '+seconds(Math.min(...valid))+' ／ 最慢 '+seconds(Math.max(...valid)):'本組沒有有效反應時間。';
     const prompt=document.createElement('p');prompt.textContent='和你的同學比較看看吧！';
     result.append(list,summary);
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
     start.disabled=true;pad.hidden=false;pad.focus();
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
     if(phase==='target')times.push((performance.now()-onset)/1000);
     else if(phase==='distractor')errors++;
     else return;
     index++;next();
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
