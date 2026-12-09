'use strict';

function makeWhackGame(){
 const section=document.createElement('section');
 section.id='whack';
 section.hidden=true;
 section.innerHTML=`
   <h2>敲蘑菇</h2>
   <div class="mush-talk"><img src="assets/mushroom-think.png" alt="蘑菇小助手">
   <p>看到蘑菇從洞裡冒出來就敲！每局 30 秒，敲得越快分數越高，敲空洞扣 20 分。</p></div>
   <div class="whack-hud"><button class="whack-start">開始遊戲</button><strong class="whack-clock">30 秒</strong><strong class="whack-points">0 分</strong></div>
   <progress max="30" value="30" aria-label="剩餘時間"></progress>
   <div class="whack-board" aria-label="九個蘑菇洞"></div>
   <p class="whack-notice" role="status"></p>
   <div class="whack-result" hidden><span>最終得分</span><strong></strong><p></p><p>和其他同學比較分數和平均反應時間吧！</p></div>`;
 document.querySelector('main > nav').before(section);
 const find=selector=>section.querySelector(selector);
 const board=find('.whack-board'), start=find('.whack-start');
 const clock=find('.whack-clock'), points=find('.whack-points'), progress=find('progress');
 const notice=find('.whack-notice'), result=find('.whack-result');
 let active=false, deadline, tick, spawnTimer, frame, target=-1, appeared, score, mistakes, hits;
 const holes=Array.from({length:9},(_,index)=>{
   const hole=document.createElement('button');
   hole.type='button';hole.disabled=true;
   hole.setAttribute('aria-label','第 '+(index+1)+' 洞');
   hole.innerHTML='<span class="whack-window"><img src="assets/mushroom-jump.png" alt=""></span><span class="whack-rim"></span><img class="whack-mallet" src="assets/toy-mallet.png" alt=""><span class="whack-pop"></span>';
   hole.onclick=()=>hit(index,hole);
   board.append(hole);
   return hole;
 });
 function hideTarget(){
   holes[target]?.classList.remove('has-mushroom');
   target=-1;
 }
 function stop(){
   if(!active)return;
   active=false;clearInterval(tick);clearTimeout(spawnTimer);cancelAnimationFrame(frame);
   hideTarget();holes.forEach(hole=>{hole.disabled=true;hole.classList.remove('striking')});start.disabled=false;
   notice.textContent='本局已停止。';
 }
 function finish(){
   stop();
   clock.textContent='0 秒';progress.value=0;
   result.hidden=false;
   result.querySelector('strong').textContent=score+' 分';
   const average=hits.length?(hits.reduce((sum,time)=>sum+time,0)/hits.length).toFixed(3)+' 秒':'—';
   result.querySelector('p').textContent='命中 '+hits.length+' 次　｜　敲錯 '+mistakes+' 次　｜　平均反應 '+average;
   notice.textContent='時間到！';start.textContent='再玩一次';
 }
 function schedule(){
   spawnTimer=setTimeout(()=>{
     if(!active)return;
     if(performance.now()>=deadline){finish();return}
     frame=requestAnimationFrame(timestamp=>{
       target=Math.floor(Math.random()*9);appeared=timestamp;
       holes[target].classList.add('has-mushroom');
       spawnTimer=setTimeout(()=>{hideTarget();schedule()},1050);
     });
   },330+Math.random()*420);
 }
 function hit(index,hole){
   if(!active)return;
   const now=performance.now();
   if(now>=deadline){finish();return}
   const pop=hole.querySelector('.whack-pop');
   if(index===target){
     const time=Math.max(0,now-appeared)/1000;
     const earned=Math.max(10,Math.round(100-time*85));
     score+=earned;hits.push(time);
     pop.textContent=time.toFixed(3)+' 秒　+'+earned;
     clearTimeout(spawnTimer);hideTarget();schedule();
   }else{
     score-=20;mistakes++;pop.textContent='敲空洞 −20';
   }
   points.textContent=score+' 分';notice.textContent=pop.textContent;
   hole.classList.remove('striking');
   void hole.offsetWidth;
   hole.classList.add('striking');
 }
 start.onclick=()=>{
   if(!canPlay())return;
   result.hidden=true;score=mistakes=0;hits=[];
   holes.forEach(hole=>{hole.disabled=false;hole.classList.remove('striking')});
   active=true;start.disabled=true;deadline=performance.now()+30000;
   clock.textContent='30 秒';points.textContent='0 分';progress.value=30;notice.textContent='';
   tick=setInterval(()=>{
     const left=Math.max(0,(deadline-performance.now())/1000);
     progress.value=left;clock.textContent=Math.ceil(left)+' 秒';
     if(!left)finish();
   },80);
   schedule();
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {stop};
}
