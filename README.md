# Class · 星落试炼

这是一份给零基础大一学生的游戏开发练习。每人拿到一份能玩的游戏，想一个自己的动作，请 AI 协助实现，再用实际操作检查结果。**现在打开游戏看到的是逐星，按 K 会放四枚飞刃。** 从空白 K 开始创作的学生版还在规划中。

## 从这里开始

| 你想做什么 | 先看什么 | 需要带走的结论 |
|---|---|---|
| 试玩或改角色 | 本页下方的试玩步骤、[实际规则](docs/RULES.md)、[角色代码](player/hero.js) | 当前只改 `player/`，伤害、消耗和胜负由游戏决定 |
| 第一次和搭档合作 | [两页交接说明](output/pdf/Class-给开发搭档的交接说明.pdf) → [双人协作指南](docs/collaboration/README.md) | 先核对同一版本，再商量首批内容、分工和谁合并 |
| 确定要做什么 | [游戏路线图](docs/ROADMAP.md) → [下一阶段需求草案](.scratch/class/next-requirements.md) → [进度表](.scratch/class/progress.md) | 学生起点和两种月隐的方向已定，首批范围与参数待确认 |
| 查实现或准备合并 | [架构与接口](docs/design/architecture.md)、[工作流](docs/agents/workflow.md)、[词表](GLOSSARY.md) | 区分现有代码、拟议接口和验收证据 |
| 备课 | [课程规格](docs/lecture-spec.md)、[教学思路](docs/project-brief.md)、[演示故事](docs/alignment/demo.md)、[第五版待审稿](docs/Class-这一剑什么时候收-60分钟双师逐字稿-第五版.docx) | 课内交原创任务单，课后实施与复测。课堂推演不能当作游戏实测 |
| 换助手或追溯决定 | [工作约定](AGENTS.md)、[当前断点](docs/alignment/current.md)、[历史资料](docs/archive/README.md) | 只在独立的 Class 目录工作，旧规格仅供追溯 |

遇到说法不同时，先确认说的是哪一版、哪种角色。**现在能做什么**查规则和对应代码，**将来要做什么**查路线图和已确认的任务，**课堂演什么**查课程规格。需求草案、演示和分工建议都不代表已经开工。

## 用现有版本玩一局

1. 保留完整目录，在有键盘的电脑上双击 [index.html](index.html)。游戏无需安装、联网、构建或填写 API Key。外部 AI 助手由学生自选，运行游戏不依赖它。
2. 切到训练场，站定轻点一次 J，等命中后应看到 1 次、8 点。按 R 重置，轻点一次 K，等四枚飞刃到达后应看到 4 次、52 点。自测记录只保留在本页，刷新前先复制。
3. 回到月隐关，用 WASD 或方向键走出红圈。逐星可以按空格闪避。按 P 暂停，离开窗口自动暂停，切换场地会重置。训练场的落雷不扣血，要验证实际受伤请在月隐关对照。

## 第一次改角色

先备份完整副本，用外部助手打开 Class 根目录。下面是针对现有逐星的练习，可以换成自己的想法。

> 请读 AGENTS.md、README.md、docs/RULES.md 和 player/hero.js。只改 player/hero.js。我希望第一轮飞刃先向上弯，第二轮先向下弯，最后都能命中。请先复述，并说明怎样发现两轮其实朝同一边弯。保留 J 和逐星的闪避。

保存后刷新。两次按键之间等技能恢复，重置后重复相同操作，再单独试 J。两轮都能命中也要检查方向。[规则自检](tests/index.html)使用独立样例，学生作品要回游戏里验证。外观改 [hero.svg](player/hero.svg)。

配套资料有[角色创作](.agents/skills/class-character/SKILL.md)、[外观绘制](.agents/skills/class-svg/SKILL.md)、[试玩验证](.agents/skills/class-playtest/SKILL.md)和可选的[单目录工作区](Class.code-workspace)。助手未自动发现手册时，可让它直接读取。

分发副本时保留相对路径和隐藏的 `.agents/`。若页面空白，检查解压是否完整、角色代码是否有语法错误，再用未改动副本复现。只运行经过审阅的本地脚本。
