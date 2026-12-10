# FreePEP 课本映射说明

面向《知识大陆通关记》关卡扩充。课本来源调研：[siknet/FreePEP](https://github.com/siknet/FreePEP)（人教社电子教材目录/下载器，MIT）。

## 版权原则

- **只用目录与公开课标向知识点做映射**，自编题面与干扰项。
- **不**整页抄录教材原文、课文段落、插图或 PDF 切片。
- 古诗仅用公版名句做「下一句 / 作者 / 大意」问答，不抄教参解析全文。
- 题面标注「年级 / 册次 / 课本 / 知识点」供家长核对，非官方教材复制。

## 可扩展题库结构

```
src/data/
  types.ts                      # BankItem / CurriculumNode / Level …
  curriculum/
    catalog.ts                  # 1–6 年级×册次×知识点目录
    pack.ts                     # 切块 → 短关（2–5 题）
    chinese/bank.ts + levels.ts # 生字·词语·古诗（本轮词表全进关）
    math/bank.ts + levels.ts    # 四则·单位·周长面积·组合图形
    english/bank.ts + levels.ts # 单词·短语·语法
  continents.ts                 # 组装三大陆 + curriculumStats()
  knowledgeLabels.ts
scripts/gen-banks.mjs           # 词表生成器（改完再跑）
```

索引键：`subject + grade + volume + knowledgeId`。

## FreePEP 目录中用到的册次

| 学科 | FreePEP 可见教材名 | 本游戏用法 |
|------|-------------------|------------|
| 语文 | 语文一年级〜六年级上/下册 | 汉字山按年级册次渐进；生字/词语/古诗分知识节点 |
| 数学 | 数学一年级〜六年级上/下册 | 算术谷：整数四则 → 分数小数 → 单位 → 周长面积/组合 |
| 英语 | 英语（PEP）（三年级起点）三〜六年级；另有一年级起点册 | 单词岛对齐 PEP；一二年级口语启蒙略扩 |

## 规模（相对上一刀）

| 维度 | 上一刀 | **本轮** |
|------|--------|----------|
| 结构化词表（bank） | 537（语347/数90/英100） | **761**（语503/数123/英135） |
| 已进关障碍题 | 318（语文抽样留 219） | **761**（词表全进关） |
| 主线关卡 | 106（43/30/33） | **254**（168/41/45） |
| 单关题量 | ~3 | 仍 **~3**（Boss ≤5） |
| 课标目录 stub | 2 | **0**（`cn.char.g6d`、`en.phrase.g6` 已转 first-batch） |

## 覆盖清单

### 语文（1–6 · 生字 / 词语 / 古诗）

| 年级 | 生字认读 | 词语·句·修辞 | 古诗问答 |
|------|----------|--------------|----------|
| 一 | cn.char.g1u / g1d | cn.word.g1u | cn.poem.g1 |
| 二 | cn.char.g2u / g2d | cn.word.g2u / g2d | cn.poem.g2 |
| 三 | cn.char.g3u | cn.sentence.g3 · cn.idiom.g3 | cn.poem.g3 |
| 四 | （修辞关联为主） | cn.rhetoric.g4 · cn.conj.g4 · cn.word.g4d | cn.poem.g4 |
| 五 | cn.char.g5d · cn.classical.g5 | cn.word.g5d | cn.poem.g5 |
| 六 | **cn.char.g6d（≥6，本轮 48）** · 综合 | cn.summary.g6u / g6d | cn.poem.g6 |

本轮：原 reserved 219 条生字已全部进关；并按公开课标向常用字加厚到语词表 503。

### 数学

| 块 | knowledgeId | 本轮 |
|----|--------------|------|
| 整数加减乘除 | within20/100、表内乘除、万以内、多位数乘、ops.int | ✅ 加厚 |
| 分数四则 | math.fraction.ops | ✅ 异分母加减 + 乘除 + 步骤题 |
| 小数四则 | math.decimal.ops | ✅ 加厚 + 步骤（小数位数） |
| 单位换算 | length / mass / time | ✅ 加厚 |
| 周长 | peri.rect；圆近似 | ✅ 加厚 |
| 面积 | area.rect / tri / circle | ✅ |
| 组合/不规则面积 | **math.area.composite** | ✅ 新增 6 题 |
| 百分数·比·综合 | percent / ratio / mix | ✅ |

### 英语

| 年级 | 覆盖 |
|------|------|
| 一〜二（启蒙） | greeting · color · number · animal（加厚） |
| 三 | school · be · body · phrase.g3（加厚） |
| 四 | family · food · time · place（加厚） |
| 五 | weather · 进行时 · 比较级 · phrase.g5（加厚） |
| 六 | travel · past · basic · **phrase.g6（9 题）** |

## 玩法接入

1. 原通关壳不变：开门 / 修桥 / 打怪 + `drag`；3 心；星级宝石；BGM/TTS 不回归。
2. 复习怪、Boss 徽章逻辑不变。
3. 试玩：`npm run dev` → `http://127.0.0.1:5180/` → 三大陆。

## 剩余缺口（再下一刀）

1. **语文全量课标字**：公开小学常用字约 2500–3000，本轮结构化约 500 级条目；继续按册次批量入库即可。
2. **数学**：竖式多步展示仍受 choice/drag 引擎限制；可加更多异分母连算与单位复合换算。
3. **英语**：按 PEP 单元主题继续加密；一年级起点册与启蒙包对齐说明可再细化。
4. **UX**：年级入口/跳关（路径已按年级排序，线性 250+ 关偏长，交互后置）。

## 刻意没做

- 不下载/内嵌 FreePEP PDF 或插图。
- 不接 AI 出题、不接 Game-Anything harness。
