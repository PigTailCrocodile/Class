(() => {
  const results = [];
  const assert = (ok, why) => { if (!ok) throw Error(why); };
  function test(name, fn) {
    try { fn(); results.push({name, pass:true}); }
    catch (error) { results.push({name, pass:false, error:String(error)}); }
  }
  const sim = (cast, mode="lab", steer) => GateGame(mode, {cast, steer});
  const run = (g,n,keys={}) => { for(let i=0;i<n;i++) g.step(keys); return g.read(); };
  const fire = () => ({type:"fan", angles:[0,0,0,0], damage:Infinity, health:Infinity});
  test("首领和角色的生命只能由裁判变更", () => {
    const g = sim(s => { try { s.target.hp=0; } catch {} return fire(); });
    const s = run(g,1,{k:true});
    assert(s.hp===100 && s.target.hp===360 && s.energy===60, "快照或伪造数值生效");
    assert(Object.isFrozen(s) && Object.isFrozen(s.target), "快照可写");
  });
  test("超额弹数、无穷角、空值和伪造胜利均无效", () => {
    for (const bad of [{type:"fan",angles:Array(5).fill(0)},{type:"fan",angles:[Infinity]},
      {type:"fan",angles:[NaN]}, {type:"fan",angles:[]},null,{type:"win"}]) {
      const s=run(sim(()=>bad),1,{k:true});
      assert(s.shots.length===0 && s.energy===100 && s.rejected===1 && s.state==="play","非法动作进入结算");
    }
  });
  test("持按技能不会绕过冷却和能量",()=>{
    const g=sim(fire);
    assert(run(g,120,{k:true}).casts===1, "冷却未到");
    assert(run(g,1,{k:true}).casts===2, "冷却边界错误");
    assert(run(g,240,{k:true}).casts===3, "能量透支");
  });
  test("普攻限频，攻击只命中一次，试炼可通关",()=>{
    const g=sim(fire,"trial");
    assert(run(g,21,{j:true}).shots.length===1, "重复普攻");
    assert(run(g,5,{j:true}).target.hp===352, "单击伤害错误");
    assert(run(g,1400,{j:true,k:true}).state==="won","无法击败首领");
  });
  test("护盾不能无限续期，站桩会失败",()=>{
    const s=run(sim(()=>({type:"guard",ticks:Infinity}),"trial"),2400,{k:true});
    assert(s.state==="lost" && s.hp===0,"永久免伤");
  });
  test("回血按实际缺口和单次上限结算",()=>{
    const g=sim(()=>({type:"heal",amount:Infinity}),"trial");
    run(g,240);
    const before=g.read().hp;
    assert(before<100 && run(g,1,{k:true}).hp===Math.min(100,before+12),"回血越界");
  });
  test("位移有边界且冷却期不能重复闪避",()=>{
    const g=sim(fire);
    const s=run(g,1,{space:true,x:-Infinity,y:1});
    assert(Number.isFinite(s.x) && s.dash===90, "非法方向");
    const end=run(g,300,{space:true,x:-1,y:1});
    assert(end.x>=96 && end.y<=525 && end.dash===60, "位置或冷却越界");
  });
  test("弹道回调异常可恢复，弹体定期回收",()=>{
    const g=sim(()=>({type:"fan",angles:[Math.PI]}),"lab",()=>{throw Error("bad")});
    assert(run(g,1,{k:true}).rejected>0, "无失败提示");
    assert(run(g,130).shots.length===0,"弹体泄漏");
  });
  test("训练场可重复，不会写入战斗胜利",()=>{
    const a=run(sim(fire),1200,{j:true,k:true});
    const b=run(sim(fire),1200,{j:true,k:true});
    assert(a.state==="play" && a.hp===100 && a.hits>0 && JSON.stringify(a)===JSON.stringify(b),"起点不一致");
  });
  test("角色异常不会让游戏中断或扣费",()=>{
    const s = run(sim(()=>{throw Error("bad")}),1,{k:true});
    assert(s.rejected===1 && s.energy===100,"异常扣费");
  });
  window.checks=results;
})();
