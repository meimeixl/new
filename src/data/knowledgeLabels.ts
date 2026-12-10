import { CURRICULUM_CATALOG } from './curriculum/catalog'

/** 图鉴标签：以课标目录为主，兼收银行里可能出现的别名 */
export const KNOWLEDGE_LABELS: Record<string, string> = {
  ...Object.fromEntries(CURRICULUM_CATALOG.map((n) => [n.knowledgeId, n.label])),
  // 兼容旧关卡 id（若存档已点亮）
  'cn.pinyin.g1': '一年级拼音认字',
  'cn.word.compose.g1': '一年级组词',
  'cn.char.basic': '基本会意字',
  'cn.pinyin.g2': '二年级拼音认字',
  'cn.word.compose': '组词',
  'cn.synonym': '近义词',
  'cn.antonym': '反义词',
  'cn.measure': '量词',
  'cn.sentence.order': '句子排序',
  'cn.idiom.simple': '简单成语',
  'cn.rhetoric': '修辞手法',
  'cn.conjunction': '关联词',
  'cn.poetry': '古诗大意',
  'cn.classical.basic': '常见文言词',
  'cn.idiom.g6': '成语理解',
  'cn.summary.g6': '六年级综合运用',
  'math.add.carry': '进位加法',
  'math.sub.borrow': '退位减法',
  'math.word.mul': '乘法应用题',
  'math.law': '运算律初步',
  'math.fraction': '分数意义',
  'math.decimal': '小数加减',
  'math.unit': '长度单位',
  'math.area.composite': '组合图形面积',
}
