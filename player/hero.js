// 学生区。修改后保存，刷新网页即可试玩。角度使用弧度，0 向右。
window.Hero = {
  name: "逐星",
  skill: "星弧飞刃",

  // 按 K 时调用。向目标两侧投出四枚弯曲飞刃。
  cast(s) {
    return { type: "fan", angles: [-0.86, -0.38, 0.38, 0.86].map(a => s.aim + a) };
  },

  // 每枚飞刃每帧调用。先散开，再追踪。可以在这里设计自己的弹道。
  steer(blade, s) {
    if (blade.age < 12) return blade.angle;
    return Math.atan2(s.target.y - blade.y, s.target.x - blade.x);
  }
};
