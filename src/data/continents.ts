import type { Continent, Level, Obstacle, Outfit, SubjectId } from './types'

export const OUTFITS: Outfit[] = [
  { id: 'basic', name: '勇敢学员', price: 0, emoji: '🧒', desc: '出发时的样子' },
  { id: 'hat', name: '探险帽', price: 30, emoji: '🧢', desc: '爬山开路更精神' },
  { id: 'cape', name: '通关披风', price: 50, emoji: '🦸', desc: '连击时特别帅' },
  { id: 'crown', name: '知识王冠', price: 80, emoji: '👑', desc: '三星收集者专属' },
]

/**
 * 关卡题库：知识点对齐 FreePEP 目录中的人教版二年级（英语略扩三年级起点）。
 * 题面全部自编，不抄录教材原文/插图。
 */
export const CONTINENTS: Continent[] = [
  {
    id: 'chinese',
    name: '汉字山',
    tagline: '开石门，认汉字',
    accent: '#e07a3d',
    badge: { id: 'badge-chinese', name: '汉字山徽章', emoji: '🏔️' },
    levels: [
      {
        id: 'cn-1',
        subject: 'chinese',
        title: '山脚识字门',
        goal: '打开 3 扇石门，登上山路',
        kind: 'normal',
        knowledgeIds: ['cn.pinyin.g2'],
        baseGems: 12,
        source: {
          grade: '二年级',
          volume: '上册',
          book: '人教版语文',
          topic: '拼音认字 · 常见自然景物',
        },
        obstacles: [
          {
            id: 'cn1a',
            kind: 'door',
            prompt: '选对汉字，打开石门：qiū',
            choices: ['秋', '春', '夏', '冬'],
            answer: '秋',
            hint: '秋天的「秋」',
            knowledgeId: 'cn.pinyin.g2',
          },
          {
            id: 'cn1b',
            kind: 'door',
            prompt: '选对汉字：shù',
            choices: ['树', '书', '数', '属'],
            answer: '树',
            hint: '大树的「树」',
            knowledgeId: 'cn.pinyin.g2',
          },
          {
            id: 'cn1c',
            kind: 'door',
            prompt: '选对汉字：niǎo',
            choices: ['鸟', '岛', '乌', '鸣'],
            answer: '鸟',
            hint: '会飞的「鸟」',
            knowledgeId: 'cn.pinyin.g2',
          },
        ],
      },
      {
        id: 'cn-2',
        subject: 'chinese',
        title: '组词木桥',
        goal: '拖字组词，修好木桥',
        kind: 'treasure',
        knowledgeIds: ['cn.word.compose', 'cn.synonym'],
        baseGems: 20,
        source: {
          grade: '二年级',
          volume: '上册',
          book: '人教版语文',
          topic: '组词 · 近义词',
        },
        obstacles: [
          {
            id: 'cn2a',
            kind: 'bridge',
            format: 'drag',
            prompt: '拖字组成词语：春天',
            choices: ['春', '天', '秋', '风'],
            answer: '春|天',
            hint: '季节 + 天空的天',
            knowledgeId: 'cn.word.compose',
          },
          {
            id: 'cn2b',
            kind: 'bridge',
            format: 'drag',
            prompt: '拖字组成词语：阳光',
            choices: ['阳', '光', '月', '亮'],
            answer: '阳|光',
            hint: '太阳发出的光',
            knowledgeId: 'cn.word.compose',
          },
          {
            id: 'cn2c',
            kind: 'bridge',
            prompt: '「高兴」的近义词是？',
            choices: ['快乐', '伤心', '生气', '害怕'],
            answer: '快乐',
            hint: '心情很好的时候',
            knowledgeId: 'cn.synonym',
          },
        ],
      },
      {
        id: 'cn-3',
        subject: 'chinese',
        title: '山顶字灵',
        goal: '打败字灵，点亮汉字山徽章',
        kind: 'boss',
        badgeId: 'badge-chinese',
        knowledgeIds: ['cn.antonym', 'cn.measure', 'cn.sentence.order'],
        baseGems: 30,
        source: {
          grade: '二年级',
          volume: '下册',
          book: '人教版语文',
          topic: '反义词 · 量词 · 句子排序',
        },
        obstacles: [
          {
            id: 'cn3a',
            kind: 'monster',
            prompt: '字灵来袭！「高」的反义词？',
            choices: ['矮', '长', '大', '远'],
            answer: '矮',
            hint: '和「高」相反',
            knowledgeId: 'cn.antonym',
          },
          {
            id: 'cn3b',
            kind: 'monster',
            prompt: '一____铅笔（选量词）',
            choices: ['支', '条', '张', '头'],
            answer: '支',
            hint: '细长的文具常用「支」',
            knowledgeId: 'cn.measure',
          },
          {
            id: 'cn3c',
            kind: 'monster',
            format: 'drag',
            prompt: '拖词排成通顺的话',
            choices: ['我', '爱', '读书'],
            answer: '我|爱|读书',
            hint: '谁 + 做什么',
            knowledgeId: 'cn.sentence.order',
          },
          {
            id: 'cn3d',
            kind: 'monster',
            prompt: '「冷」的反义词？',
            choices: ['热', '凉', '冰', '湿'],
            answer: '热',
            hint: '夏天的感觉',
            knowledgeId: 'cn.antonym',
          },
          {
            id: 'cn3e',
            kind: 'monster',
            prompt: '关底：一____纸',
            choices: ['张', '支', '条', '本'],
            answer: '张',
            hint: '薄片用「张」',
            knowledgeId: 'cn.measure',
          },
        ],
      },
    ],
  },
  {
    id: 'math',
    name: '算术谷',
    tagline: '修石桥，算得通',
    accent: '#2f8f6b',
    badge: { id: 'badge-math', name: '算术谷徽章', emoji: '🧮' },
    levels: [
      {
        id: 'ma-1',
        subject: 'math',
        title: '河谷加减桥',
        goal: '算出正确石板，修好 3 座桥',
        kind: 'normal',
        knowledgeIds: ['math.add.within100', 'math.sub.within100'],
        baseGems: 12,
        source: {
          grade: '二年级',
          volume: '上册',
          book: '人教版数学',
          topic: '100 以内加减法',
        },
        obstacles: [
          {
            id: 'ma1a',
            kind: 'bridge',
            prompt: '桥缺一块：36 + 27 = ?',
            choices: ['63', '53', '73', '62'],
            answer: '63',
            hint: '个位进 1',
            knowledgeId: 'math.add.carry',
          },
          {
            id: 'ma1b',
            kind: 'bridge',
            prompt: '桥缺一块：52 - 18 = ?',
            choices: ['34', '44', '36', '24'],
            answer: '34',
            hint: '个位不够减，向十位借 1',
            knowledgeId: 'math.sub.borrow',
          },
          {
            id: 'ma1c',
            kind: 'bridge',
            prompt: '桥缺一块：40 + 35 = ?',
            choices: ['75', '70', '65', '85'],
            answer: '75',
            hint: '4 个十加 3 个十再加 5',
            knowledgeId: 'math.add.within100',
          },
        ],
      },
      {
        id: 'ma-2',
        subject: 'math',
        title: '表内乘法宝箱',
        goal: '算对口诀，打开宝箱桥',
        kind: 'treasure',
        knowledgeIds: ['math.mul.table', 'math.word.mul'],
        baseGems: 20,
        source: {
          grade: '二年级',
          volume: '上册',
          book: '人教版数学',
          topic: '表内乘法（2〜6）与简单应用',
        },
        obstacles: [
          {
            id: 'ma2a',
            kind: 'bridge',
            prompt: '宝箱锁：4 × 6 = ?',
            choices: ['24', '20', '28', '16'],
            answer: '24',
            hint: '四六二十四',
            knowledgeId: 'math.mul.table',
          },
          {
            id: 'ma2b',
            kind: 'bridge',
            format: 'drag',
            prompt: '拖数字拼出正确得数：3 × 5 = ?',
            choices: ['1', '5', '2', '0'],
            answer: '1|5',
            hint: '三五十五',
            knowledgeId: 'math.mul.table',
          },
          {
            id: 'ma2c',
            kind: 'bridge',
            prompt: '应用：一排 5 个座位，3 排有几个？',
            choices: ['15', '8', '10', '20'],
            answer: '15',
            hint: '5 × 3',
            knowledgeId: 'math.word.mul',
          },
        ],
      },
      {
        id: 'ma-3',
        subject: 'math',
        title: '山谷算王',
        goal: '击败算王，点亮算术谷徽章',
        kind: 'boss',
        badgeId: 'badge-math',
        knowledgeIds: ['math.div.table', 'math.unit', 'math.mix'],
        baseGems: 30,
        source: {
          grade: '二年级',
          volume: '下册',
          book: '人教版数学',
          topic: '表内除法 · 长度单位 · 综合',
        },
        obstacles: [
          {
            id: 'ma3a',
            kind: 'monster',
            prompt: '算王出题：18 ÷ 3 = ?',
            choices: ['6', '5', '7', '9'],
            answer: '6',
            hint: '三三得九，三六十八',
            knowledgeId: 'math.div.table',
          },
          {
            id: 'ma3b',
            kind: 'monster',
            prompt: '1 米 = ? 厘米',
            choices: ['100', '10', '1000', '50'],
            answer: '100',
            hint: '一米有一百厘米',
            knowledgeId: 'math.unit',
          },
          {
            id: 'ma3c',
            kind: 'monster',
            prompt: '7 × 8 = ?',
            choices: ['56', '54', '64', '48'],
            answer: '56',
            hint: '七八五十六',
            knowledgeId: 'math.mul.table',
          },
          {
            id: 'ma3d',
            kind: 'monster',
            prompt: '小明有 24 颗糖，平均分给 4 人，每人几颗？',
            choices: ['6', '8', '4', '12'],
            answer: '6',
            hint: '24 ÷ 4',
            knowledgeId: 'math.div.table',
          },
          {
            id: 'ma3e',
            kind: 'monster',
            format: 'drag',
            prompt: '拖数字拼答案：90 - 37 = ?',
            choices: ['5', '3', '4', '6'],
            answer: '5|3',
            hint: '退位减法',
            knowledgeId: 'math.sub.borrow',
          },
        ],
      },
    ],
  },
  {
    id: 'english',
    name: '单词岛',
    tagline: '寻宝藏，认单词',
    accent: '#3a6fbf',
    badge: { id: 'badge-english', name: '单词岛徽章', emoji: '🏝️' },
    levels: [
      {
        id: 'en-1',
        subject: 'english',
        title: '沙滩宝箱',
        goal: '选对单词，打开 3 个宝箱',
        kind: 'normal',
        knowledgeIds: ['en.word.school', 'en.word.color'],
        baseGems: 12,
        source: {
          grade: '三年级',
          volume: '上册',
          book: '人教版英语 PEP（三年级起点）',
          topic: '学校用品 · 颜色（二年级略扩）',
        },
        obstacles: [
          {
            id: 'en1a',
            kind: 'door',
            prompt: '「书包」用英语怎么说？',
            choices: ['bag', 'book', 'pen', 'desk'],
            answer: 'bag',
            hint: '背在身上装书的',
            knowledgeId: 'en.word.school',
          },
          {
            id: 'en1b',
            kind: 'door',
            prompt: '「红色」是？',
            choices: ['red', 'blue', 'green', 'yellow'],
            answer: 'red',
            hint: '像苹果的颜色',
            knowledgeId: 'en.word.color',
          },
          {
            id: 'en1c',
            kind: 'door',
            prompt: '「铅笔」是？',
            choices: ['pencil', 'pen', 'ruler', 'eraser'],
            answer: 'pencil',
            hint: '需要削尖的那支',
            knowledgeId: 'en.word.school',
          },
        ],
      },
      {
        id: 'en-2',
        subject: 'english',
        title: '拼句海湾',
        goal: '拖词拼句，修好海湾桥',
        kind: 'treasure',
        knowledgeIds: ['en.grammar.be', 'en.word.animal'],
        baseGems: 20,
        source: {
          grade: '三年级',
          volume: '上册',
          book: '人教版英语 PEP（三年级起点）',
          topic: 'be 动词短句 · 动物词（略扩）',
        },
        obstacles: [
          {
            id: 'en2a',
            kind: 'bridge',
            format: 'drag',
            prompt: '拖词拼出：我是学生',
            choices: ['I', 'am', 'a', 'student', 'is'],
            answer: 'I|am|a|student',
            hint: 'I 后面用 am',
            knowledgeId: 'en.grammar.be',
          },
          {
            id: 'en2b',
            kind: 'bridge',
            prompt: '🐶 这个是？',
            choices: ['dog', 'dig', 'door', 'duck'],
            answer: 'dog',
            hint: '汪汪叫',
            knowledgeId: 'en.word.animal',
          },
          {
            id: 'en2c',
            kind: 'bridge',
            format: 'drag',
            prompt: '拖词拼出：它是一只猫',
            choices: ['It', 'is', 'a', 'cat', 'am'],
            answer: 'It|is|a|cat',
            hint: 'It 后面用 is',
            knowledgeId: 'en.grammar.be',
          },
        ],
      },
      {
        id: 'en-3',
        subject: 'english',
        title: '单词海怪',
        goal: '击败海怪，点亮单词岛徽章',
        kind: 'boss',
        badgeId: 'badge-english',
        knowledgeIds: ['en.grammar.be', 'en.word.number', 'en.word.basic'],
        baseGems: 30,
        source: {
          grade: '三年级',
          volume: '上册',
          book: '人教版英语 PEP（三年级起点）',
          topic: 'be 动词 · 数字 · 日常词（略扩）',
        },
        obstacles: [
          {
            id: 'en3a',
            kind: 'monster',
            prompt: '海怪考你：数字 3 是？',
            choices: ['three', 'tree', 'there', 'free'],
            answer: 'three',
            hint: '一二三的三',
            knowledgeId: 'en.word.number',
          },
          {
            id: 'en3b',
            kind: 'monster',
            prompt: 'She ____ my sister.',
            choices: ['is', 'am', 'are', 'be'],
            answer: 'is',
            hint: 'She/He/It 用 is',
            knowledgeId: 'en.grammar.be',
          },
          {
            id: 'en3c',
            kind: 'monster',
            format: 'drag',
            prompt: '拖词拼出：他们是朋友',
            choices: ['They', 'are', 'friends', 'is', 'am'],
            answer: 'They|are|friends',
            hint: 'They 后面用 are',
            knowledgeId: 'en.grammar.be',
          },
          {
            id: 'en3d',
            kind: 'monster',
            prompt: '「水」用英语？',
            choices: ['water', 'waiter', 'winter', 'watch'],
            answer: 'water',
            hint: '喝的水',
            knowledgeId: 'en.word.basic',
          },
          {
            id: 'en3e',
            kind: 'monster',
            prompt: '关底：学校是？',
            choices: ['school', 'shop', 'ship', 'shoe'],
            answer: 'school',
            hint: '上学的地方',
            knowledgeId: 'en.word.basic',
          },
        ],
      },
    ],
  },
]

