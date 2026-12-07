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
  function showHandMovement(root, moveToMiddle) {
    const figure = el("figure");
    const drawing = el("div");
    const caption = moveToMiddle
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
      function hand(right) {
        const initial = right ? centers[0] : centers[2];
        const final = moveToMiddle ? centers[1] + (right ? -29 : 29) : initial;
        const positions = moveToMiddle
          ? [initial+' 103',initial+' 58',final+' 58',final+' 103']
          : [initial+' 58',initial+' 58',final+' 103',final+' 103'];
        const animation = reduced ? "" : '<animateTransform attributeName="transform" type="translate" values="'+positions.join(";")+'" keyTimes="0;.3;.68;1" dur="2.8s" fill="freeze"/>';
        return '<g transform="translate('+final+' 103)">'+animation+
          '<text y="-19">'+(right?"右手":"左手")+'</text><g transform="scale('+(right?1:-1)+' 1)" stroke="#534637" stroke-width="2.5" stroke-linejoin="round"><path fill="#f5cfaa" d="M-13 -8H10L11 11L23 23Q27 30 21 32L12 26L12 48Q10 55 6 49L5 33L4 54Q1 60 -2 54L-3 34L-4 51Q-7 56 -10 50L-11 32L-12 44Q-15 49 -18 43L-19 24Q-19 18 -15 10Z"/><path d="M-16 -9H12V0H-16Z" fill="#779179"/></g></g>';
      }
      drawing.innerHTML = '<svg viewBox="0 0 550 250" role="img" aria-label="'+caption+'" style="display:block;width:100%;max-width:640px;margin:auto;background:#faf7e9;border-radius:16px;font:600 19px sans-serif;text-anchor:middle;fill:#39483a">'+basins+hand(true)+hand(false)+names+'</svg>';
    }
    replay();
    button(figure,"重播動作",replay);
  }
  function basins(root){
    const row=el("div",undefined,"basins");root.append(row);
    for(const [name,col,temp] of [["甲盆（溫熱水）","#c98068",40],["乙盆（室溫水）","#a6b79b",20],["丙盆（涼水）","#81adc2",10]]){
      const cell=el("div",undefined,"basin");
      cell.innerHTML='<svg viewBox="0 0 120 120" aria-label="'+temp+' 度" role="img"><path d="M5 76 Q60 61 115 76 L99 105 Q60 119 21 105 Z" fill="'+col+'" stroke="#554936" stroke-width="3"/><ellipse cx="60" cy="76" rx="54" ry="9" fill="#deebdd" stroke="#554936" stroke-width="2"/><rect x="34" y="13" width="10" height="66" rx="5" fill="white" stroke="#554936" stroke-width="2"/><path d="M39 79 V'+(70-temp)+'" stroke="#b84935" stroke-width="5"/><circle cx="39" cy="80" r="6" fill="#b84935"/><path d="M45 25h5m-5 10h5m-5 10h5m-5 10h5" stroke="#554936"/><text x="80" y="44" text-anchor="middle" font-size="21" fill="#343e30">'+temp+'°C</text></svg>';
      cell.append(el("strong",name));row.append(cell);
    }
  }
  page(1,"同一盆水，兩手會覺得一樣嗎？",({para,root,select,a,ctx})=>{
    para("右手先碰溫熱水，左手先碰涼水。稍後一起放進室溫水，猜猜會怎樣？");basins(root);
    select("我的預測","water_guess",["兩手感覺相同","兩手感覺不同","還不確定"],()=>ctx.ready(!!a.water_guess));
  });
  page(1,"準備好三盆水",({para,root,put,a,ctx})=>{
    basins(root);para("使用溫度計確認三盆水都適合接觸，約為40/20/10度。兩人一組，一人操作平板，一人感受水溫。");
    let interval;
    const countdown=button(root,"開始倒數 30 秒",()=>{
      const deadline=Date.now()+30000;
      countdown.disabled=true;
      function update(){
        const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
        countdown.textContent=left?"倒數 "+left+" 秒":"時間到，重新倒數 30 秒";
        if(!left){clearInterval(interval);countdown.disabled=false;}
      }
      interval=setInterval(update,200);update();
    });
    ctx.cleanup(()=>clearInterval(interval));
    const rows=el("div",undefined,"choices");root.append(rows);
    for(const mode of ["親自實驗","觀察示範"])button(rows,mode,()=>{put("water_mode",mode);for(const b of rows.children)b.setAttribute("aria-pressed",String(b.textContent===mode));ctx.ready(true)});
    for(const b of rows.children)b.setAttribute("aria-pressed",String(b.textContent===a.water_mode));ctx.ready(!!a.water_mode);
  });
  page(1,"右手放甲盆（溫熱水），左手放丙盆（涼水）",({para,root,ctx,a,put,select})=>{
    showHandMovement(root,false);
    const demo=a.water_mode==="觀察示範";
    para(demo?"示範紀錄：一位同學剛把右手放進甲盆（溫熱水）時覺得偏暖，左手放進丙盆（涼水）時覺得偏涼。請代他登記兩手的感覺。":"請夥伴按下計時，再把右手放進甲盆（溫熱水）、左手放進丙盆（涼水）。口頭告訴夥伴剛入水的感覺，請他代按。");
    const check=()=>ctx.ready(!!(a.water_beforeR&&a.water_beforeL&&(a.water_timeDone||demo)));
    const timer=el("p","");root.append(timer);let id;
    if(!demo){
      const start=button(root,"開始 60 秒計時",()=>{
        start.disabled=true;const end=Date.now()+60000;
        const tick=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));timer.textContent=s?'剩 '+s+' 秒':'時間到！請夥伴按下一頁，兩手一起移進乙盆（室溫水）。';if(!s){clearInterval(id);put("water_timeDone",true);check()}};
        id=setInterval(tick,250);tick();
      },"act");
      if(a.water_timeDone){timer.textContent="已完成計時";start.hidden=true}
      button(root,"結束接觸，改看示範",()=>{clearInterval(id);put("water_mode","觀察示範");put("water_timeDone",true);timer.textContent="示範觀察：右手在溫熱水中覺得偏暖，左手在涼水中覺得偏涼。";start.hidden=true;check()});
      ctx.cleanup(()=>clearInterval(id));
    }
    const columns=el("div",undefined,"hand-columns");root.append(columns);
    select("右手在甲盆（溫熱水）","water_beforeR",temps,check,columns);select("左手在丙盆（涼水）","water_beforeL",temps,check,columns);
  });
  page(1,"兩手一起移進乙盆（室溫水）",({root,para,select,a,ctx})=>{
    showHandMovement(root,true);
    para(a.water_mode==="觀察示範"?"示範紀錄：剛移入室溫水，原先泡溫熱水的右手覺得偏涼，原先泡涼水的左手覺得偏暖。":"兩手同時放入同一盆室溫水，立刻說出各手感覺，由夥伴代按。完成後擦乾雙手。");
    const check=()=>ctx.ready(!!(a.water_afterL&&a.water_afterR));
    const columns=el("div",undefined,"hand-columns");root.append(columns);
    select("右手現在覺得","water_afterR",temps,check,columns);select("左手現在覺得","water_afterL",temps,check,columns);
  });
  page(1,"比較同一盆水的兩種感覺",({root,para,a,ctx})=>{
    const table=el("table");root.append(table);
    const head=table.createTHead().insertRow();for(const title of ["觀察時機","右手","左手"])head.append(el("th",title));
    const body=table.createTBody();
    for(const row of [["一開始","甲盆（溫熱水）","丙盆（涼水）",a.water_beforeR,a.water_beforeL],["放到中間","乙盆（室溫水）","乙盆（室溫水）",a.water_afterR,a.water_afterL]]){
      const tr=body.insertRow();tr.append(el("th",row[0]));
      for(const i of [1,2]){const cell=tr.insertCell();cell.append(el("small",row[i]),el("br"),el("strong",row[i+2]||"尚未記錄"));}
    }
    const comparison=body.insertRow();comparison.append(el("th","兩手感受"));
    const result=comparison.insertCell();result.colSpan=2;
    result.textContent=(!a.water_afterR||!a.water_afterL)?"尚未記錄":([a.water_afterR,a.water_afterL].includes("不確定")?"這次無法確定":a.water_afterR===a.water_afterL?"兩手感受相同":"兩手感受不同");
    para("皮膚先適應了各自的水溫。移入乙盆（室溫水）時，右手接觸的水變涼、左手接觸的水變暖；即使乙盆（室溫水）水溫相同，兩手的感覺也可能不同。");ctx.ready(true);
  });
  page(2,"一格一格，看怪獸走路",({root,para,ctx,put,a})=>{
    para("按「下一格」，留意暴龍的腳與尾巴在哪裡改變。");
    const stage=el("div",undefined,"stage"),img=el("img",undefined,"dino"),caption=el("span");img.alt="學習島暴龍的走路姿勢";stage.append(img,caption);root.append(stage);
    let i=a.fps_frame||0;function show(){img.src="assets/dino-"+i+".png";caption.textContent="第 "+(i+1)+" 格／共 6 格"}show();
    const row=el("div",undefined,"choices");root.append(row);
    for(const [label,d] of [["上一格",-1],["下一格",1]])button(row,label,()=>{i=(i+d+6)%6;put("fps_frame",i);put("fps_stepped",true);show();ctx.ready(true)});
    ctx.ready(!!a.fps_stepped);
  });
  for(const fps of [3,6,12]){
    page(2,"觀察每秒 "+fps+" 格的暴龍",({root,para,ctx,put,a,select})=>{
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
  page(2,"哪一檔開始有連續感？",({root,para,a,ctx,select})=>{
    para("FPS 表示每秒顯示的影格數。你也可以拉動滑桿試播，比較畫格的跳動幅度。");
    const stage=el("div",undefined,"stage"),img=el("img",undefined,"dino");img.src="assets/dino-0.png";img.alt="自由調整的暴龍動畫";stage.append(img);root.append(stage);
    const label=el("label","每秒 6 格"),slider=el("input");slider.type="range";slider.min=2;slider.max=12;slider.value=6;slider.setAttribute("aria-label","每秒影格數");root.append(label,slider);
    let timer,playing=false;function start(){clearInterval(timer);if(!playing)return;let tick=0;const fps=Number(slider.value);timer=setInterval(()=>{tick++;img.src="assets/dino-"+(Math.floor(tick*12/fps)%6)+".png"},1000/fps)}
    slider.oninput=()=>{label.textContent="每秒 "+slider.value+" 格";start()};const play=button(root,"播放",()=>{playing=!playing;play.textContent=playing?"暫停":"播放";start()});ctx.cleanup(()=>clearInterval(timer));
    select("比較剛才三檔，你最先在哪一檔看出連續感？","fps_threshold",["3 FPS","6 FPS","12 FPS","都不明顯","不確定"],()=>ctx.ready(!!a.fps_threshold));
  });
  function observe(root,ctx,kind,onFinish){
    const dialog=el("dialog"),stage=el("div"),dot=el("span");
    dialog.setAttribute("aria-label","沉浸觀察");root.append(dialog);
    dialog.style.cssText="position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;background:black;color:white";
    stage.style.cssText="position:absolute;inset:0;display:grid;place-items:center;background:black";
    const figure=el(kind==="ring"?"div":"img");dialog.append(stage);stage.append(figure);
    if(kind==="ring")figure.style.cssText="width:min(65vmin,680px);aspect-ratio:1;border:clamp(45px,15vmin,155px) solid #1977bf;border-radius:50%;box-sizing:border-box";
    else{
      figure.src=kind==="person"?"assets/portrait-negative.jpg":"assets/lilac.gif";
      figure.alt=kind==="person"?"講義中的人物反相照片":"紫色光點環繞中央十字";
      figure.style.cssText="width:100%;height:100%;object-fit:contain;position:absolute";
      if(kind==="lilac")stage.style.background="#bfbfbf";
    }
    dot.style.cssText="position:absolute;width:8px;height:8px;border-radius:50%;background:#111;border:1px solid white";
    if(kind!=="lilac")stage.append(dot);
    const exit=button(dialog,"停止觀察",()=>dialog.close());
    exit.style.cssText="position:absolute;bottom:max(12px,env(safe-area-inset-bottom));right:16px;font-size:16px;min-height:44px;z-index:1";
    let timer;
    const start=button(root,"開始觀察",()=>{
      figure.hidden=false;stage.style.background=kind==="lilac"?"#bfbfbf":"black";exit.textContent="停止觀察";
      dialog.showModal();exit.focus();
      if(kind==="lilac"){onFinish();return}
      timer=setTimeout(()=>{figure.hidden=true;stage.style.background="white";exit.textContent="結束觀察並記錄";onFinish()},10000);
    },"act");
    dialog.addEventListener("close",()=>{clearTimeout(timer);start.focus()});
    ctx.cleanup(()=>{clearTimeout(timer);if(dialog.open)dialog.close()});
  }
  page(2,"為什麼影像會短暫留下？",({para,ctx})=>{
    para("光線離開後，視覺系統對剛才光刺激的反應仍會延續一小段時間。如果留下的影像和原圖明暗方向相同，例如亮的地方仍然亮，這種現象稱為正片後像。");
    para("回想怪獸的腳：逐格看時，每一張都是靜止的；接連播放時，大腦把不同位置的腳判讀成移動。這是似動知覺，與看到短暫留下的後像是兩種現象。","station-note");ctx.ready(true);
  });
  page(3,"注視藍色圓環",({root,para,ctx,put,a})=>{
    para("按開始，讓圓環占滿視野。看著中央小點 10 秒，可以自然眨眼。黑底換成白底後，視線留在原處，看看有什麼變化。");
    observe(root,ctx,"ring",()=>{put("ring_mode","親自觀察");ctx.ready(true)});
    button(root,"看文字示範",()=>{para("示範者看到淡黃色的環形影像，幾秒後逐漸淡去。","station-note");put("ring_mode","觀察示範");ctx.ready(true)});
    ctx.ready(!!a.ring_mode);
  });
  page(3,"剛才留下什麼影像？",({select,a,ctx})=>{
    const check=()=>ctx.ready(!!(a.ring_shape&&a.ring_color));
    select("我觀察到的形狀","ring_shape",["圓環","其他形狀","沒看到","不確定"],check);
    select("我觀察到的顏色","ring_color",["偏藍","偏黃或橙","灰白","其他顏色","沒看到或不確定"],check);
  });
  page(3,"換成人物反相圖",({root,para,ctx,put,a})=>{
    para("看著照片中央的小點。10 秒後會換成白底，看看留下的人像和原圖有什麼不同。");
    observe(root,ctx,"person",()=>{put("person_mode","親自觀察");ctx.ready(true)});
    button(root,"看文字示範",()=>{para("示範者看到人像短暫浮現，原來偏藍的區域變得較暖。","station-note");put("person_mode","觀察示範");ctx.ready(true)});
    ctx.ready(!!a.person_mode);
  });
  page(3,"白底上浮現了什麼？",({select,a,ctx})=>{
    select("人物的後像看起來如何？","person_result",["顏色接近一般照片","看得到輪廓，顏色不明顯","其他變化","沒有看到或不確定"],()=>ctx.ready(!!a.person_result));
  });
  page(3,"為什麼會出現負片後像？",({para,ctx})=>{
    para("持續注視色彩時，視覺系統逐漸適應這個刺激。轉到白底時，原位置可能短暫出現偏向互補色的影像。藍色圓環可能留下偏黃的圓環，反相照片也可能浮現接近自然色的人像。");ctx.ready(true);
  });
  page(3,"紫色光點追逐",({root,para,a,put,ctx})=>{
    para("把目光停在中央十字，留意周圍光點。觀察後按「停止觀察」。");
    observe(root,ctx,"lilac",()=>{put("illusion_lilacMode","親自觀察");ctx.ready(true)});
    button(root,"看文字示範",()=>{para("示範者看見缺口繞行，偶爾出現淡綠光點，周圍紫點漸淡。","station-note");put("illusion_lilacMode","觀察示範");ctx.ready(true)});
    ctx.ready(!!a.illusion_lilacMode);
  });
  page(3,"記下光點的變化",({para,root,a,put,ctx})=>{
    para("選出你觀察到的變化，可以複選。");
    const row=el("div",undefined,"choices");root.append(row);
    const opts=["有個缺口在移動","看見綠色光點","周圍紫點漸淡","沒有明顯變化","不確定"];
    function update(){const values=a.illusion_lilac||[];for(const b of row.children)b.setAttribute("aria-pressed",String(values.includes(b.textContent)));ctx.ready(values.length>0)}
    for(const opt of opts)button(row,opt,()=>{let values=a.illusion_lilac||[];if(values.includes(opt))values=values.filter(v=>v!==opt);else if(opts.indexOf(opt)>=3)values=[opt];else values=[...values.filter(v=>opts.indexOf(v)<3),opt];put("illusion_lilac",values);update()});update();
  });
  page(3,"紫點真的變綠了嗎？",({para,ctx})=>{
    para("畫面輪流移除一個紫點，形成繞行的缺口。注視中央時，消失位置可能出現偏綠的負片後像；持續不動的周邊紫點也可能逐漸變淡。");ctx.ready(true);
  });
  const lens=["上方較長","下方較長","一樣長","不確定"];
  function lines(root,reveal){
    const stage=el("div",undefined,"stage");
    stage.innerHTML='<svg class="linefig" viewBox="0 0 320 160" role="img" aria-label="兩條帶不同箭翼的水平線"><g stroke="#483e30" stroke-width="4" stroke-linecap="round" fill="none"><path d="M78 43 H242 M99 22 L78 43 L99 64 M221 22 L242 43 L221 64"/><path d="M78 117 H242 M57 96 L78 117 L57 138 M263 96 L242 117 L263 138"/></g>'+(reveal?'<path d="M78 8 V152 M242 8 V152" fill="none" stroke="#376c57" stroke-width="3" stroke-dasharray="5 4"/>':'')+'</svg>';root.append(stage);
  }
  page(4,"哪一條水平線看起來較長？",({para,root,select,a,ctx})=>{
    para("只比較兩端箭翼之間的水平部分。");lines(root,false);
    select("我的判斷","illusion_length",lens,()=>ctx.ready(!!a.illusion_length));
  });
  page(4,"對齊端點，檢查線長",({para,root,ctx})=>{
    lines(root,true);para("兩條虛線都通過上下兩條水平線的端點。箭翼方向會影響我們對長度的判斷。");ctx.ready(true);
  });
  function shades(root,reveal){
    const stage=el("div",undefined,"stage"),row=el("div",undefined,"shades");stage.append(row);root.append(stage);
    for(const color of ["#383838","#d0d0d0"]){const bg=el("div"),patch=el("span",undefined,"patch");bg.style.background=reveal?"#aaa":color;bg.append(patch);row.append(bg)}
  }
  page(4,"左右兩塊小方形，哪塊比較亮？",({root,select,a,ctx})=>{
    shades(root,false);select("我的判斷","illusion_light",["左邊較亮","右邊較亮","一樣亮","不確定"],()=>ctx.ready(!!a.illusion_light));
  });
  page(4,"換成同一個背景",({root,para,ctx})=>{
    shades(root,true);para("兩個小方形的灰階值完全相同。先前的深淺背景改變了它們看起來的亮度。");ctx.ready(true);
  });
  function compareDiagram(title,key,question,choices,draw,explanation){
    const display=(root,revealed)=>{
      const stage=el("div",undefined,"stage");
      stage.innerHTML='<svg role="img" aria-label="'+title+'" viewBox="0 0 500 220" style="width:min(100%,670px);height:auto">'+draw(revealed)+'</svg>';
      root.append(stage);
    };
    page(4,title,({root,select,a,ctx})=>{display(root,false);select(question,key,choices,()=>ctx.ready(!!a[key]))});
    page(4,"驗證觀察："+title,({root,para,ctx})=>{display(root,true);para(explanation);ctx.ready(true)});
  }
  compareDiagram("花圈裡的圓形","illusion_circle","哪個橘色圓看起來比較大？",["左邊","右邊","一樣大","不確定"],reveal=>{
    let s="";for(const [cx,r,d] of [[125,10,44],[375,29,69]]){
      if(!reveal)for(let i=0;i<6;i++){const theta=i*Math.PI/3;s+='<circle cx="'+(cx+d*Math.cos(theta))+'" cy="'+(110+d*Math.sin(theta))+'" r="'+r+'" fill="#7d9988"/>'}
      s+='<circle cx="'+cx+'" cy="110" r="22" fill="#c86942"/>';
    }return s+(reveal?'<path d="M80 88 H420 M80 132 H420" stroke="#364f45" stroke-dasharray="5 5"/>':'')
  },"移除周圍的圓後，兩條虛線同時碰到兩個橘圓的上下緣。周圍圓形的大小影響了判斷。");
  compareDiagram("鐵軌上的橫木","illusion_track","兩根橘色橫木，哪根看起來較長？",["上方","下方","一樣長","不確定"],reveal=>{
    const rails=reveal?'<path d="M195 35 V188 M305 35 V188" stroke="#536e59" stroke-dasharray="5 5"/>':'<g fill="none" stroke="#536e59" stroke-width="5"><path d="M60 213 L224 10 M440 213 L276 10"/><path d="M97 170 H403 M130 130 H370 M157 98 H343 M180 68 H320 M198 45 H302"/></g>';
    return rails+'<path d="M195 60 H305 M195 160 H305" stroke="#bd633d" stroke-width="12"/>'
  },"移開鐵軌後，上下橫木的兩端都對齊。向遠處收窄的線條提供了深度線索，改變了長度的觀感。");
  const sampleTouch=[
    {site:"指腹",points:1,gapMm:0,response:"一點"},{site:"指腹",points:2,gapMm:10,response:"兩點"},
    {site:"前臂",points:1,gapMm:0,response:"一點"},{site:"前臂",points:2,gapMm:10,response:"一點"}
  ];
  page(7,"分辨一點或兩點",({para,select,a,ctx})=>{
    para("請夥伴用乾淨的圓鈍教具，先輕碰指腹，再測前臂。你轉開視線，只回報「一點、兩點或不確定」。兩端同時輕觸，不壓痛皮膚。有不適可隨時停止。");
    para("每個部位有 6 次。夥伴按平板記下你的結果，完成後交換角色，另一人用自己的紀錄操作。","station-note");
    select("這一站的參與方式","touch_mode",["親自受測","閱讀示範紀錄"],()=>ctx.ready(!!a.touch_mode));
  });
  function makeTrials(){
    const out=[];for(const site of ["指腹","前臂"]){
      const trials=[0,0,5,5,10,10].map(gapMm=>({site,points:gapMm?2:1,gapMm,response:null}));
      for(let i=trials.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[trials[i],trials[j]]=[trials[j],trials[i]]}out.push(...trials)
    }return out;
  }
  page(7,"請受測者看向別處",({root,para,a,ctx,put})=>{
    const area=el("div",undefined,"experiment");root.append(area);
    function demo(){
      area.replaceChildren();area.append(el("p","教學示例（模擬資料）","station-note"));
      for(const t of sampleTouch)area.append(el("p",t.site+"・實際"+t.points+"點"+(t.gapMm?"（相隔 "+t.gapMm+" mm）":"")+" → 回報"+t.response));
      ctx.ready(true);
    }
    if(a.touch_mode==="閱讀示範紀錄"){demo();return}
    if(!Array.isArray(a.touch_trials)||a.touch_trials.length!==12)put("touch_trials",makeTrials());
    function trial(){
      area.replaceChildren();const i=a.touch_trials.findIndex(t=>!t.response);
      if(i===-1){area.append(el("p","已完成 12 次，下一頁比較兩個部位。"));ctx.ready(true);return}
      const t=a.touch_trials[i];area.append(el("p","第 "+(i+1)+"／12 次　測試部位："+t.site,"station-note"));
      const reveal=button(area,"受測者已轉開，顯示給操作者",()=>{
        reveal.remove();area.append(el("p",t.points===1?"用一個鈍頭輕觸一次。":"將兩個鈍頭相隔 "+t.gapMm+" mm，同時輕觸一次。"));
        area.append(el("strong","受測者回報"));const row=el("div",undefined,"choices");area.append(row);
        for(const value of ["一點","兩點","不確定"])button(row,value,()=>{t.response=value;ctx.save();trial()});
      },"act");
      button(area,"停止接觸，改讀示範",()=>{put("touch_mode","閱讀示範紀錄");demo()});
    }trial();
  });
  page(7,"同樣的間距，兩處皮膚分得清嗎？",({root,para,a,ctx})=>{
    const demo=a.touch_mode==="閱讀示範紀錄",trial=demo?sampleTouch:(a.touch_trials||[]);
    if(demo)para("以下為教學示例。","station-note");
    const table=el("table");table.innerHTML="<thead><tr><th>實際刺激</th><th>指腹答對</th><th>前臂答對</th></tr></thead>";const body=el("tbody");table.append(body);root.append(table);
    for(const gap of [...new Set(trial.map(t=>t.gapMm))].sort((x,y)=>x-y)){const tr=el("tr");tr.append(el("th",gap?("兩點・"+gap+" mm"):"單點對照"));for(const site of ["指腹","前臂"]){const rows=trial.filter(t=>t.site===site&&t.gapMm===gap);tr.append(el("td",rows.filter(t=>t.response===(gap?"兩點":"一點")).length+"／"+rows.length))}body.append(tr)}
    para("把相同間距的結果放在一起比較。感覺神經末梢的分布和感受區大小會影響兩點辨別；實際接觸兩點時，有時會感覺成一點。");ctx.ready(true);
  });
  page(5,"皮膚也會覺得辣嗎？",({para,a,select,ctx})=>{
    para("切辣椒時，手有時會感到灼熱。這一站透過研究資料測試你的預測，請讓辣椒留在桌上。");
    select("如果皮膚接觸辣椒素，我預測……","chili_guess",["皮膚可能感到灼熱","只有舌頭感覺得到","不確定"],()=>ctx.ready(!!a.chili_guess));
  });
  page(5,"哪項觀察支持你的解釋？",({root,para,a,select,ctx})=>{
    para("研究者在受試者一側前臂使用含辣椒素的乳膏，另一側使用相同基底的乳膏作對照。研究記錄到含辣椒素的一側出現輕微灼熱感。","station-note");
    const link=el("a","閱讀研究摘要 ↗");link.href="https://pubmed.ncbi.nlm.nih.gov/1784499/";link.target="_blank";link.rel="noopener noreferrer";root.append(link);
    select("哪個觀察最能支持皮膚能感受辣椒素刺激？","chili_evidence",["前臂接觸後出現灼熱感","辣椒看起來很紅","食物吃起來很熱"],()=>ctx.ready(!!a.chili_evidence));
  });
  window.senseSummary=function(data){
    const a=data.answers||{},rows=[];
    function add(station,label,value){rows.push({station,label,value:value||"尚未記錄"})}
    add(1,"溫覺預測",a.water_guess);add(1,"溫覺參與方式",a.water_mode);
    if(a.water_afterR)add(1,"手部感覺","右手 "+a.water_beforeR+" → "+a.water_afterR+"；左手 "+a.water_beforeL+" → "+a.water_afterL);
    for(const n of [3,6,12])add(2,n+" FPS"+(a["fps_static"+n]?"（靜態）":""),a["fps_"+n]);
    add(2,"開始有連續感",a.fps_threshold);add(3,"圓環觀察",a.ring_mode);
    if(a.ring_shape)add(3,"後像",a.ring_shape+"・"+a.ring_color);
    add(4,"水平線預測",a.illusion_length);add(4,"灰階預測",a.illusion_light);
    add(3,"人物反相圖",a.person_result);add(4,"花圈裡的圓形",a.illusion_circle);add(4,"鐵軌上的橫木",a.illusion_track);add(3,"紫點追逐",a.illusion_lilac?.join("、"));

    add(5,"辣椒預測",a.chili_guess);add(5,"支持的證據",a.chili_evidence);
    return rows;
  };
  window.touchPages=pages.filter(p=>p.station===7);
  window.pages=pages.filter(p=>p.station!==7).sort((a,b)=>a.station-b.station);
})();
