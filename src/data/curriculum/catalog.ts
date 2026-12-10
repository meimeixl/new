import type { CurriculumNode, SubjectId } from '../types'

/** 小学 1–6 年级课标向知识点目录（结构可容纳全量；coverage 标首批/缺口） */
export const CURRICULUM_CATALOG: CurriculumNode[] = [
  // —— 语文 ——
  node('cn', 1, '上册', 'cn.char.g1u', '一年级上 · 生字认读', '公开识字表 · 自编拼音选字'),
  node('cn', 1, '上册', 'cn.word.g1u', '一年级上 · 词语', '简单组词 · 反义初步'),
  node('cn', 1, '下册', 'cn.char.g1d', '一年级下 · 生字认读', '公开识字表 · 自编拼音选字'),
  node('cn', 1, '下册', 'cn.poem.g1', '一年级 · 古诗', '经典短诗大意（自编问答）'),
  node('cn', 2, '上册', 'cn.char.g2u', '二年级上 · 生字', '公开识字表 · 自编拼音选字'),
  node('cn', 2, '上册', 'cn.word.g2u', '二年级上 · 词语', '组词 · 近义词'),
  node('cn', 2, '下册', 'cn.char.g2d', '二年级下 · 生字', '公开识字表 · 自编拼音选字'),
  node('cn', 2, '下册', 'cn.word.g2d', '二年级下 · 词语', '反义词 · 量词'),
  node('cn', 2, '下册', 'cn.poem.g2', '二年级 · 古诗', '唐诗短章大意'),
  node('cn', 3, '上册', 'cn.char.g3u', '三年级上 · 生字', '公开识字表 · 自编拼音选字'),
  node('cn', 3, '上册', 'cn.sentence.g3', '三年级 · 句子', '句子排序'),
  node('cn', 3, '下册', 'cn.char.g3d', '三年级下 · 生字', '公开识字表 · 自编拼音选字'),
  node('cn', 3, '下册', 'cn.idiom.g3', '三年级下 · 成语', '常见成语理解'),
  node('cn', 3, '下册', 'cn.poem.g3', '三年级 · 古诗', '诗词名句对应'),
  node('cn', 4, '上册', 'cn.char.g4u', '四年级上 · 生字', '公开识字表 · 自编拼音选字'),
  node('cn', 4, '上册', 'cn.rhetoric.g4', '四年级上 · 修辞', '比喻 · 拟人'),
  node('cn', 4, '上册', 'cn.conj.g4', '四年级 · 关联词', '因为所以 · 不但而且'),
  node('cn', 4, '下册', 'cn.char.g4d', '四年级下 · 生字', '公开识字表 · 自编拼音选字'),
  node('cn', 4, '下册', 'cn.word.g4d', '四年级下 · 词语', '成语 · 词语搭配'),
  node('cn', 4, '下册', 'cn.poem.g4', '四年级 · 古诗', '诗意理解'),
  node('cn', 5, '上册', 'cn.char.g5u', '五年级上 · 生字', '公开识字表 · 自编拼音选字'),
  node('cn', 5, '上册', 'cn.classical.g5', '五年级上 · 文言', '常见文言词'),
  node('cn', 5, '上册', 'cn.poem.g5', '五年级 · 古诗', '名篇作者/诗意'),
  node('cn', 5, '下册', 'cn.char.g5d', '五年级下 · 生字', '公开识字表 · 自编拼音选字'),
  node('cn', 5, '下册', 'cn.word.g5d', '五年级下 · 词语', '成语运用'),
  node('cn', 6, '上册', 'cn.char.g6u', '六年级上 · 生字', '公开识字/常用字 · 自编拼音选字'),
  node('cn', 6, '上册', 'cn.summary.g6u', '六年级上 · 综合', '修辞 · 关联 · 成语'),
  node('cn', 6, '上册', 'cn.poem.g6', '六年级 · 古诗', '诗句填空/大意'),
  node('cn', 6, '下册', 'cn.char.g6d', '六年级下 · 生字词语', '常用字总复习'),
  node('cn', 6, '下册', 'cn.summary.g6d', '六年级下 · 综合', '全学段综合运用'),

  // —— 数学 ——
  node('ma', 1, '上册', 'math.add.within20', '一上 · 20 以内加', '整数加法'),
  node('ma', 1, '上册', 'math.sub.within20', '一上 · 20 以内减', '整数减法'),
  node('ma', 1, '下册', 'math.compare', '一下 · 比较', '大小比较'),
  node('ma', 1, '下册', 'math.shape.g1', '一下 · 图形', '平面图形认识'),
  node('ma', 2, '上册', 'math.add.within100', '二上 · 百以内加', '进位加法'),
  node('ma', 2, '上册', 'math.sub.within100', '二上 · 百以内减', '退位减法'),
  node('ma', 2, '下册', 'math.mul.table', '二下 · 表内乘', '乘法口诀'),
  node('ma', 2, '下册', 'math.div.table', '二下 · 表内除', '除法初步'),
  node('ma', 3, '上册', 'math.within10000', '三上 · 万以内', '万以内加减'),
  node('ma', 3, '上册', 'math.mul.multi', '三上 · 多位数乘', '两位数乘一位数'),
  node('ma', 3, '下册', 'math.unit.length', '三下 · 长度单位', '毫米厘米米千米换算'),
  node('ma', 3, '下册', 'math.peri.rect', '三下 · 周长', '长方形正方形周长'),
  node('ma', 4, '上册', 'math.large.number', '四上 · 大数', '大数读写'),
  node('ma', 4, '上册', 'math.area.rect', '四上 · 面积', '长方形正方形面积'),
  node('ma', 4, '下册', 'math.unit.mass', '四下 · 质量单位', '克千克吨'),
  node('ma', 4, '下册', 'math.ops.int', '四下 · 整数四则', '整数加减乘除综合'),
  node('ma', 5, '上册', 'math.fraction.ops', '五上 · 分数运算', '分数加减乘除'),
  node('ma', 5, '上册', 'math.decimal.ops', '五上 · 小数运算', '小数加减乘除'),
  node('ma', 5, '下册', 'math.area.tri', '五下 · 三角形面积', '三角形面积'),
  node('ma', 5, '下册', 'math.area.composite', '五下 · 组合图形面积', '挖补/拼接不规则面积'),
  node('ma', 5, '下册', 'math.unit.time', '五下 · 时间单位', '时分秒换算'),
  node('ma', 6, '上册', 'math.percent', '六上 · 百分数', '百分数意义与换算'),
  node('ma', 6, '上册', 'math.area.circle', '六上 · 圆', '圆周长与面积'),
  node('ma', 6, '下册', 'math.ratio', '六下 · 比', '比的化简'),
  node('ma', 6, '下册', 'math.mix', '六下 · 综合', '分数小数百分数综合'),

  // —— 英语（PEP 三年级起点 + 低年级启蒙）——
  node('en', 1, '全一册', 'en.word.greeting', '一 · 问候', '问候道别（启蒙）'),
  node('en', 1, '全一册', 'en.word.color', '一 · 颜色', '颜色单词（启蒙）'),
  node('en', 2, '全一册', 'en.word.number', '二 · 数字', '数字 1–20（启蒙）'),
  node('en', 2, '全一册', 'en.word.animal', '二 · 动物', '常见动物（启蒙）'),
  node('en', 3, '上册', 'en.word.school', '三上 · 学校', '学校用品'),
  node('en', 3, '上册', 'en.grammar.be', '三上 · be 动词', 'am/is/are'),
  node('en', 3, '下册', 'en.word.body', '三下 · 身体', '身体部位词'),
  node('en', 3, '下册', 'en.phrase.g3', '三下 · 短语', '常用短句'),
  node('en', 4, '上册', 'en.word.family', '四上 · 家庭', '家庭成员'),
  node('en', 4, '上册', 'en.word.food', '四上 · 食物', '食物饮料'),
  node('en', 4, '下册', 'en.word.time', '四下 · 时间', '整点半点'),
  node('en', 4, '下册', 'en.word.place', '四下 · 地点', '场所单词'),
  node('en', 5, '上册', 'en.grammar.ing', '五上 · 进行时', '现在进行时'),
  node('en', 5, '上册', 'en.word.weather', '五上 · 天气', '天气单词'),
  node('en', 5, '下册', 'en.grammar.compare', '五下 · 比较级', '形容词比较级'),
  node('en', 5, '下册', 'en.phrase.g5', '五下 · 短语', '日常短语'),
  node('en', 6, '上册', 'en.grammar.past', '六上 · 过去时', '一般过去时'),
  node('en', 6, '上册', 'en.word.travel', '六上 · 出行', '交通与出行词'),
  node('en', 6, '下册', 'en.word.basic', '六下 · 综合词汇', '日常基础词复习'),
  node('en', 6, '下册', 'en.phrase.g6', '六下 · 综合短语', '跨单元短语'),
]