export const KNOWLEDGE_LABELS: Record<string, string> = {
  'cn.pinyin.g2': '二年级拼音认字',
  'cn.word.compose': '组词',
  'cn.synonym': '近义词',
  'cn.antonym': '反义词',
  'cn.measure': '量词',
  'cn.sentence.order': '句子排序',
  'math.add.within100': '100 以内加法',
  'math.sub.within100': '100 以内减法',
  'math.add.carry': '进位加法',
  'math.sub.borrow': '退位减法',
  'math.mul.table': '表内乘法',
  'math.div.table': '表内除法',
  'math.word.mul': '乘法应用题',
  'math.unit': '长度单位',
  'math.mix': '综合运算',
  'en.word.school': '学校用品词',
  'en.word.color': '颜色单词',
  'en.word.animal': '动物单词',
  'en.word.number': '数字单词',
  'en.word.basic': '日常基础词',
  'en.grammar.be': 'be 动词',
}

export const REVIEW_LEVEL_ID = 'review-monster'

export function getContinent(id: string) {
  return CONTINENTS.find((c) => c.id === id)
}

export function getLevel(levelId: string) {
  for (const c of CONTINENTS) {
    const level = c.levels.find((l) => l.id === levelId)
    if (level) return { continent: c, level }
  }
  return undefined
}

