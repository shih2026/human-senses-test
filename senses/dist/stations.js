(() => {
  "use strict";
  const pages = [];
  const style = document.createElement("style");
  style.textContent = `
  .experiment {display:grid;gap:16px;font-size:clamp(20px,2vw,26px);line-height:1.6;color:#332c21}
  .experiment p,.experiment h3,.experiment figure{margin:0}
  .experiment .stage{display:grid;place-items:center;min-height:170px;border:1px solid #b8b09a;border-radius:16px;background:#f4f0df;padding:14px;text-align:center}
  .experiment .choices{display:flex;flex-wrap:wrap;gap:10px}.experiment button{font:inherit;font-size:clamp(18px,1.7vw,22px);line-height:1.4;min-height:48px;border:1.5px solid #70694e;border-radius:12px;padding:9px 18px;color:#352f23;background:#fffcf2;cursor:pointer}
  .experiment button[aria-pressed=true],.experiment button.act{background:#405d45;color:white}.experiment button:disabled{opacity:.55;cursor:default}
  .experiment fieldset{display:grid;gap:6px;border:0;margin:0;padding:0}.experiment legend{font-weight:bold;padding:0}.experiment .station-note{padding:12px 16px;border-left:4px solid #9b6b3b;background:#f6efd7;font-size:.85em}
  .experiment .basins{display:flex;justify-content:space-around;gap:8px;text-align:center}.experiment .basin{flex:1;min-width:0}.experiment .basin svg{max-width:150px;width:100%;display:block;margin:auto}.experiment .sub{font-size:.8em;color:#61553f}
  .experiment .stim{height:clamp(200px,32vh,335px);display:grid;place-items:center;border-radius:12px;background:#d5d5d5;color:black;position:relative}.experiment .stim .ring{width:155px;height:155px;box-sizing:border-box;border:42px solid #216ca8;border-radius:100%;display:grid;place-items:center}.experiment .dot{width:7px;height:7px;background:black;border-radius:50%}
  .experiment .dino{width:min(240px,65vw);height:160px;object-fit:contain;image-rendering:auto}
  .experiment .linefig{width:min(400px,95%);height:auto}.experiment .shades{display:flex;width:min(420px,95%)}.experiment .shades>div{display:grid;place-items:center;flex:1;height:115px}.experiment .patch{height:45px;width:45px;background:#888}
  .experiment .gif{max-width:min(280px,75vw);width:100%;display:block}.experiment table{border-collapse:collapse;width:100%;font-size:.85em}.experiment th,.experiment td{padding:6px;border-bottom:1px solid #bcb29a;text-align:left}.experiment a{color:#385a40}.experiment input[type=range]{width:min(420px,100%)}`;
  document.head.append(style);
  function el(tag, txt, cls) {
    const n = document.createElement(tag);
    if (txt !== undefined) n.textContent = txt;
    if (cls) n.className = cls;
    return n;
  }
  function button(parent, txt, fn, cls) {
    const n = el("button",txt,cls); n.type="button"; n.onclick=fn; parent.append(n); return n;
  }
  function page(station,title,fn) {
    pages.push({station,title,render(ctx){
      const root=el("div",undefined,"experiment"); ctx.box.append(root);
      const a=ctx.data.answers ||= {};
      const put=(key,value)=>{a[key]=value;ctx.save()};
      ctx.ready(false);
      const para=(text,cls)=>root.append(el("p",text,cls));
      function select(label,key,options,change=()=>ctx.ready(true),parent=root){
        const group=el("fieldset"); group.append(el("legend",label));
        const buttons=el("div",undefined,"choices"); group.append(buttons); parent.append(group);
        const update=()=>{for(const b of buttons.children)b.setAttribute("aria-pressed",String(b.textContent===a[key]))};
        for(const item of options)button(buttons,item,()=>{put(key,item);update();change()});
        update();change(); return group;
      }
      fn({root,a,put,ctx,para,select});
    }});
  }
  const temps=["偏涼","沒明顯冷暖","偏暖","不確定"];
  // The hands are viewed from across the table, matching the textbook layout.
  function waterScene(root, step) {
    const figure = el("figure");
    const drawing = el("div");
    const moveToMiddle = step===5;
    const caption = step<3?"甲盆（溫熱水）約40度、乙盆（室溫水）約20度、丙盆（涼水）約10度。":moveToMiddle
      ? "兩手離開原盆，一起移進乙盆（室溫水）。"
      : "右手放入甲盆（溫熱水），左手放入丙盆（涼水）。";
    figure.append(drawing, el("figcaption", caption));
    root.append(figure);
    function replay() {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const centers = [88, 275, 462];
      const labels = ["甲盆（溫熱水）", "乙盆（室溫水）", "丙盆（涼水）"];
      const fills = ["#edb6a5", "#b8c8ad", "#9bbecd"];
      const basins = centers.map((x, i) =>
        '<g transform="translate('+x+' 150)" stroke="#50483b" stroke-width="2.5"><path d="M-73 0Q-69 41 -51 48Q0 61 51 48Q69 41 73 0" fill="'+fills[i]+'"/><ellipse rx="73" ry="13" fill="#e0ece3"/></g>'
      ).join("");
      const names = centers.map((x, i) =>
        '<text x="'+x+'" y="233">'+labels[i]+'</text>'
      ).join("");
      const thermometers=centers.map((x,i)=>{
        const t=[40,20,10][i];
        return '<g transform="translate('+(x-49)+' 0)"><rect x="-4" y="88" width="8" height="64" rx="4" fill="white" stroke="#655b45"/><path d="M0 152 V'+(142-t)+'" stroke="#c24f42" stroke-width="4"/><circle cy="153" r="5" fill="#c24f42"/><text y="78" font-size="16">'+t+'°C</text></g>';
      }).join("");
      function hand(right) {
        const initial = right ? centers[0] : centers[2];
        const final = moveToMiddle ? centers[1] + (right ? -29 : 29) : initial;
        const positions = moveToMiddle
          ? [initial+' 103',initial+' 58',final+' 58',final+' 103']
          : [initial+' 58',initial+' 58',final+' 103',final+' 103'];
        const animation = reduced || step===4 ? "" : '<animateTransform attributeName="transform" type="translate" values="'+positions.join(";")+'" keyTimes="0;.3;.68;1" dur="2.8s" fill="freeze"/>';
        return '<g transform="translate('+final+' 103)">'+animation+
          '<text y="-19">'+(right?"右手":"左手")+'</text><g transform="scale('+(right?1:-1)+' 1)" stroke="#534637" stroke-width="2.5" stroke-linejoin="round"><path fill="#f5cfaa" d="M-13 -8H10L11 11L23 23Q27 30 21 32L12 26L12 48Q10 55 6 49L5 33L4 54Q1 60 -2 54L-3 34L-4 51Q-7 56 -10 50L-11 32L-12 44Q-15 49 -18 43L-19 24Q-19 18 -15 10Z"/><path d="M-16 -9H12V0H-16Z" fill="#779179"/></g></g>';
      }
      drawing.innerHTML = '<svg viewBox="0 0 550 250" role="img" aria-label="'+caption+'" style="display:block;width:100%;max-width:640px;margin:auto;background:#faf7e9;border-radius:16px;font:600 19px sans-serif;text-anchor:middle;fill:#39483a">'+basins+thermometers+(step>=3?hand(true)+hand(false):'')+names+'</svg>';
    }
    replay();

  }
  const waterTitles=[
    "準備預測：同一盆水會有兩種感覺嗎？","準備三盆水",
    "右手放甲盆（溫熱水），左手放丙盆（涼水）","雙手留在原盆，倒數 30 秒",
    "兩手一起移進乙盆（室溫水）"
  ];
  const waterTips=[
    "右手先碰溫熱水，左手先碰涼水。稍後一起放進室溫水，兩手的感覺會一樣嗎？",
    "使用溫度計確認三盆水都適合接觸，約為40/20/10度。兩人一組，一人操作平板，一人感受水溫。",
    "依動畫把兩手放入水中，告訴夥伴剛入水的感覺，請他分別記錄。",
    "保持兩手在原盆，請夥伴按計時。時間到後按下一頁，同時把兩手移到中間。",
    "兩手一起放入乙盆（室溫水）。分別記下剛轉盆的感覺，再比較兩手的紀錄。"
  ];
  function waterComparison(target,a){
    target.replaceChildren();
    const table=el("table");target.append(table);
    const header=table.createTHead().insertRow();
    for(const name of ["觀察時機","右手","左手"])header.append(el("th",name));
    const body=table.createTBody();
    for(const [title,r,l] of [["一開始",a.water_beforeR,a.water_beforeL],["放到中間",a.water_afterR,a.water_afterL]]){
      const row=body.insertRow();row.append(el("th",title),el("td",r||"尚未記錄"),el("td",l||"尚未記錄"));
    }
    const row=body.insertRow();row.append(el("th","兩手感受"));
    const cell=row.insertCell();cell.colSpan=2;
    cell.textContent=[a.water_afterR,a.water_afterL].includes("不確定")?"這次無法確定":a.water_afterR===a.water_afterL?"兩手感受相同":"兩手感受不同";
    target.append(el("p","原先泡溫熱水的右手遇到降溫，原先泡涼水的左手遇到升溫。皮膚適應先前的溫度後，同一盆水可能帶來不同感受。","station-note"));
  }
  waterTitles.forEach((title,index)=>page(1,title,({root,a,put,ctx,select})=>{
    const step=index+1;
    window.mushroomTip(root,["think","smile","walk","think","laugh"][index],waterTips[index]);
    waterScene(root,step);
    const timer=button(root,step<4?"試用 30 秒計時器":"倒數 30 秒",startCountdown);
    let practiceDeadline=0;
    timer.disabled=step===5;
    if(step===5)timer.textContent="已結束計時";
    function startCountdown(){
      if(step===4){put("waterDeadline",Date.now()+30000);put("waterTimed",false);ctx.ready(false);}
      else practiceDeadline=Date.now()+30000;
      updateClock();
    }
    function updateClock(){
      const deadline=step===4?a.waterDeadline:practiceDeadline;
      if(!deadline)return;
      const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
      timer.textContent=left?"倒數 "+left+" 秒":"已完成 30 秒";
      timer.disabled=left>0||step===4;
      if(!left&&step===4){if(!a.waterTimed)put("waterTimed",true);ctx.ready(true);}
    }
    if(step<5){const clock=setInterval(updateClock,250);ctx.cleanup(()=>clearInterval(clock));}
    if(step===4){
      updateClock();ctx.ready(!!a.waterTimed);
    }
    if(step===1)select("我的預測","water_guess",["兩手感覺相同","兩手感覺不同","還不確定"],()=>ctx.ready(!!a.water_guess));
    if(step===2){
      const confirm=button(root,"水盆與溫度計已就緒",()=>{put("water_prepared",true);confirm.setAttribute("aria-pressed","true");ctx.ready(true)});
      confirm.setAttribute("aria-pressed",String(!!a.water_prepared));ctx.ready(!!a.water_prepared);
    }
    if(step===3||step===5){
      const end=step===5,prefix=end?"water_after":"water_before";
      const columns=el("div",undefined,"hand-columns");root.append(columns);
      const result=el("div");root.append(result);
      function validate(){
        const complete=!!(a[prefix+"R"]&&a[prefix+"L"]);
        ctx.ready(complete);
        if(end&&complete)waterComparison(result,a);
      }
      select(end?"右手現在覺得":"右手在甲盆（溫熱水）",prefix+"R",temps,validate,columns);
      select(end?"左手現在覺得":"左手在丙盆（涼水）",prefix+"L",temps,validate,columns);
      if(!a.water_mode)put("water_mode","親自實驗");
      if(end){
        const demo=button(root,"觀察示範結果",()=>{
          put("water_demoViewed",true);demo.hidden=true;
          root.append(el("p","示範：右手先覺得暖，進入室溫水後覺得涼；左手先覺得涼，進入同一盆室溫水後反而覺得暖。請保留自己實際感受到的答案。","station-note"));
        });
        demo.hidden=true;
        const delay=window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:2800;
        const reveal=setTimeout(()=>demo.hidden=false,delay);ctx.cleanup(()=>clearTimeout(reveal));
      }
    }
  }));
  page(4,"一格一格，看怪獸走路",({root,para,ctx,put,a})=>{
    para("按「下一格」，留意暴龍的腳與尾巴在哪裡改變。");
    const stage=el("div",undefined,"stage"),img=el("img",undefined,"dino"),caption=el("span");img.alt="學習島暴龍的走路姿勢";stage.append(img,caption);root.append(stage);
    let i=a.fps_frame||0;function show(){img.src="assets/dino-"+i+".png";caption.textContent="第 "+(i+1)+" 格／共 6 格"}show();
    const row=el("div",undefined,"choices");root.append(row);
    for(const [label,d] of [["上一格",-1],["下一格",1]])button(row,label,()=>{i=(i+d+6)%6;put("fps_frame",i);put("fps_stepped",true);show();ctx.ready(true)});
    ctx.ready(!!a.fps_stepped);
  });
  for(const fps of [3,6,12]){
    page(4,"觀察每秒 "+fps+" 格的暴龍",({root,para,ctx,put,a,select})=>{
      para("按播放後，記下腿部動作看起來有多連續。各檔的步伐週期相同。");
      const stage=el("div",undefined,"stage"),img=el("img",undefined,"dino");img.alt="暴龍走路動畫";img.src="assets/dino-0.png";stage.append(img);root.append(stage);
      let timer;const seen="fps_seen"+fps,key="fps_"+fps;
      const check=()=>ctx.ready(!!(a[seen]&&a[key]));
      const play=button(root,"播放 "+fps+" FPS",()=>{
        if(timer){clearInterval(timer);timer=null;play.textContent="繼續播放";return}
        let tick=0;timer=setInterval(()=>{tick++;img.src="assets/dino-"+(Math.floor(tick*12/fps)%6)+".png";if(tick===2){put(seen,true);check()}},1000/fps);play.textContent="暫停";
      },"act");ctx.cleanup(()=>clearInterval(timer));
      button(root,"以靜態影格觀察",()=>{clearInterval(timer);timer=null;play.textContent="播放 "+fps+" FPS";stage.replaceChildren();for(let t=0;t<fps;t++){const f=el("img");f.src="assets/dino-"+(Math.floor(t*12/fps)%6)+".png";f.alt="第 "+(t+1)+" 個畫面";f.width=54;stage.append(f)}stage.style.display="block";play.hidden=true;put(seen,true);put("fps_static"+fps,true);check()});
      select("我的觀察",key,["像一張張圖","有點跳","看起來連續","不確定"],check);
    });
  }
  page(4,"哪一檔開始有連續感？",({root,para,a,ctx,select})=>{
    para("FPS 表示每秒顯示的影格數。你也可以拉動滑桿試播，比較畫格的跳動幅度。");
    const stage=el("div",undefined,"stage"),img=el("img",undefined,"dino");img.src="assets/dino-0.png";img.alt="自由調整的暴龍動畫";stage.append(img);root.append(stage);
    const label=el("label","每秒 6 格"),slider=el("input");slider.type="range";slider.min=2;slider.max=12;slider.value=6;slider.setAttribute("aria-label","每秒影格數");root.append(label,slider);
    let timer,playing=false;function start(){clearInterval(timer);if(!playing)return;let tick=0;const fps=Number(slider.value);timer=setInterval(()=>{tick++;img.src="assets/dino-"+(Math.floor(tick*12/fps)%6)+".png"},1000/fps)}
    slider.oninput=()=>{label.textContent="每秒 "+slider.value+" 格";start()};const play=button(root,"播放",()=>{playing=!playing;play.textContent=playing?"暫停":"播放";start()});ctx.cleanup(()=>clearInterval(timer));
    select("比較剛才三檔，你最先在哪一檔看出連續感？","fps_threshold",["3 FPS","6 FPS","12 FPS","都不明顯","不確定"],()=>ctx.ready(!!a.fps_threshold));
  });
  function observe(root,ctx,kind,onFinish,label="開始觀察"){
    const dialog=el("dialog"),stage=el("div"),dot=el("span");
    dialog.setAttribute("aria-label","沉浸觀察");root.append(dialog);
    dialog.style.cssText="position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;background:black;color:white";
    stage.style.cssText="position:absolute;inset:0;display:grid;place-items:center;background:black";
    const figure=el(kind==="ring"?"div":"img");dialog.append(stage);stage.append(figure);
    if(kind==="ring")figure.style.cssText="width:min(65vmin,680px);aspect-ratio:1;border:clamp(45px,15vmin,155px) solid #1977bf;border-radius:50%;box-sizing:border-box";
    else{
      if(kind==="apple"||kind==="fan"){
        figure.src="assets/afterimage-"+kind+".svg";
        figure.alt=kind==="apple"?"紅色蘋果與綠葉":"黃色三葉風扇";
        figure.style.cssText="width:min(70vmin,680px);height:auto";
      }else{
      figure.src=kind==="dog"?"assets/dog-negative.jpg":kind==="person"?"assets/portrait-negative.jpg":"assets/lilac.gif";
      figure.alt=kind==="dog"?"講義中的小狗反相照片":kind==="person"?"講義中的人物反相照片":"紫色光點環繞中央十字";
      figure.style.cssText="width:100%;height:100%;object-fit:contain;position:absolute";
      if(kind==="lilac")stage.style.background="#bfbfbf";
      }
    }
    dot.style.cssText="position:absolute;width:8px;height:8px;border-radius:50%;background:#111;border:1px solid white";
    if(kind!=="lilac")stage.append(dot);
    const exit=button(dialog,"停止觀察",()=>dialog.close());
    exit.style.cssText="position:absolute;bottom:max(12px,env(safe-area-inset-bottom));right:16px;font-size:16px;min-height:44px;z-index:1";
    let timer;
    const start=button(root,label,()=>{
      figure.hidden=false;stage.style.background=kind==="lilac"?"#bfbfbf":"black";exit.textContent="停止觀察";
      dialog.showModal();exit.focus();
      if(kind==="lilac"){onFinish();return}
      timer=setTimeout(()=>{figure.hidden=true;stage.style.background="#f3f3f3";exit.textContent="結束觀察並記錄";onFinish()},10000);
    },"act");
    dialog.addEventListener("close",()=>{clearTimeout(timer);start.focus()});
    ctx.cleanup(()=>{clearTimeout(timer);if(dialog.open)dialog.close()});
  }
  page(4,"為什麼影像會短暫留下？",({para,ctx})=>{
    para("光線離開後，視覺系統對剛才光刺激的反應仍會延續一小段時間。如果留下的影像和原圖明暗方向相同，例如亮的地方仍然亮，這種現象稱為正片後像。");
    para("回想怪獸的腳：逐格看時，每一張都是靜止的；接連播放時，大腦把不同位置的腳判讀成移動。這是似動知覺，與看到短暫留下的後像是兩種現象。","station-note");ctx.ready(true);
  });
  page(5,"注視藍色圓環",({root,para,ctx,put,a})=>{
    para("看著藍色圓環中央的小點 10 秒，可以自然眨眼。背景轉亮時，把視線留在原處，看看留下了什麼。");
    para("每張圖看一次即可，避免連續反覆注視。看完後先閉上眼睛，輕輕轉動眼球，休息一下。等後像淡去，再決定是否換圖。","station-note");
    const extras=el("div");extras.hidden=a.ring_mode!=="親自觀察";
    observe(root,ctx,"ring",()=>{put("ring_mode","親自觀察");extras.hidden=false;ctx.ready(true)});
    extras.append(el("p","休息好了嗎？可以選一張換看，也可以直接按下一頁。"));
    for(const [kind,label] of [["apple","換看蘋果"],["fan","換看風扇"]]){
      observe(extras,ctx,kind,()=>put("observed_"+kind,true),label);
    }
    root.append(extras);
    button(root,"看文字示範",()=>{para("示範者看到淡黃色的環形影像，幾秒後逐漸淡去。","station-note");put("ring_mode","觀察示範");ctx.ready(true)});
    ctx.ready(!!a.ring_mode);
  });
  page(5,"剛才留下什麼影像？",({select,a,ctx})=>{
    const check=()=>ctx.ready(!!(a.ring_shape&&a.ring_color));
    select("回想第一張藍色圓環，後像是什麼形狀？","ring_shape",["圓環","其他形狀","沒看到","不確定"],check);
    select("藍色圓環留下什麼顏色？","ring_color",["偏藍","偏黃或橙","灰白","其他顏色","沒看到或不確定"],check);
  });
  page(5,"換成人物反相圖",({root,para,ctx,put,a})=>{
    para("看著照片中央的小點。10 秒後會換成白底，看看留下的人像和原圖有什麼不同。");
    const extra=el("div");extra.hidden=a.person_mode!=="親自觀察";
    observe(root,ctx,"person",()=>{put("person_mode","親自觀察");extra.hidden=false;ctx.ready(true)});
    extra.append(el("p","先閉眼休息，等人像淡去。接著可以換看小狗，也可以直接按下一頁。"));
    observe(extra,ctx,"dog",()=>put("observed_dog",true),"換看小狗");root.append(extra);
    button(root,"看文字示範",()=>{para("示範者看到人像短暫浮現，原來偏藍的區域變得較暖。","station-note");put("person_mode","觀察示範");ctx.ready(true)});
    ctx.ready(!!a.person_mode);
  });
  page(5,"白底上浮現了什麼？",({select,a,ctx})=>{
    select("人物的後像看起來如何？","person_result",["顏色接近一般照片","看得到輪廓，顏色不明顯","其他變化","沒有看到或不確定"],()=>ctx.ready(!!a.person_result));
  });
  page(5,"為什麼會出現負片後像？",({para,ctx})=>{
    para("持續注視色彩時，視覺系統逐漸適應這個刺激。轉到白底時，原位置可能短暫出現偏向互補色的影像。藍色圓環可能留下偏黃的圓環，反相照片也可能浮現接近自然色的人像。");ctx.ready(true);
  });
  page(5,"紫色光點追逐",({root,para,a,put,ctx})=>{
    para("把目光停在中央十字，留意周圍光點。觀察後按「停止觀察」。");
    observe(root,ctx,"lilac",()=>{put("illusion_lilacMode","親自觀察");ctx.ready(true)});
    button(root,"看文字示範",()=>{para("示範者看見缺口繞行，偶爾出現淡綠光點，周圍紫點漸淡。","station-note");put("illusion_lilacMode","觀察示範");ctx.ready(true)});
    ctx.ready(!!a.illusion_lilacMode);
  });
  page(5,"記下光點的變化",({para,root,a,put,ctx})=>{
    para("選出你觀察到的變化，可以複選。");
    const row=el("div",undefined,"choices");root.append(row);
    const opts=["有個缺口在移動","看見綠色光點","周圍紫點漸淡","沒有明顯變化","不確定"];
    function update(){const values=a.illusion_lilac||[];for(const b of row.children)b.setAttribute("aria-pressed",String(values.includes(b.textContent)));ctx.ready(values.length>0)}
    for(const opt of opts)button(row,opt,()=>{let values=a.illusion_lilac||[];if(values.includes(opt))values=values.filter(v=>v!==opt);else if(opts.indexOf(opt)>=3)values=[opt];else values=[...values.filter(v=>opts.indexOf(v)<3),opt];put("illusion_lilac",values);update()});update();
  });
  page(5,"紫點真的變綠了嗎？",({para,ctx})=>{
    para("畫面輪流移除一個紫點，形成繞行的缺口。注視中央時，消失位置可能出現偏綠的負片後像；持續不動的周邊紫點也可能逐漸變淡。");para("這個經典測試稱為「丁香追逐者」，也叫「吃豆人錯覺」。偏綠的後像彷彿繞著圓圈，把紫點一個個吃掉。","station-note");ctx.ready(true);
  });
  const lens=["上方較長","下方較長","一樣長","不確定"];
  function lines(root,reveal){
    const stage=el("div",undefined,"stage");
    stage.innerHTML='<svg class="linefig" viewBox="0 0 320 160" role="img" aria-label="兩條帶不同箭翼的水平線"><g stroke="#483e30" stroke-width="4" stroke-linecap="round" fill="none"><path d="M78 43 H242 M99 22 L78 43 L99 64 M221 22 L242 43 L221 64"/><path d="M78 117 H242 M57 96 L78 117 L57 138 M263 96 L242 117 L263 138"/></g>'+(reveal?'<path d="M78 8 V152 M242 8 V152" fill="none" stroke="#376c57" stroke-width="3" stroke-dasharray="5 4"/>':'')+'</svg>';root.append(stage);
  }
  page(6,"哪一條水平線看起來較長？",({para,root,select,a,ctx})=>{
    para("只比較兩端箭翼之間的水平部分。");lines(root,false);
    select("我的判斷","illusion_length",lens,()=>ctx.ready(!!a.illusion_length));
  });
  page(6,"對齊端點，檢查線長",({para,root,ctx})=>{
    lines(root,true);para("兩條虛線都通過上下兩條水平線的端點。箭翼方向會影響我們對長度的判斷。");ctx.ready(true);
  });
  function photoTest(id,title,instruction,question,options,explanation,compare){
    const key="illusion_"+id;
    function display(root){
      const img=el("img");img.src="assets/illusion-"+id+".webp";img.alt=title;
      img.style.cssText="display:block;width:100%;max-height:52vh;object-fit:contain";root.append(img);
    }
    page(6,title,({root,para,select,a,ctx})=>{
      para(instruction);display(root);select(question,key,options,()=>ctx.ready(!!a[key]));
    });
    page(6,"再看一次："+title,({root,para,ctx})=>{
      (compare || display)(root);para(explanation,"station-note");ctx.ready(true);
    });
  }
  function compareWall(root){
    const figure=el("figure",undefined,"wall-comparison");
    const original=el("img"),lines=el("img",undefined,"wall-lines");
    original.src="assets/illusion-wall.webp";original.alt="交錯排列的黑白磚與灰線";
    lines.src="assets/illusion-wall-lines.svg";lines.alt="移除黑磚後留下的平行灰線";
    figure.append(original,lines);
    const label=el("label","拖曳滑桿，逐步移除黑磚");
    const slider=el("input");slider.type="range";slider.min="0";slider.max="100";slider.value="50";
    function update(){
      figure.style.setProperty("--reveal",slider.value+"%");
      slider.setAttribute("aria-valuetext","已移除 "+slider.value+"% 的磚牆");
      lines.hidden=slider.value==="0";original.alt=slider.value==="100"?"":"交錯排列的黑白磚與灰線";
    }
    slider.addEventListener("input",update);update();
    label.append(slider);root.append(figure,label);
  }
  photoTest("wall","黑白磚牆的灰線","從左到右看兩排磚之間的細灰線。","灰線看起來怎麼排列？",["彼此平行","有些向上或向下傾斜","不確定"],"沿著同一條灰線，比較滑桿兩側。移除黑磚後，可以看出灰線彼此平行。上下排錯開的黑白磚讓灰線看起來傾斜，這是咖啡館牆錯覺。",compareWall);
  function compareDiagram(title,key,question,choices,viewBox,draw,sliderLabel,explanation){
    function display(root,interactive){
      const stage=el("div",undefined,"stage");root.append(stage);
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("role","img");svg.setAttribute("aria-label",title);svg.setAttribute("viewBox",viewBox);
      svg.style.cssText="width:min(100%,670px);height:auto;max-height:65vh";stage.append(svg);
      svg.innerHTML=draw(0);
      if(interactive){
        const label=el("label",sliderLabel),slider=el("input");
        slider.type="range";slider.min="0";slider.max="100";slider.value="0";
        slider.addEventListener("input",()=>{svg.innerHTML=draw(Number(slider.value)/100)});
        label.append(el("br"),slider);root.append(label);
      }
    }
    page(6,title,({root,select,a,ctx})=>{display(root,false);select(question,key,choices,()=>ctx.ready(choices.includes(a[key])))});
    page(6,"驗證觀察："+title,({root,para,ctx})=>{
      display(root,true);para(explanation,"station-note");ctx.ready(true);
    });
  }
  compareDiagram("花圈裡的圓形","illusion_circle","哪個橘色圓看起來比較大？",["左邊","右邊","一樣大","不確定"],"0 0 500 220",progress=>{
    let outer="",centers="";
    for(const [cx,r,d] of [[125,10,44],[375,29,69]]){
      for(let i=0;i<6;i++){const theta=i*Math.PI/3;outer+='<circle cx="'+(cx+d*Math.cos(theta))+'" cy="'+(110+d*Math.sin(theta))+'" r="'+r+'" fill="#7d9988"/>'}
      centers+='<circle cx="'+cx+'" cy="110" r="22" fill="#c86942"/>';
    }
    return '<g opacity="'+(1-progress)+'">'+outer+'</g>'+centers+'<path d="M80 88 H420 M80 132 H420" stroke="#364f45" stroke-dasharray="5 5" opacity="'+progress+'"/>';
  },"拖曳滑桿，慢慢移除外圍的圓","外圍圓形淡去後，兩條虛線同時碰到兩個橘圓的上下緣。兩個橘圓一樣大。");
  compareDiagram("洞穴裡的巨人","illusion_giant","哪一個人物看起來比較高？",["近處的人物","遠處的人物","一樣高","不確定"],"0 0 1172 1598",progress=>{
    const x=626+430*progress,y=909-454*progress;
    return '<image href="assets/cave-giant.png" width="1172" height="1598"/>'+
      '<path d="M190 909H626M190 1479H626M564 455H1060M564 1025H1060" fill="none" stroke="#a54b29" stroke-width="6" stroke-dasharray="18 12" opacity="'+progress+'"/>'+
      '<path d="M'+(x-28)+' '+y+'h56m-28 0v570m-28 0h56" fill="none" stroke="#16827b" stroke-width="12" opacity="'+(progress?1:0)+'"/>';
  },"拖曳同一把高度尺，從近處比到遠處","用同一把尺比較兩個人物從頭到腳的高度。兩者在圖上大致一樣高；洞穴收窄的牆面和地板讓上方人物看起來更遠，因此他可能顯得更高。");
  function checker(root,reveal){
    const frame=el("figure",undefined,"checker-frame");
    const img=el("img");img.src="assets/checker-shadow.png";img.alt="綠色圓柱在棋盤上投下陰影，A 格在亮處，B 格在陰影中。";frame.append(img);
    if(reveal){
      const bridge=el("span",undefined,"checker-bridge");frame.append(bridge);
    }
    root.append(frame);return frame;
  }
  page(6,"棋盤上的 A 格和 B 格，哪個比較亮？",({root,select,a,ctx})=>{
    checker(root,false);select("我的判斷","illusion_light",["A 格較亮","B 格較亮","一樣亮","不確定"],()=>ctx.ready(!!a.illusion_light));
  });
  page(6,"沿著灰線，比較兩個格子",({root,para,a,put,ctx})=>{
    para("先讓灰線依序移到 A 格與 B 格，觀察它在不同背景上看起來如何。再換成白底，檢查整條線的灰色是否一致。");
    const frame=checker(root,true);
    const explanation=el("p","這個經典測試稱為「棋盤陰影錯覺」。白底上可以看出整條線都是同一種灰色。換回棋盤時，兩端分別融入 A 格和 B 格；陰影與周圍格子影響了我們對明暗的判斷。","station-note");
    const controls=el("div",undefined,"choices");root.append(controls);
    const bridge=frame.querySelector(".checker-bridge");
    let movement;
    const move=button(controls,"上下移動灰線做比較",()=>{
      if(frame.classList.contains("white-field"))toggle.click();
      move.disabled=true;toggle.disabled=true;
      const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
      movement=bridge.animate([
        {transform:"translateY(0)",offset:0},
        {transform:"translateY(-50%)",offset:.17},
        {transform:"translateY(-50%)",offset:.36},
        {transform:"translateY(50%)",offset:.56},
        {transform:"translateY(50%)",offset:.78},
        {transform:"translateY(0)",offset:1}
      ],{duration:3200,easing:reduced?"steps(1,end)":"ease-in-out"});
      movement.onfinish=()=>{move.disabled=false;toggle.disabled=false;};
    });
    ctx.cleanup(()=>movement?.cancel());
    const toggle=button(controls,"隱藏棋盤，換成白底",()=>{
      const white=frame.classList.toggle("white-field");
      toggle.textContent=white?"顯示棋盤，再比較一次":"隱藏棋盤，換成白底";
      explanation.hidden=false;put("checker_verified",true);ctx.ready(true);
    });
    root.append(explanation);explanation.hidden=!a.checker_verified;ctx.ready(!!a.checker_verified);
  });
  photoTest("dots","灰色網格的交點","先看整張圖，再把視線移到一個白色交點上。","視線移動時，你看到什麼？",["周圍交點似乎閃過暗點","一直只有白點","其他感覺或不確定"],"挑一個看似有暗點的交點，直接看它，再把視線移開。圖上的圓點一直是白色的；有些人在視野周邊會看見忽隱忽現的暗點，稱為閃爍網格錯覺。");
  photoTest("tiles","黃綠方格的排列","先看整片方格，再沿著同一排從左看到右。","整片圖案看起來如何？",["方格排列平穩","有些地方像是起伏或晃動","其他感覺或不確定"],"沿著同一排方格看，會發現它們的位置固定。再放眼全圖，比較交角的亮點與暗點如何交錯。局部的明暗排列可能讓整片方格看起來起伏。");
  photoTest("rings","藍黃圓盤的動靜","先看一個圓心，再把視線移到相鄰的圓心。","視線移動時，周圍的圓盤看起來如何？",["有些圓盤像在旋轉","所有圓盤都靜止","其他感覺或不確定"],"留意圖邊的紅色蛇舌，再看附近的圓心：它們的位置一直固定。這是「旋轉蛇」錯覺，重複排列的明暗色塊可能讓視野周邊出現轉動感。");
  page(6,"大腦為什麼會產生空間錯覺？",({root,para,ctx})=>{
    para("想想洞穴裡的兩個人物：他們在圖上大致一樣高，但收窄的洞穴讓上方人物看起來更遠。大腦會把距離也考慮進去，因此遠處人物可能顯得更高。這就是空間線索影響大小判斷的一個例子。");
    para("回顧這一站，可以按「哪一種感受改變了」把八張圖分成三類。");
    const groups=[
      ["空間錯覺","長度、方向或大小看起來改變了",[
        ["箭翼線長","箭翼朝向不同，兩條等長的線看起來可能不一樣長。"],
        ["黑白磚牆","黑白磚交錯排列，平行的灰線看起來可能傾斜。"],
        ["花圈裡的圓形","周圍的圓大小不同，使兩個等大的中心圓看起來一大一小。"],
        ["洞穴裡的巨人","洞穴提供遠近線索，影響我們對兩個人物高度的判斷。"]]],
      ["明暗錯覺","同一處的亮暗看起來改變了",[
        ["棋盤陰影","陰影改變格子的明暗觀感；隱藏棋盤後，連接兩格的灰線顏色一致。"],
        ["白點網格","視線旁的白點有時像閃過暗點；直接看那個交點時，仍能看見白點。"]]],
      ["動感錯覺","靜止的圖案看起來在動",[
        ["黃綠方格","沿著一排看，方格的位置固定；放眼全圖，有些人會感到晃動，也有人只看到排列起伏。"],
        ["藍黃旋轉蛇","把視線移向另一個圓心，周圍靜止的圓盤可能看起來在轉動。"]]]
    ];
    for(const [category,question,rows] of groups){
      const section=el("section",undefined,"illusion-summary");
      section.append(el("h3",category),el("p",question));
      const list=el("dl");
      for(const [picture,effect] of rows)list.append(el("dt",picture),el("dd",effect));
      section.append(list);root.append(section);
    }
    para("下次遇到錯覺，先說清楚自己看見的是長短、明暗，還是移動，再選驗證方式：空間可以對齊端點，明暗可以遮住背景，動感可以找固定位置作比較。","station-note");ctx.ready(true);
  });
  function touchGuide(parent,kinds){
    const flow=el("ul",undefined,"touch-flow");parent.append(flow);
    const arm='<path d="M8 40Q55 37 102 42l18-12q8-4 6 3l-7 8 30-9q8-1 5 4l-24 10 27-5q7 1 1 6l-27 6 22-1q5 3-2 6l-27 5-22-3Q54 62 8 75" fill="#efd0aa" stroke="#615748" stroke-width="2"/><ellipse cx="63" cy="49" rx="10" ry="6" fill="#cc7656" stroke="#854f3a"/><path d="M63 40V18" stroke="#854f3a"/>';
    function tips(distance,label){
      const left=85-distance/2,right=85+distance/2;
      return '<path d="M84 9Q80 30 '+left+' 56M86 9Q90 30 '+right+' 56" fill="none" stroke="#566459" stroke-width="5" stroke-linecap="round"/><path d="M'+left+' 61v9m0-5h'+distance+'m0-4v9" fill="none" stroke="#93583d" stroke-width="2"/><text x="85" y="88" text-anchor="middle">'+label+'</text>';
    }
    const single='<path d="M57 11Q86 24 118 46M57 11Q77 30 85 65" fill="none" stroke="#566459" stroke-width="5" stroke-linecap="round"/><path d="M32 70h110" stroke="#936c50" stroke-width="3"/><circle cx="85" cy="69" r="4" fill="#c77651"/>';
    const guides={
      arm:["前臂內側中段",arm,"掌心朝上，在圖中標示的位置輕點。"],
      0:["單點",single,"微微傾斜鑷子，只有一個圓鈍尖端接觸皮膚。"],
      10:["雙點・1 cm",tips(50,"1 cm"),"用尺確認兩尖中心相距 1 cm，再同時輕點。"],
      5:["雙點・0.5 cm",tips(25,"0.5 cm"),"用尺確認兩尖中心相距 0.5 cm，再同時輕點。"]
    };
    for(const kind of kinds){
      const [title,svg,detail]=guides[kind],item=el("li");
      item.innerHTML='<svg aria-hidden="true" viewBox="0 0 170 96">'+svg+'</svg>';
      item.append(el("strong",title),el("p",detail));flow.append(item);
    }
  }
  page(2,"前臂能分辨幾個接觸點？",({root,para,ctx})=>{
    para("兩人一組。受測者把前臂放鬆、掌心朝上；操作者準備乾淨的圓鈍頭鑷子和尺。");
    touchGuide(root,["arm",0,10,5]);
    para("受測者看向別處。操作者依平板提示，用相近的力道輕點一次，雙點要同時碰到皮膚。只接觸表面，不夾皮膚；若有不適就停止。");
    ctx.ready(true);
  });
  function makeTrials(){
    const trials=[0,0,5,5,10,10].map(gapMm=>({site:"前臂",points:gapMm?2:1,gapMm,response:null}));
    for(let i=trials.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[trials[i],trials[j]]=[trials[j],trials[i]]}
    return trials;
  }
  page(2,"請受測者看向別處",({root,para,a,ctx,put})=>{
    const area=el("div",undefined,"experiment");root.append(area);
    if(a.touch_mode!=="親自受測")put("touch_mode","親自受測");
    if(!Array.isArray(a.touch_trials)||a.touch_trials.length!==6)put("touch_trials",makeTrials());
    function trial(){
      area.replaceChildren();const i=a.touch_trials.findIndex(t=>!t.response);
      if(i===-1){area.append(el("p","已完成 6 次，下一頁比較不同間距的紀錄。"));ctx.ready(true);return}
      const t=a.touch_trials[i];area.append(el("p","第 "+(i+1)+"／6 次　測試部位："+t.site,"station-note"));
      const reveal=button(area,"受測者已轉開，顯示給操作者",()=>{
        reveal.remove();touchGuide(area,[t.gapMm]);
        area.append(el("strong","受測者回報"));const row=el("div",undefined,"choices");area.append(row);
        for(const value of ["一點","兩點","不確定"])button(row,value,()=>{t.response=value;ctx.save();trial()});
      },"act");
    }trial();
  });
  function assessTouch(groups){
    if(groups.some(group=>group.count<2))return ["資料不足","請完成三種刺激各兩次，再來看綜合判斷。"];
    const [single,wide,narrow]=groups;
    if(narrow.correct>wide.correct)return ["結果反常，值得再測","0.5 cm 反而比 1 cm 辨識得好。檢查有沒有量錯間距、兩個鑷尖是否同時碰到皮膚、每次的接觸位置和力道是否接近，再重測一次。"];
    if(groups.every(group=>group.correct===2))return ["敏銳","單點和兩種雙點間距全部辨識成功，連 0.5 cm 的兩點也都能分開。"];
    if(groups.every(group=>group.wrong===2))return ["這次辨識不敏銳","六次都報成另一種點數，連單點對照也答錯。先確認操作和回報方式，再試一次。"];
    if(single.correct===2&&wide.correct===2&&narrow.wrong===2)return ["還 OK","能穩定辨識單點和 1 cm 的雙點，兩點靠近到 0.5 cm 時就較難分辨。"];
    return ["辨識表現不一致","有些試次答對，有些答錯或不確定。比較各張卡的次數，再用相同位置與力道重測。"];
  }
  page(2,"間距變小，兩點還分得清嗎？",({root,para,a,ctx})=>{
    const trials=(a.touch_trials||[]).filter(trial=>trial.response);
    const cards=el("div",undefined,"touch-results");root.append(cards);
    const groups=[];
    for(const gap of [0,10,5]){
      const attempts=trials.filter(trial=>trial.gapMm===gap);
      const successes=attempts.filter(trial=>trial.response===(gap?"兩點":"一點")).length;
      const uncertain=attempts.filter(trial=>trial.response==="不確定").length;
      groups.push({count:attempts.length,correct:successes,wrong:attempts.length-successes-uncertain});
      const card=el("section");cards.append(card);
      card.append(el("h3",gap?"雙點・"+gap/10+" cm":"單點對照"));
      if(!attempts.length){card.append(el("p","尚未記錄"));continue;}
      card.append(el("p","辨識成功 "+successes+" 次","touch-success"));
      card.append(el("p","辨識不成功 "+(attempts.length-successes)+" 次","touch-miss"));
      if(uncertain)card.append(el("p","其中 "+uncertain+" 次回答「不確定」"));
      const reading=gap===0?"單點用來確認能否察覺接觸。":successes===attempts.length
        ?"這次在此間距都能分辨兩點，辨識較敏銳。"
        :successes?"這次在此間距有時能分辨兩點。":"這次在此間距較難分辨兩點。";
      card.append(el("p",reading));
    }
    const [rating,reason]=assessTouch(groups);
    const summary=el("section",undefined,"station-note");
    summary.append(el("h3","綜合判斷｜"+rating),el("p",reason));root.append(summary);
    para("當兩個刺激來源很接近時，前臂可能把兩點感覺成一點。這些結果反映你在這次實驗、這個部位與間距下的辨識能力。","station-note");ctx.ready(true);
  });
  page(3,"皮膚也會覺得辣嗎？",({para,a,select,ctx})=>{
    para("切辣椒時，手有時會感到灼熱。這一站透過研究資料測試你的預測，請讓辣椒留在桌上。");
    select("如果皮膚接觸辣椒素，我預測……","chili_guess",["皮膚可能感到灼熱","只有舌頭感覺得到","不確定"],()=>ctx.ready(!!a.chili_guess));
  });
  page(3,"哪項觀察支持你的解釋？",({root,para,a,select,ctx})=>{
    para("有一項研究想知道，皮膚接觸辣椒素會產生什麼感覺。研究人員請每位受試者用自己的兩側前臂做比較。");
    const diagram=el("figure",undefined,"study-design");root.append(diagram);
    diagram.append(el("figcaption","實驗設計｜同一人、相同面積的兩處皮膚"));
    const pair=el("div",undefined,"study-pair");diagram.append(pair);
    for(const [label,cream,color] of [["一側前臂","基底乳膏＋辣椒素","#b46746"],["另一側前臂","相同基底乳膏","#748870"]]){
      const arm=el("div");arm.innerHTML='<svg viewBox="0 0 180 75" aria-hidden="true"><path d="M8 30 Q50 27 99 33 L119 23 Q127 19 125 26 L120 32 L152 22 Q160 20 158 26 L136 35 L164 28 Q170 27 167 33 L138 42 L160 37 Q167 36 162 42 L137 51 L149 49 Q156 48 153 53 L127 60 Q114 64 98 54 Q55 52 8 63" fill="#efd0aa" stroke="#655743" stroke-width="2.5"/><rect x="53" y="34" width="17" height="17" rx="3" fill="'+color+'" stroke="#665a48"/></svg>';
      arm.append(el("strong",label),el("span",cream));pair.append(arm);
    }
    diagram.append(el("p","↓　比較受試者回報的感覺"));
    const results=el("div",undefined,"study-pair study-results");diagram.append(results);
    for(const [treatment,observation] of [
      ["含辣椒素的一側","所有受試者都感到輕微灼熱。數週後，灼熱感逐漸減弱，每次持續的時間也縮短。"],
      ["只有基底乳膏的一側","這一側作為對照。研究摘要未提供這一側灼熱感的強度或持續時間。"]
    ]){
      const column=el("div");column.append(el("strong",treatment),el("p",observation));results.append(column);
    }
    const link=el("a","閱讀研究摘要 ↗");link.href="https://pubmed.ncbi.nlm.nih.gov/1784499/";link.target="_blank";link.rel="noopener noreferrer";root.append(link);
    select("哪個觀察最能支持皮膚能感受辣椒素刺激？","chili_evidence",["前臂接觸後出現灼熱感","辣椒看起來很紅","食物吃起來很熱"],()=>ctx.ready(!!a.chili_evidence));
  });
  page(3,"辣椒素如何引起灼熱感？",({root,para,ctx})=>{
    para("前一頁的受試者只在前臂接觸乳膏，就回報了灼熱感。從皮膚到大腦，中間發生了什麼事？");
    const diagram=el("ol",undefined,"pain-path");
    const steps=[
      ["皮膚接觸辣椒素","辣椒素接觸到皮膚裡的感覺神經末梢。",'<path d="M9 31q13 5 23-16 5-8 11-1 4 13-12 20-12 5-22-3Z" fill="#c77651"/><path d="M40 13q-1-6 6-7"/><path d="M5 42q9-5 18 0t18 0 17 0" stroke="#997d5e"/>'],
      ["神經末梢偵測刺激","末梢上的 TRPV1 通道受辣椒素刺激而打開，讓帶電粒子流入，促使神經產生訊號。",'<path d="M3 28h20v10h-20m58-10H41v10h20" fill="#d5b88d"/><path d="M31 12v29m-5-6 5 6 5-6"/><circle cx="32" cy="7" r="3" fill="#bb704c"/>'],
      ["訊號傳往大腦","感覺神經將訊號傳到脊髓，再由脊髓傳往大腦。",'<path d="M4 38l16-10 14 2 14-17m-30 16-1-14m16 15 7 9m7-26 9 1m-9-1 1-8"/><circle cx="20" cy="28" r="5" fill="#c7ad79"/>'],
      ["感到灼熱或疼痛","大腦處理傳入的訊號，於是我們感覺到皮膚在灼熱，甚至疼痛。",'<path d="M14 35q-10-5-4-14 0-9 10-10 6-8 14-4 10-4 15 5 11 2 9 14 2 10-11 11l-4 8-7-8q-14 5-22-2Z" fill="#d9bc9d"/><path d="M20 15q8-3 6 6m13-9q-6 5-1 9m9-3q7 7-1 10m-28-1q7-4 10 2"/>']
    ];
    for(const [title,detail,icon] of steps){
      const item=el("li");item.innerHTML='<svg viewBox="0 0 64 50" aria-hidden="true"><g fill="none" stroke="#52604c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+icon+'</g></svg>';
      item.append(el("strong",title),el("p",detail));diagram.append(item);
    }
    root.append(diagram);
    para("皮膚的自由神經末梢本身就能偵測刺激。即使皮膚溫度沒有升高，辣椒素仍能啟動這條痛覺路徑，讓人覺得燙。","station-note");
    ctx.ready(true);
  });
  window.senseSummary=function(data){
    const a=data.answers||{},rows=[];
    function add(station,label,value){rows.push({station,label,value:value||"尚未記錄"})}
    add(1,"溫覺預測",a.water_guess);add(1,"溫覺參與方式",a.water_mode);
    if(a.water_afterR)add(1,"手部感覺","右手 "+a.water_beforeR+" → "+a.water_afterR+"；左手 "+a.water_beforeL+" → "+a.water_afterL);
    for(const n of [3,6,12])add(4,n+" FPS"+(a["fps_static"+n]?"（靜態）":""),a["fps_"+n]);
    add(4,"開始有連續感",a.fps_threshold);add(5,"圓環觀察",a.ring_mode);
    if(a.ring_shape)add(5,"後像",a.ring_shape+"・"+a.ring_color);
    for(const [id,title] of [["wall","黑白磚牆"],["dots","白點網格"],["tiles","黃綠方格"],["rings","藍黃圓盤"]])add(6,title,a["illusion_"+id]);
    add(6,"水平線預測",a.illusion_length);add(6,"灰階預測",a.illusion_light);
    add(5,"人物反相圖",a.person_result);add(6,"花圈裡的圓形",a.illusion_circle);add(6,"洞穴裡的巨人",a.illusion_giant);add(5,"紫點追逐",a.illusion_lilac?.join("、"));

    add(2,"前臂兩點辨別",a.touch_mode);add(2,"已回報試次",String((a.touch_trials||[]).filter(t=>t.response).length));add(3,"辣椒預測",a.chili_guess);add(3,"支持的證據",a.chili_evidence);
    return rows.sort((first, second) => first.station - second.station);
  };
  window.previousPageOrder = pages.map(entry => entry.title);
  window.pages = pages.sort((first, second) => first.station - second.station);
})();
