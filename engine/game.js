// 课堂裁判。固定 60 步/秒。世界状态只存在于本次游戏的闭包中。
window.GateGame = function GateGame(mode, hero) {
  "use strict";
  const level = GateLevels[mode];
  const lab = mode === "lab";
  const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
  const freeze = Object.freeze;
  const target = {x:735, y:373, hp:level.life};
  const state = {x:265,y:373,hp:100,energy:100,cool:0,dash:0,guard:0,
    tick:0,casts:0,hits:0,dealt:0,rejected:0,state:"play",basic:0};
  let shots=[], warning=null, serial=0, charge=750, log=[];
  function note(text) {
    log.unshift(freeze({tick:state.tick,text}));
    log.length=Math.min(log.length,4);
  }
  function reject() {
    state.rejected++;
    if (log[0]?.text!=="动作异常，检查 hero.js") note("动作异常，检查 hero.js");
  }
  function snapshot() {
    return freeze({...state, target:freeze({...target}),
      aim:Math.atan2(target.y-state.y,target.x-state.x),
      warning:warning && freeze({...warning})});
  }
  function read() {
    return freeze({...snapshot(),log:freeze(log.slice()),
      shots:freeze(shots.map(b=>freeze({...b})))});
  }
  function spawn(angle,special) {
    shots.push({id:serial++, x:state.x,y:state.y,age:0,angle,special});
  }
  function cast() {
    if (state.cool || charge<300) return;
    // 每项只读取一次，复制并验证基本类型，不合并学生对象。
    try {
      const action=hero.cast(snapshot());
      switch(action.type) {
        case "fan": {
          const list=action.angles;
          if (!Array.isArray(list)) return reject();
          const count=list.length;
          if (!Number.isInteger(count) || count<1 || count>4) return reject();
          const angles=[];
          for(let i=0;i<count;i++) {
            const angle=list[i];
            if (!Number.isFinite(angle)) return reject();
            angles.push(angle % (2*Math.PI));
          }
          for(const a of angles) spawn(a,true);
          note("飞刃出手 × "+count);
          break;
        }
        case "heal": {
          const add=Math.min(12,100-state.hp);
          state.hp+=add;
          note("恢复生命 +"+add);
          break;
        }
        case "guard":
          state.guard=Math.max(state.guard,42);
          note("护盾开启 0.7 秒");
          break;
        default: return reject();
      }
    } catch { return reject(); }
    charge-=300;
    state.energy=Math.floor(charge/7.5);
    state.cool=120;
    state.casts++;
  }
  function move(input) {
    let dx=Number.isFinite(input.x)?Math.sign(input.x):0;
    let dy=Number.isFinite(input.y)?Math.sign(input.y):0;
    let travel=4;
    if(input.space && !state.dash){
      if(!dx && !dy) dx=state.x<target.x?1:-1;
      travel=105;
      state.guard=Math.max(12,state.guard);
      state.dash=90;
      note("闪避");
    }
    const length=Math.hypot(dx,dy)||1;
    state.x=clamp(state.x+dx*travel/length,96,904);
    state.y=clamp(state.y+dy*travel/length,282,525);
  }
  function fly(b) {
    if (b.special && typeof hero.steer==="function") {
      try {
        const a=hero.steer(freeze({...b}),snapshot());
        if (!Number.isFinite(a)) throw Error("angle");
        const d=a-b.angle;
        b.angle+=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-0.155,0.155);
      } catch { reject(); return false; }
    }
    const speed=b.special?8:18;
    b.x+=Math.cos(b.angle)*speed;
    b.y+=Math.sin(b.angle)*speed;
    b.age++;
    if(Math.hypot(b.x-target.x,b.y-target.y)<=46) {
      const damage=Math.min(target.hp,b.special?13:8);
      target.hp-=damage;
      state.dealt+=damage;
      state.hits++;
      note((b.special?"飞刃":"普攻")+"命中 · "+damage);
      if(!target.hp) {
        if(lab) target.hp=level.life;
        else state.state="won";
      }
      return false;
    }
    return b.age<120 && b.x>0 && b.x<1000 && b.y>0 && b.y<600;
  }
  function strike() {
    const phase=state.tick%level.period;
    if(phase===level.period-54) warning={x:state.x,y:state.y,left:54};
    if(!warning) return;
    warning.left=level.period-phase;
    if(phase!==0) return;
    if(Math.hypot(state.x-warning.x,state.y-warning.y)>68) note("避开落雷");
    else if(state.guard>0) note("免伤生效 · 落雷被挡下");
    else {
      state.hp=Math.max(0,state.hp-level.hit);
      note(lab?"模拟落雷命中 · 不扣血":"落雷命中 · −16");
      if(!state.hp) state.state="lost";
    }
    warning=null;
  }
  function step(input={}) {
    if(state.state!=="play") return;
    state.tick++;
    for(const timer of ["cool","dash","guard","basic"]) if(state[timer]) state[timer]--;
    charge=Math.min(750,charge+1);
    state.energy=Math.floor(charge/7.5);
    move(input);
    if(input.j && !state.basic) {
      spawn(snapshot().aim,false);
      state.basic=21;
    }
    if(input.k) cast();
    shots=shots.filter(b=>state.state==="play" && fly(b));
    if(state.state==="play") strike();
    if(!lab && state.tick>=level.duration && state.state==="play") state.state="timeout";
  }
  return freeze({step,read});
};
