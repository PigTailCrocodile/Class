(() => {
  "use strict";
  const el=id=>document.getElementById(id);
  const canvas=document.querySelector("canvas"), c=canvas.getContext("2d");
  const bg=document.createElement("canvas");
  bg.width=1000;bg.height=600;
  paintStage(bg.getContext("2d"));
  const sprite=path=>{
    const img=new Image();
    img.onerror=()=>el("notice").textContent="素材加载失败，请检查 "+path;
    img.src=path;
    return img;
  };
  const hero=sprite("player/hero.svg"), boss=sprite("assets/keeper.svg");
  const profile=window.Hero || {};
  el("name").textContent=String(profile.name||"无名").slice(0,8);
  el("skill").textContent=String(profile.skill||"自创技能").slice(0,9);
  let mode="trial", game, status, last, accumulator, previousLog;
  const held=new Set(),taps=new Set();
  const down=k=>held.has(k)||taps.has(k);
  const clock=t=>[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,"0")).join(":");
  const activeDialog=()=>document.querySelector("dialog[open]");
  function setStatus(next){
    status=next;
    held.clear();taps.clear();
    const s=game.read(), ready=mode==="lab"?"开始训练":"开始挑战";
    el("play").textContent={ready,play:"暂停",paused:"继续",won:"再次挑战",lost:"重新挑战",timeout:"重新挑战"}[next];
    el("veil").hidden=["ready","play"].includes(next);
    el("result").textContent=({won:"挑战成功",paused:"已暂停",lost:"挑战失败",timeout:"时间已到"})[next]||"";
    el("summary").textContent=next==="paused"?"按 P 或点击继续":"命中 "+s.hits+" 次　·　累计伤害 "+s.dealt+"　·　按 R 重置";
  }
  function reset(next=mode){
    mode=next;
    const lab=mode==="lab";
    for(const id of ["trial","lab"]) el(id).setAttribute("aria-pressed",id===mode);
    el("chapter").textContent=lab?"自由练习":"第一关";
    el("title").textContent=GateLevels[mode].name;
    el("task").textContent=lab?"靶子会自动恢复，落雷不扣血。重置后，试试只按一次 K。":"在 60 秒内击败镇月守卫。躲开落雷，用你自己的方式过关。";
    game=GateGame(mode,profile);accumulator=0;previousLog=null;
    setStatus("ready");update(game.read());
  }
  function toggle(){
    if(status==="play") return setStatus("paused");
    if(!["paused","ready"].includes(status)) reset();
    setStatus("play");
  }
  function update(s){
    const cooldown=t=>t?(t/60).toFixed(1)+"s":"";
    el("life").value=s.hp;el("hp").textContent=s.hp+" / 100";
    el("power").textContent=el("energy").value=s.energy;
    el("boss").value=s.target.hp;el("enemyHp").textContent=s.target.hp+" / 360";
    el("hits").textContent=s.hits;el("damage").textContent=s.dealt;
    el("kc").textContent=cooldown(s.cool)||(s.energy<40?"蓄能":"");
    el("dc").textContent=cooldown(s.dash);
    el("clock").textContent=clock(mode==="lab"?Math.floor(s.tick/60):Math.ceil((3600-s.tick)/60));
    if(previousLog!==s.log[0]){
      previousLog=s.log[0];
      const lines=s.log.map(e=>clock(Math.floor(e.tick/60))+"　"+e.text);
      if(!lines.length) lines.push(mode==="lab"?"训练场就绪":"守卫已就位");
      el("log").replaceChildren(...lines.map(t=>{const li=document.createElement("li");li.textContent=t;return li;}));
    }
  }
  function ellipse(x,y,rx,ry,color,width=0){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}
    else {c.fillStyle=color;c.fill();}
  }
  function draw(s,t) {
    c.drawImage(bg,0,0);
    for(let i=0;i<42;i++){
      const x=(i*251+t*(7+i%17))%1020,y=(i*71+t*13)%570;
      ellipse(x,y,2+i%3,1.6,i%2?"#ffadc2bc":"#faffbbb3");
    }
    const w=s.warning;
    if(w){
      ellipse(w.x,w.y,68,68,"#ff392b55");ellipse(w.x,w.y,68,68,"#ff8364",4);
      ellipse(w.x,w.y,68*(1-w.left/54),68*(1-w.left/54),"#ffd1ac",3);
    }
    const b=s.target;
    ellipse(b.x,b.y+67,91,16,"#04091c99");
    ellipse(s.x,s.y+39,40,10,"#050b1e99");
    ellipse(s.x,s.y+39,43,10,"#5cffec",2);
    if(s.guard) ellipse(s.x,s.y,58,58,"#baffee",4);
    c.save();c.translate(s.x,s.y+Math.sin(t*3)*2);
    if(s.x>b.x)c.scale(-1,1);
    if(hero.naturalWidth)c.drawImage(hero,-52,-52,112,104);
    else ellipse(0,0,22,22,"#93ffe7");
    c.restore();
    if(b.hp){
      c.save();c.translate(b.x,b.y+Math.sin(t*2)*5);
      c.shadowColor=w?"#ff5f45":"#e79a78";c.shadowBlur=w?26:9;
      if(s.log[0]?.text.includes("命中 · ") && s.tick-s.log[0].tick<5)c.filter="brightness(1.8)";
      if(boss.naturalWidth)c.drawImage(boss,-90,-88,180,167);
      else ellipse(0,0,45,45,"#ff976c");
      c.restore();
    }
    for(const a of s.shots){
      c.save();c.translate(a.x,a.y);c.rotate(a.angle);
      c.shadowBlur=14;c.shadowColor=a.special?"#60ffe7":"#ffb05f";
      ellipse(-12,0,26,5,a.special?"#14cfcd":"#ffb05f");
      ellipse(-4,0,18,2,"white");c.restore();
    }
  }
  function frame(now) {
    accumulator+=Math.min((now-(last||now)),100);
    last=now;
    let changed=false;
    while(accumulator>=1000/60) {
      accumulator-=1000/60;
      if(status!=="play")continue;
      game.step({x:(down("KeyD")||down("ArrowRight"))-(down("KeyA")||down("ArrowLeft")),
        y:(down("KeyS")||down("ArrowDown"))-(down("KeyW")||down("ArrowUp")),
        j:down("KeyJ"),k:down("KeyK"),space:down("Space")});
      taps.clear();changed=true;
    }
    const s=game.read();
    if(changed) {
      update(s);
      if(s.state!=="play") setStatus(s.state);
    }
    draw(s,status==="ready"?now/1000:s.tick/60);
    requestAnimationFrame(frame);
  }
  el("trial").onclick=()=>reset("trial");
  el("lab").onclick=()=>reset("lab");
  el("reset").onclick=()=>reset();
  el("play").onclick=toggle;
  canvas.onclick=()=>{if(status!=="play")toggle();};
  const pause=()=>{if(status==="play")setStatus("paused");};
  window.addEventListener("blur",pause);
  window.addEventListener("keydown",e=>{
    if(activeDialog()||e.ctrlKey||e.altKey||e.metaKey)return;
    const key=e.code;
    if(["KeyP","KeyR"].includes(key)){
      if(!e.repeat) key==="KeyR"?reset():toggle();
      return;
    }
    if(!["KeyJ","KeyK","KeyA","KeyW","KeyS","KeyD","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(key))return;
    e.preventDefault();
    if(e.repeat)return;
    if(status==="ready")toggle();
    if(status==="play"){held.add(key);taps.add(key);}
  });
  window.addEventListener("keyup",e=>held.delete(e.code));
  for(const [id,target] of [["guide","manual"],["evidence","proof"]]){
    el(id).onclick=()=>{pause();el(target).showModal();};
    el(target).querySelector(".close").onclick=()=>el(target).close();
  }
  const fields=[...el("report").querySelectorAll("textarea[required]")];
  for(const field of fields)field.oninput=()=>{
    field.setCustomValidity(field.value.trim()?"":"请填写有效内容");
    el("proofState").textContent="待验证";el("output").hidden=true;
  };
  el("report").onsubmit=e=>{
    e.preventDefault();
    el("proofState").textContent="已自测";
    const out=el("output");
    out.value=fields.map(f=>f.parentElement.firstChild.textContent+"\n"+f.value.trim()).join("\n\n");
    out.hidden=false;out.select();
  };
  if(typeof profile.cast!=="function") el("notice").textContent="请检查 player/hero.js 的语法与 cast 函数。";
  reset();requestAnimationFrame(frame);
})();
