---
name: class-character
description: 在 Class 游戏中把学生的原创角色机制转成 player/hero.js 的技能与弹道，用于改变出招条件、轨迹或技能联动。
---

读项目根 AGENTS.md、docs/RULES.md 和现有 player/hero.js。先用一句话说明触发条件、玩家能看到的结果和一个不会触发的情形。只追问会改变玩法的歧义。

只改 player/hero.js。尽量用快照内的时间、位置、已施放次数和受击预警表达机制。用 s.casts 区分连段，blade.age 控制弹道阶段。避免全局计时器、Math.random 和跨局状态。明确角度单位与首帧。不能扩大裁判的动作集或自行写入结算。超出接口时说明需要哪项教师扩展。

在固定起点测试一轮主动释放、一轮反例和原普攻，分别说明结果和没能执行的项目。