function node(
  subjectKey: 'cn' | 'ma' | 'en',
  grade: number,
  volume: CurriculumNode['volume'],
  knowledgeId: string,
  label: string,
  topic: string,
  coverage: CurriculumNode['coverage'] = 'first-batch',
): CurriculumNode {
  const subject: SubjectId = subjectKey === 'cn' ? 'chinese' : subjectKey === 'ma' ? 'math' : 'english'
  const book =
    subject === 'chinese'
      ? '人教版语文'
      : subject === 'math'
        ? '人教版数学'
        : grade <= 2
          ? '口语启蒙（非 FreePEP 册）'
          : '人教版英语 PEP（三年级起点）'
  return {
    id: `${subjectKey}.g${grade}.${volume}.${knowledgeId}`,
    subject,
    grade,
    volume,
    knowledgeId,
    label,
    book,
    topic,
    coverage,
  }
}

export function catalogBySubject(subject: SubjectId) {
  return CURRICULUM_CATALOG.filter((n) => n.subject === subject)
}

export function firstBatchKnowledgeIds(subject?: SubjectId): string[] {
  return CURRICULUM_CATALOG.filter(
    (n) => n.coverage === 'first-batch' && (!subject || n.subject === subject),
  ).map((n) => n.knowledgeId)
}