export function getBadgeMeta(badgeId: string) {
  return CONTINENTS.find((c) => c.badge.id === badgeId)?.badge
}

export function allObstacles(): Obstacle[] {
  const list: Obstacle[] = []
  for (const c of CONTINENTS) {
    for (const level of c.levels) {
      list.push(...level.obstacles)
    }
  }
  return list
}

export function findObstacle(id: string): Obstacle | undefined {
  return allObstacles().find((o) => o.id === id)
}

/** 用 missBag 生成复习怪短关（2〜3 题），不挡主线 */
export function buildReviewLevel(missBag: string[]): Level | null {
  const unique = [...new Set(missBag)].reverse()
  const picked: Obstacle[] = []
  for (const id of unique) {
    const ob = findObstacle(id)
    if (ob) picked.push({ ...ob, kind: 'monster' })
    if (picked.length >= 3) break
  }
  if (picked.length < 2) return null

  const subject: SubjectId = CONTINENTS.find((c) =>
    c.levels.some((l) => l.obstacles.some((o) => o.id === picked[0].id)),
  )?.id ?? 'chinese'

  return {
    id: REVIEW_LEVEL_ID,
    subject,
    title: '复习怪出击',
    goal: '打回错过的题，赢更高宝石！',
    kind: 'review',
    knowledgeIds: [...new Set(picked.map((p) => p.knowledgeId))],
    obstacles: picked,
    baseGems: 40,
    source: {
      grade: '复习',
      volume: '错题袋',
      book: '主线错题重打',
      topic: '间隔巩固 · 不挡主线',
    },
  }
}

export function formatSourceLine(level: Level): string {
  if (!level.source) return ''
  const { grade, volume, book, topic } = level.source
  return `${grade}${volume} · ${book} · ${topic}`
}
