/**
 * One-shot generator for first-batch curriculum banks.
 * Run: node scripts/gen-banks.mjs
 * Outputs TS modules under src/data/curriculum/{chinese,math,english}/
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = (...p) => path.join(root, 'src/data/curriculum', ...p)

function shufflePick(arr, n, exclude) {
  const pool = arr.filter((x) => x !== exclude)
  const a = [...pool]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, n)
}

function choiceLine(choices) {
  return `[${choices.map((c) => JSON.stringify(c)).join(', ')}]`
}

// Deterministic pseudo-shuffle for stable builds
function detShuffle(arr, seed) {
  const a = [...arr]
  let s = seed
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ========== CHINESE ==========
// Self-authored primary-school-oriented lists (not textbook page copies)
const CN_CHARS = {
  1: {
    上册: [
      ['妈', 'mā', '妈妈的妈'],
      ['马', 'mǎ', '动物马'],
      ['天', 'tiān', '蓝天'],
      ['花', 'huā', '花朵'],
      ['水', 'shuǐ', '喝水'],
      ['火', 'huǒ', '火苗'],
      ['山', 'shān', '大山'],
      ['石', 'shí', '石头'],
      ['田', 'tián', '农田'],
      ['禾', 'hé', '禾苗'],
      ['人', 'rén', '人们'],
      ['口', 'kǒu', '嘴巴'],
      ['手', 'shǒu', '双手'],
      ['足', 'zú', '足够/脚'],
      ['日', 'rì', '太阳'],
      ['月', 'yuè', '月亮'],
      ['木', 'mù', '木头'],
      ['林', 'lín', '树林'],
      ['森', 'sēn', '森林'],
      ['大', 'dà', '很大'],
      ['小', 'xiǎo', '很小'],
      ['上', 'shàng', '上面'],
      ['下', 'xià', '下面'],
      ['中', 'zhōng', '中间'],
    ],
    下册: [
      ['春', 'chūn', '春天'],
      ['夏', 'xià', '夏天'],
      ['秋', 'qiū', '秋天'],
      ['冬', 'dōng', '冬天'],
      ['风', 'fēng', '刮风'],
      ['雨', 'yǔ', '下雨'],
      ['云', 'yún', '白云'],
      ['雪', 'xuě', '下雪'],
      ['鸟', 'niǎo', '小鸟'],
      ['虫', 'chóng', '虫子'],
      ['鱼', 'yú', '小鱼'],
      ['羊', 'yáng', '绵羊'],
      ['牛', 'niú', '奶牛'],
      ['草', 'cǎo', '青草'],
      ['叶', 'yè', '树叶'],
      ['果', 'guǒ', '水果'],
      ['米', 'mǐ', '大米'],
      ['饭', 'fàn', '吃饭'],
      ['读', 'dú', '读书'],
      ['写', 'xiě', '写字'],
      ['看', 'kàn', '看见'],
      ['听', 'tīng', '听见'],
      ['走', 'zǒu', '走路'],
      ['跑', 'pǎo', '跑步'],
    ],
  },
  2: {
    上册: [
      ['树', 'shù', '大树'],
      ['桥', 'qiáo', '小桥'],
      ['路', 'lù', '道路'],
      ['城', 'chéng', '城市'],
      ['乡', 'xiāng', '乡村'],
      ['海', 'hǎi', '大海'],
      ['河', 'hé', '河流'],
      ['湖', 'hú', '湖泊'],
      ['阳', 'yáng', '太阳'],
      ['光', 'guāng', '光线'],
      ['明', 'míng', '明亮'],
      ['暗', 'àn', '黑暗'],
      ['高', 'gāo', '很高'],
      ['低', 'dī', '很低'],
      ['远', 'yuǎn', '很远'],
      ['近', 'jìn', '很近'],
      ['快', 'kuài', '很快'],
      ['慢', 'màn', '很慢'],
      ['多', 'duō', '很多'],
      ['少', 'shǎo', '很少'],
      ['前', 'qián', '前面'],
      ['后', 'hòu', '后面'],
      ['左', 'zuǒ', '左边'],
      ['右', 'yòu', '右边'],
    ],
    下册: [
      ['笑', 'xiào', '微笑'],
      ['哭', 'kū', '哭泣'],
      ['忙', 'máng', '忙碌'],
      ['闲', 'xián', '空闲'],
      ['冷', 'lěng', '寒冷'],
      ['热', 'rè', '炎热'],
      ['开', 'kāi', '打开'],
      ['关', 'guān', '关闭'],
      ['进', 'jìn', '进入'],
      ['出', 'chū', '出去'],
      ['来', 'lái', '过来'],
      ['去', 'qù', '过去'],
      ['问', 'wèn', '提问'],
      ['答', 'dá', '回答'],
      ['买', 'mǎi', '购买'],
      ['卖', 'mài', '售卖'],
      ['早', 'zǎo', '早晨'],
      ['晚', 'wǎn', '晚上'],
      ['新', 'xīn', '崭新'],
      ['旧', 'jiù', '陈旧'],
      ['真', 'zhēn', '真实'],
      ['假', 'jiǎ', '虚假'],
      ['美', 'měi', '美丽'],
      ['丽', 'lì', '秀丽'],
    ],
  },
  3: {
    上册: [
      ['棵', 'kē', '量词：一棵树'],
      ['座', 'zuò', '量词：一座山'],
      ['条', 'tiáo', '量词：一条河'],
      ['片', 'piàn', '量词：一片云'],
      ['颗', 'kē', '量词：一颗星'],
      ['幅', 'fú', '量词：一幅画'],
      ['束', 'shù', '量词：一束花'],
      ['群', 'qún', '量词：一群鸟'],
      ['望', 'wàng', '盼望'],
      ['盼', 'pàn', '盼望'],
      ['忽', 'hū', '忽然'],
      ['然', 'rán', '忽然'],
      ['静', 'jìng', '安静'],
      ['悄', 'qiāo', '悄悄'],
      ['润', 'rùn', '滋润'],
      ['泽', 'zé', '光泽'],
      ['繁', 'fán', '繁忙'],
      ['盛', 'shèng', '茂盛'],
      ['茂', 'mào', '茂密'],
      ['密', 'mì', '茂密'],
      ['优', 'yōu', '优秀'],
      ['秀', 'xiù', '优秀'],
      ['精', 'jīng', '精神'],
      ['神', 'shén', '精神'],
    ],
    下册: [
      ['谦', 'qiān', '谦虚'],
      ['虚', 'xū', '谦虚'],
      ['骄', 'jiāo', '骄傲'],
      ['傲', 'ào', '骄傲'],
      ['勇', 'yǒng', '勇敢'],
      ['敢', 'gǎn', '勇敢'],
      ['勤', 'qín', '勤奋'],
      ['奋', 'fèn', '勤奋'],
      ['诚', 'chéng', '诚实'],
      ['实', 'shí', '诚实'],
      ['专', 'zhuān', '专心'],
      ['心', 'xīn', '专心'],
      ['耐', 'nài', '耐心'],
      ['心', 'xīn', '耐心'],
      ['温', 'wēn', '温暖'],
      ['暖', 'nuǎn', '温暖'],
      ['凉', 'liáng', '凉爽'],
      ['爽', 'shuǎng', '凉爽'],
      ['清', 'qīng', '清澈'],
      ['澈', 'chè', '清澈'],
      ['透', 'tòu', '透明'],
      ['明', 'míng', '透明'],
      ['柔', 'róu', '柔软'],
      ['软', 'ruǎn', '柔软'],
    ],
  },
  4: {
    上册: [
      ['譬', 'pì', '譬如'],
      ['喻', 'yù', '比喻'],
      ['拟', 'nǐ', '拟人'],
      ['夸', 'kuā', '夸张'],
      ['排', 'pái', '排比'],
      ['对', 'duì', '对偶'],
      ['因', 'yīn', '因为'],
      ['果', 'guǒ', '结果'],
      ['虽', 'suī', '虽然'],
      ['但', 'dàn', '但是'],
      ['不', 'bù', '不但'],
      ['且', 'qiě', '而且'],
      ['既', 'jì', '既然'],
      ['然', 'rán', '然后'],
      ['即', 'jí', '即使'],
      ['使', 'shǐ', '使得'],
      ['描', 'miáo', '描写'],
      ['写', 'xiě', '描写'],
      ['观', 'guān', '观察'],
      ['察', 'chá', '观察'],
      ['感', 'gǎn', '感受'],
      ['受', 'shòu', '感受'],
      ['想', 'xiǎng', '想象'],
      ['象', 'xiàng', '想象'],
    ],
    下册: [
      ['崇', 'chóng', '崇高'],
      ['高', 'gāo', '崇高'],
      ['坚', 'jiān', '坚强'],
      ['强', 'qiáng', '坚强'],
      ['毅', 'yì', '毅力'],
      ['力', 'lì', '毅力'],
      ['责', 'zé', '责任'],
      ['任', 'rèn', '责任'],
      ['奉', 'fèng', '奉献'],
      ['献', 'xiàn', '奉献'],
      ['团', 'tuán', '团结'],
      ['结', 'jié', '团结'],
      ['合', 'hé', '合作'],
      ['作', 'zuò', '合作'],
      ['创', 'chuàng', '创造'],
      ['造', 'zào', '创造'],
      ['发', 'fā', '发明'],
      ['明', 'míng', '发明'],
      ['探', 'tàn', '探索'],
      ['索', 'suǒ', '探索'],
      ['追', 'zhuī', '追求'],
      ['求', 'qiú', '追求'],
      ['理', 'lǐ', '理想'],
      ['想', 'xiǎng', '理想'],
    ],
  },
  5: {
    上册: [
      ['之', 'zhī', '文言：的'],
      ['乎', 'hū', '文言语气'],
      ['者', 'zhě', '…的人'],
      ['也', 'yě', '文言语气'],
      ['矣', 'yǐ', '文言语气'],
      ['焉', 'yān', '于此'],
      ['哉', 'zāi', '感叹'],
      ['耳', 'ěr', '罢了'],
      ['乃', 'nǎi', '于是/是'],
      ['遂', 'suì', '于是'],
      ['故', 'gù', '所以'],
      ['盖', 'gài', '大概'],
      ['岂', 'qǐ', '难道'],
      ['孰', 'shú', '谁'],
      ['吾', 'wú', '我'],
      ['汝', 'rǔ', '你'],
      ['彼', 'bǐ', '那'],
      ['此', 'cǐ', '这'],
      ['其', 'qí', '他的'],
      ['何', 'hé', '什么'],
      ['安', 'ān', '哪里'],
      ['勿', 'wù', '不要'],
      ['弗', 'fú', '不'],
      ['未', 'wèi', '没有'],
    ],
    下册: [
      ['渊', 'yuān', '深渊'],
      ['博', 'bó', '渊博'],
      ['邃', 'suì', '深邃'],
      ['奥', 'ào', '深奥'],
      ['玄', 'xuán', '玄妙'],
      ['妙', 'miào', '奇妙'],
      ['奇', 'qí', '奇怪'],
      ['特', 'tè', '特别'],
      ['卓', 'zhuó', '卓越'],
      ['越', 'yuè', '卓越'],
      ['卓', 'zhuó', '卓著'],
      ['著', 'zhù', '显著'],
      ['赫', 'hè', '显赫'],
      ['煌', 'huáng', '辉煌'],
      ['辉', 'huī', '光辉'],
      ['煌', 'huáng', '辉煌'],
      ['璀', 'cuǐ', '璀璨'],
      ['璨', 'càn', '璀璨'],
      ['绚', 'xuàn', '绚丽'],
      ['丽', 'lì', '绚丽'],
      ['瑰', 'guī', '瑰丽'],
      ['丽', 'lì', '瑰丽'],
      ['壮', 'zhuàng', '壮丽'],
      ['丽', 'lì', '壮丽'],
    ],
  },
  6: {
    上册: [
      ['襟', 'jīn', '胸襟'],
      ['怀', 'huái', '胸怀'],
      ['魄', 'pò', '气魄'],
      ['魂', 'hún', '灵魂'],
      ['韵', 'yùn', '神韵'],
      ['味', 'wèi', '韵味'],
      ['境', 'jìng', '意境'],
      ['界', 'jiè', '境界'],
      ['涵', 'hán', '内涵'],
      ['蓄', 'xù', '含蓄'],
      ['蕴', 'yùn', '意蕴'],
      ['藉', 'jiè', '慰藉'],
      ['砥', 'dǐ', '砥砺'],
      ['砺', 'lì', '磨砺'],
      ['琢', 'zhuó', '琢磨'],
      ['磨', 'mó', '琢磨'],
      ['淬', 'cuì', '淬炼'],
      ['炼', 'liàn', '锤炼'],
      ['锤', 'chuí', '锤炼'],
      ['炼', 'liàn', '锻炼'],
      ['冶', 'yě', '陶冶'],
      ['陶', 'táo', '陶冶'],
      ['熏', 'xūn', '熏陶'],
      ['陶', 'táo', '熏陶'],
    ],
    下册: [
      ['综', 'zōng', '综合'],
      ['合', 'hé', '综合'],
      ['概', 'gài', '概括'],
      ['括', 'kuò', '概括'],
      ['归', 'guī', '归纳'],
      ['纳', 'nà', '归纳'],
      ['推', 'tuī', '推理'],
      ['理', 'lǐ', '推理'],
      ['辩', 'biàn', '辩论'],
      ['论', 'lùn', '议论'],
      ['证', 'zhèng', '证明'],
      ['据', 'jù', '根据'],
      ['析', 'xī', '分析'],
      ['解', 'jiě', '解释'],
      ['释', 'shì', '解释'],
      ['义', 'yì', '意义'],
      ['旨', 'zhǐ', '主旨'],
      ['趣', 'qù', '情趣'],
      ['味', 'wèi', '趣味'],
      ['情', 'qíng', '情感'],
      ['感', 'gǎn', '感情'],
      ['思', 'sī', '思想'],
      ['想', 'xiǎng', '思想'],
      ['悟', 'wù', '领悟'],
    ],
  },
}

// Common lookalike distractors by shared components / similar pinyin feel
const EXTRA_DISTRACTORS = '明朋晶冒华画话田甜添树书数属岛乌鸣春夏秋冬风雨雪云'

function charChoices(correct, allChars, seed) {
  const others = allChars.filter((c) => c !== correct)
  const picked = detShuffle(others, seed).slice(0, 3)
  while (picked.length < 3) {
    const d = EXTRA_DISTRACTORS[picked.length % EXTRA_DISTRACTORS.length]
    if (d !== correct && !picked.includes(d)) picked.push(d)
  }
  return detShuffle([correct, ...picked], seed + 7)
}

function buildChineseBank() {
  const items = []
  let seq = 0
  const allFlat = []
  for (const g of Object.keys(CN_CHARS)) {
    for (const vol of Object.keys(CN_CHARS[g])) {
      for (const row of CN_CHARS[g][vol]) allFlat.push(row[0])
    }
  }

  for (const [gStr, vols] of Object.entries(CN_CHARS)) {
    const grade = Number(gStr)
    for (const [volume, rows] of Object.entries(vols)) {
      const kid = `cn.char.g${grade}${volume === '上册' ? 'u' : 'd'}`
      for (const [ch, py, hint] of rows) {
        seq++
        const id = `cn-ch-${grade}${volume === '上册' ? 'u' : 'd'}-${seq}`
        items.push({
          id,
          subject: 'chinese',
          grade,
          volume,
          knowledgeId: kid,
          kind: 'door',
          prompt: `选对汉字，打开石门：${py}`,
          choices: charChoices(ch, allFlat, seq * 17),
          answer: ch,
          hint,
          tags: ['生字'],
        })
      }
    }
  }

  // Words / synonyms / antonyms / measure / idiom — curated short items
  const wordPacks = [
    // g1
    drag('cn-w-1u-1', 1, '上册', 'cn.word.g1u', '拖字组成词语：大小', ['大', '小', '多', '少'], '大|小', '一对相反的词'),
    drag('cn-w-1u-2', 1, '上册', 'cn.word.g1u', '拖字组成词语：上下', ['上', '下', '左', '右'], '上|下', '位置相对'),
    choice('cn-w-1u-3', 1, '上册', 'cn.word.g1u', '「日」和「月」合在一起是？', ['明', '朋', '晶', '冒'], '明', '日月为明', 'door'),
    drag('cn-w-1d-1', 1, '下册', 'cn.word.g1u', '拖字组成词语：风雨', ['风', '雨', '云', '雪'], '风|雨', '常见自然现象'),
    choice('cn-w-1d-2', 1, '下册', 'cn.word.g1u', '「木头」的「木」读音接近？', ['mù', 'mā', 'mǐ', 'mō'], 'mù', '树木的木', 'door'),
    choice('cn-w-1d-3', 1, '下册', 'cn.word.g1u', '和「大」意思相反的是？', ['小', '多', '高', '长'], '小', '大小相对', 'door'),
    // g2
    drag('cn-w-2u-1', 2, '上册', 'cn.word.g2u', '拖字组成词语：春天', ['春', '天', '秋', '风'], '春|天', '季节'),
    drag('cn-w-2u-2', 2, '上册', 'cn.word.g2u', '拖字组成词语：阳光', ['阳', '光', '月', '亮'], '阳|光', '太阳发出的光'),
    choice('cn-w-2u-3', 2, '上册', 'cn.word.g2u', '「高兴」的近义词是？', ['快乐', '伤心', '生气', '害怕'], '快乐', '心情很好', 'bridge'),
    choice('cn-w-2u-4', 2, '上册', 'cn.word.g2u', '「美丽」的近义词是？', ['漂亮', '丑陋', '普通', '简单'], '漂亮', '好看', 'door'),
    choice('cn-w-2d-1', 2, '下册', 'cn.word.g2d', '「快」的反义词是？', ['慢', '急', '奔', '跑'], '慢', '速度相对', 'door'),
    choice('cn-w-2d-2', 2, '下册', 'cn.word.g2d', '「一___树」填量词', ['棵', '条', '张', '本'], '棵', '树用量词棵', 'door'),
    choice('cn-w-2d-3', 2, '下册', 'cn.word.g2d', '「冷」的反义词是？', ['热', '凉', '冰', '温'], '热', '温度相对', 'door'),
    choice('cn-w-2d-4', 2, '下册', 'cn.word.g2d', '「一___书」填量词', ['本', '条', '座', '匹'], '本', '书用本', 'door'),
    // g3
    drag('cn-w-3u-1', 3, '上册', 'cn.sentence.g3', '拖词排成通顺句子', ['小鸟', '在', '树上', '唱歌'], '小鸟|在|树上|唱歌', '谁在哪里做什么'),
    choice('cn-w-3u-2', 3, '上册', 'cn.char.g3u', '「一___山」填量词', ['座', '条', '棵', '张'], '座', '山用座', 'door'),
    choice('cn-w-3u-3', 3, '上册', 'cn.char.g3u', '「忽然」表示？', ['突然', '慢慢', '永远', '经常'], '突然', '一下子发生', 'door'),
    choice('cn-w-3d-1', 3, '下册', 'cn.idiom.g3', '「守株待兔」讽刺什么？', ['不劳而获空想', '勤奋学习', '团结友爱', '尊敬长辈'], '不劳而获空想', '典故寓意', 'monster'),
    choice('cn-w-3d-2', 3, '下册', 'cn.idiom.g3', '「画蛇添足」意思接近？', ['多此一举', '非常完美', '认真细致', '快速完成'], '多此一举', '多余的添加', 'door'),
    choice('cn-w-3d-3', 3, '下册', 'cn.idiom.g3', '「亡羊补牢」强调？', ['出了问题及时补救', '从来不犯错', '放弃努力', '责怪别人'], '出了问题及时补救', '补救还不晚', 'door'),
    drag('cn-w-3d-4', 3, '下册', 'cn.sentence.g3', '拖词排句', ['同学们', '认真', '做', '作业'], '同学们|认真|做|作业', '主语+状语+动宾'),
    // g4
    choice('cn-w-4u-1', 4, '上册', 'cn.rhetoric.g4', '「星星像眼睛」用了？', ['比喻', '拟人', '夸张', '排比'], '比喻', '像字比喻', 'door'),
    choice('cn-w-4u-2', 4, '上册', 'cn.rhetoric.g4', '「花儿笑了」用了？', ['拟人', '比喻', '反问', '对偶'], '拟人', '把物当人', 'door'),
    choice('cn-w-4u-3', 4, '上册', 'cn.conj.g4', '「因为下雨，____没去公园」', ['所以', '但是', '而且', '或者'], '所以', '因果', 'bridge'),
    choice('cn-w-4u-4', 4, '上册', 'cn.conj.g4', '「他不但会唱歌，____会跳舞」', ['而且', '所以', '但是', '如果'], '而且', '递进', 'door'),
    choice('cn-w-4d-1', 4, '下册', 'cn.word.g4d', '「精益求精」强调？', ['追求更好', '得过且过', '半途而废', '骄傲自满'], '追求更好', '不断改进', 'door'),
    choice('cn-w-4d-2', 4, '下册', 'cn.word.g4d', '「坚持不懈」近义？', ['持之以恒', '三天打鱼', '半途而废', '心不在焉'], '持之以恒', '一直坚持', 'door'),
    choice('cn-w-4d-3', 4, '下册', 'cn.word.g4d', '「团结合作」提倡？', ['一起努力', '各自为政', '互相推诿', '独来独往'], '一起努力', '齐心协力', 'monster'),
    // g5
    choice('cn-w-5u-1', 5, '上册', 'cn.classical.g5', '文言「之」常相当于？', ['的', '和', '在', '很'], '的', '结构助词', 'door'),
    choice('cn-w-5u-2', 5, '上册', 'cn.classical.g5', '「吾」多指？', ['我', '你', '他', '谁'], '我', '第一人称', 'door'),
    choice('cn-w-5u-3', 5, '上册', 'cn.classical.g5', '「遂」常表示？', ['于是', '但是', '或者', '虽然'], '于是', '承接', 'door'),
    choice('cn-w-5d-1', 5, '下册', 'cn.word.g5d', '「锲而不舍」意思接近？', ['坚持到底', '轻易放弃', '临时起意', '随波逐流'], '坚持到底', '雕刻不止', 'door'),
    choice('cn-w-5d-2', 5, '下册', 'cn.word.g5d', '「栩栩如生」形容？', ['描写生动', '枯燥乏味', '含糊不清', '冗长啰嗦'], '描写生动', '像活的一样', 'bridge'),
    choice('cn-w-5d-3', 5, '下册', 'cn.char.g5d', '选字：深____（渊博）', ['渊', '冤', '鸳', '鸢'], '渊', '学识渊博', 'door'),
    // g6
    choice('cn-w-6u-1', 6, '上册', 'cn.summary.g6u', '「海纳百川」常比喻？', ['胸怀宽广', '海水很深', '河流很多', '天气变化'], '胸怀宽广', '包容', 'door'),
    choice('cn-w-6u-2', 6, '上册', 'cn.summary.g6u', '「不但…而且…」表示？', ['递进', '转折', '假设', '选择'], '递进', '更进一层', 'door'),
    choice('cn-w-6u-3', 6, '上册', 'cn.summary.g6u', '把「时间是金钱」归类为？', ['比喻', '拟人', '夸张', '设问'], '比喻', '暗喻', 'monster'),
    choice('cn-w-6d-1', 6, '下册', 'cn.summary.g6d', '修改病句方向：成分残缺要？', ['补全必要成分', '删掉全部动词', '随便加形容词', '取消标点'], '补全必要成分', '主谓宾完整', 'door'),
    choice('cn-w-6d-2', 6, '下册', 'cn.summary.g6d', '「总分总」常见于？', ['记叙/说明结构', '只有对话', '只有诗歌押韵', '只有拼音'], '记叙/说明结构', '先总后分再总', 'door'),
    choice('cn-w-6d-3', 6, '下册', 'cn.summary.g6d', '阅读时抓「中心句」为了？', ['把握主要内容', '数有多少字', '只看插图', '跳过全文'], '把握主要内容', '提要', 'monster'),
    drag('cn-w-6d-4', 6, '下册', 'cn.summary.g6d', '拖词排句', ['知识', '改变', '命运'], '知识|改变|命运', '主谓宾'),
  ]

  items.push(...wordPacks)

  // Poems — public-domain classics, quiz only (no textbook page text)
  const poems = [
    choice('cn-p-1-1', 1, '下册', 'cn.poem.g1', '「床前明月光」下一句？', ['疑是地上霜', '低头思故乡', '举头望明月', '春风花草香'], '疑是地上霜', '静夜思', 'door'),
    choice('cn-p-1-2', 1, '下册', 'cn.poem.g1', '《静夜思》作者？', ['李白', '杜甫', '白居易', '王维'], '李白', '唐代诗人', 'door'),
    choice('cn-p-1-3', 1, '下册', 'cn.poem.g1', '「春眠不觉晓」下一句？', ['处处闻啼鸟', '夜来风雨声', '花落知多少', '润物细无声'], '处处闻啼鸟', '春晓', 'bridge'),
    choice('cn-p-2-1', 2, '下册', 'cn.poem.g2', '「欲穷千里目」下一句？', ['更上一层楼', '黄河入海流', '一片孤城万仞山', '春风不度玉门关'], '更上一层楼', '登鹳雀楼', 'door'),
    choice('cn-p-2-2', 2, '下册', 'cn.poem.g2', '《咏鹅》写的动物是？', ['鹅', '鸭', '鸡', '鸟'], '鹅', '骆宾王', 'door'),
    choice('cn-p-2-3', 2, '下册', 'cn.poem.g2', '「锄禾日当午」强调？', ['珍惜粮食', '喜欢夏天', '讨厌劳动', '只看风景'], '珍惜粮食', '悯农', 'monster'),
    choice('cn-p-3-1', 3, '下册', 'cn.poem.g3', '「谁言寸草心」下一句？', ['报得三春晖', '润物细无声', '花落知多少', '更上一层楼'], '报得三春晖', '游子吟', 'door'),
    choice('cn-p-3-2', 3, '下册', 'cn.poem.g3', '「停车坐爱枫林晚」写出了？', ['秋日枫叶美', '夏天暴雨', '冬日大雪', '春天播种'], '秋日枫叶美', '山行', 'door'),
    choice('cn-p-3-3', 3, '下册', 'cn.poem.g3', '「不识庐山真面目」因为？', ['身在此山中', '没有望远镜', '天气太热', '山太矮'], '身在此山中', '题西林壁', 'bridge'),
    choice('cn-p-4-1', 4, '下册', 'cn.poem.g4', '「野火烧不尽」下一句？', ['春风吹又生', '一岁一枯荣', '远芳侵古道', '晴翠接荒城'], '春风吹又生', '赋得古原草送别', 'door'),
    choice('cn-p-4-2', 4, '下册', 'cn.poem.g4', '「两情若是久长时」下一句？', ['又岂在朝朝暮暮', '千里共婵娟', '此物最相思', '轻舟已过万重山'], '又岂在朝朝暮暮', '鹊桥仙名句', 'door'),
    choice('cn-p-4-3', 4, '下册', 'cn.poem.g4', '「大漠孤烟直」对仗下句常见？', ['长河落日圆', '黄河入海流', '明月松间照', '清泉石上流'], '长河落日圆', '使至塞上', 'monster'),
    choice('cn-p-5-1', 5, '上册', 'cn.poem.g5', '「人生自古谁无死」下一句？', ['留取丹心照汗青', '不破楼兰终不还', '报得三春晖', '万马齐喑究可哀'], '留取丹心照汗青', '过零丁洋', 'door'),
    choice('cn-p-5-2', 5, '上册', 'cn.poem.g5', '「先天下之忧而忧」强调？', ['以天下为己任', '只顾自己', '及时行乐', '逃避责任'], '以天下为己任', '岳阳楼记名句大意', 'door'),
    choice('cn-p-5-3', 5, '上册', 'cn.poem.g5', '「落红不是无情物」下一句？', ['化作春泥更护花', '春风又绿江南岸', '一枝红杏出墙来', '映日荷花别样红'], '化作春泥更护花', '己亥杂诗', 'bridge'),
    choice('cn-p-6-1', 6, '上册', 'cn.poem.g6', '「长风破浪会有时」下一句？', ['直挂云帆济沧海', '天生我材必有用', '仰天大笑出门去', '安能摧眉折腰事权贵'], '直挂云帆济沧海', '行路难', 'door'),
    choice('cn-p-6-2', 6, '上册', 'cn.poem.g6', '「会当凌绝顶」下一句？', ['一览众山小', '黄河入海流', '更上一层楼', '千里目更上一层楼'], '一览众山小', '望岳', 'door'),
    choice('cn-p-6-3', 6, '上册', 'cn.poem.g6', '古诗默写时最要紧的是？', ['准确记句意与关键词', '只记作者生卒年', '抄整篇教参', '随便改字'], '准确记句意与关键词', '自编学习提示', 'monster'),
  ]
  items.push(...poems)
  return items
}

function choice(id, grade, volume, knowledgeId, prompt, choices, answer, hint, kind = 'door') {
  return {
    id,
    subject: 'chinese',
    grade,
    volume,
    knowledgeId,
    kind,
    prompt,
    choices,
    answer,
    hint,
    tags: knowledgeId.includes('poem') ? ['古诗'] : ['词语'],
  }
}

function drag(id, grade, volume, knowledgeId, prompt, choices, answer, hint) {
  return {
    id,
    subject: 'chinese',
    grade,
    volume,
    knowledgeId,
    kind: 'bridge',
    format: 'drag',
    prompt,
    choices,
    answer,
    hint,
    tags: ['词语'],
  }
}

// ========== MATH ==========
function mathItem(id, grade, volume, knowledgeId, prompt, choices, answer, hint, kind = 'bridge', tags = ['运算']) {
  return {
    id,
    subject: 'math',
    grade,
    volume,
    knowledgeId,
    kind,
    prompt,
    choices,
    answer,
    hint,
    tags,
  }
}

function mathChoices(ans, distractors) {
  return detShuffle([String(ans), ...distractors.map(String)], Number(String(ans).replace(/\D/g, '') || 1) + 3)
}

function buildMathBank() {
  const items = []
  let n = 0
  const add = (...args) => {
    n++
    items.push(mathItem(...args))
  }

  // G1 within 20
  const g1add = [
    [3, 5],
    [7, 8],
    [9, 6],
    [4, 9],
    [11, 5],
    [8, 7],
  ]
  for (const [a, b] of g1add) {
    const ans = a + b
    add(
      `ma-1u-add-${a}-${b}`,
      1,
      '上册',
      'math.add.within20',
      `修桥：${a} + ${b} = ?`,
      mathChoices(ans, [ans + 1, ans - 1, ans + 2]),
      String(ans),
      '口算加法',
    )
  }
  const g1sub = [
    [12, 5],
    [15, 7],
    [18, 9],
    [14, 6],
    [10, 8],
    [16, 9],
  ]
  for (const [a, b] of g1sub) {
    const ans = a - b
    add(
      `ma-1u-sub-${a}-${b}`,
      1,
      '上册',
      'math.sub.within20',
      `修桥：${a} − ${b} = ?`,
      mathChoices(ans, [ans + 1, ans - 1, ans + 2]),
      String(ans),
      '口算减法',
    )
  }
  add('ma-1d-cmp-1', 1, '下册', 'math.compare', '哪个更大？', ['17', '12', '9', '11'], '17', '比大小', 'door', ['比较'])
  add('ma-1d-cmp-2', 1, '下册', 'math.compare', '5 □ 8，中间填？', ['<', '>', '=', '≥'], '<', '左边小', 'door', ['比较'])
  add('ma-1d-cmp-3', 1, '下册', 'math.compare', '9 和 9 比较？', ['=', '>', '<', '≠'], '=', '相等', 'door', ['比较'])
  add('ma-1d-sh-1', 1, '下册', 'math.shape.g1', '有 3 条边的平面图形是？', ['三角形', '正方形', '圆', '长方形'], '三角形', '三边', 'door', ['几何'])
  add('ma-1d-sh-2', 1, '下册', 'math.shape.g1', '四个角都是直角、四边相等的是？', ['正方形', '长方形', '三角形', '圆'], '正方形', '正方', 'door', ['几何'])
  add('ma-1d-sh-3', 1, '下册', 'math.shape.g1', '车轮常接近哪种形状？', ['圆', '三角形', '正方形', '梯形'], '圆', '圆形', 'monster', ['几何'])

  // G2 within 100 + mul/div table
  for (const [a, b] of [
    [34, 25],
    [47, 38],
    [56, 29],
    [63, 18],
  ]) {
    const ans = a + b
    add(`ma-2u-add-${a}`, 2, '上册', 'math.add.within100', `${a} + ${b} = ?`, mathChoices(ans, [ans + 10, ans - 10, ans + 1]), String(ans), '注意进位')
  }
  for (const [a, b] of [
    [72, 35],
    [80, 46],
    [63, 27],
    [91, 48],
  ]) {
    const ans = a - b
    add(`ma-2u-sub-${a}`, 2, '上册', 'math.sub.within100', `${a} − ${b} = ?`, mathChoices(ans, [ans + 10, ans - 1, ans + 2]), String(ans), '注意退位')
  }
  for (const [a, b] of [
    [6, 7],
    [8, 9],
    [4, 8],
    [7, 7],
    [9, 6],
    [5, 8],
  ]) {
    const ans = a * b
    add(`ma-2d-mul-${a}x${b}`, 2, '下册', 'math.mul.table', `表内乘法：${a} × ${b} = ?`, mathChoices(ans, [ans + a, ans - b, a + b]), String(ans), '口诀')
  }
  for (const [a, b] of [
    [56, 7],
    [72, 8],
    [45, 9],
    [36, 6],
    [48, 6],
    [63, 9],
  ]) {
    const ans = a / b
    add(`ma-2d-div-${a}`, 2, '下册', 'math.div.table', `表内除法：${a} ÷ ${b} = ?`, mathChoices(ans, [ans + 1, ans - 1, b]), String(ans), '想乘法')
  }

  // G3
  for (const [a, b] of [
    [2300, 4500],
    [1860, 2740],
    [3050, 1290],
  ]) {
    const ans = a + b
    add(`ma-3u-w-${a}`, 3, '上册', 'math.within10000', `${a} + ${b} = ?`, mathChoices(ans, [ans + 100, ans - 100, ans + 10]), String(ans), '万以内加')
  }
  for (const [a, b] of [
    [23, 4],
    [45, 6],
    [38, 7],
    [52, 8],
  ]) {
    const ans = a * b
    add(`ma-3u-m-${a}`, 3, '上册', 'math.mul.multi', `${a} × ${b} = ?`, mathChoices(ans, [ans + a, ans - b, a + b]), String(ans), '多位数乘')
  }
  add('ma-3d-u-1', 3, '下册', 'math.unit.length', '1 米 = ? 厘米', ['100', '10', '1000', '1'], '100', '长度换算', 'door', ['单位'])
  add('ma-3d-u-2', 3, '下册', 'math.unit.length', '1 千米 = ? 米', ['1000', '100', '10', '10000'], '1000', '千米到米', 'door', ['单位'])
  add('ma-3d-u-3', 3, '下册', 'math.unit.length', '30 厘米 = ? 毫米', ['300', '3', '30', '3000'], '300', '1cm=10mm', 'bridge', ['单位'])
  add('ma-3d-p-1', 3, '下册', 'math.peri.rect', '长 5cm、宽 3cm 的长方形周长？', ['16', '15', '8', '30'], '16', '(5+3)×2', 'bridge', ['几何', '周长'])
  add('ma-3d-p-2', 3, '下册', 'math.peri.rect', '边长 6cm 的正方形周长？', ['24', '36', '12', '18'], '24', '6×4', 'bridge', ['几何', '周长'])
  add('ma-3d-p-3', 3, '下册', 'math.peri.rect', '长 10、宽 4 的长方形周长？', ['28', '40', '14', '20'], '28', '(10+4)×2', 'monster', ['几何', '周长'])

  // G4
  add('ma-4u-ln-1', 4, '上册', 'math.large.number', '十万写作？', ['100000', '10000', '1000', '1000000'], '100000', '5 个 0', 'door', ['大数'])
  add('ma-4u-ln-2', 4, '上册', 'math.large.number', '一百万有几个零？', ['6', '5', '7', '4'], '6', '1 后 6 个 0', 'door', ['大数'])
  add('ma-4u-ln-3', 4, '上册', 'math.large.number', '3999 + 1 = ?', ['4000', '3990', '4100', '3000'], '4000', '进位', 'bridge', ['大数'])
  add('ma-4u-a-1', 4, '上册', 'math.area.rect', '长 8cm、宽 5cm 长方形面积？', ['40', '26', '13', '80'], '40', '长×宽', 'bridge', ['几何', '面积'])
  add('ma-4u-a-2', 4, '上册', 'math.area.rect', '边长 7cm 正方形面积？', ['49', '28', '14', '21'], '49', '边×边', 'bridge', ['几何', '面积'])
  add('ma-4u-a-3', 4, '上册', 'math.area.rect', '长 12、宽 3 的面积？', ['36', '30', '15', '48'], '36', '12×3', 'monster', ['几何', '面积'])
  add('ma-4d-m-1', 4, '下册', 'math.unit.mass', '1 千克 = ? 克', ['1000', '100', '10', '500'], '1000', '质量换算', 'door', ['单位'])
  add('ma-4d-m-2', 4, '下册', 'math.unit.mass', '1 吨 = ? 千克', ['1000', '100', '10', '10000'], '1000', '吨到千克', 'door', ['单位'])
  add('ma-4d-m-3', 4, '下册', 'math.unit.mass', '2500 克 = ? 千克', ['2.5', '25', '0.25', '250'], '2.5', '÷1000', 'bridge', ['单位'])
  for (const [expr, ans, distractors, hint] of [
    ['24 ÷ 3 + 5', 13, [11, 15, 8], '先乘除'],
    ['6 × (3 + 2)', 30, [18, 12, 36], '先算括号'],
    ['100 − 36 ÷ 4', 91, [16, 64, 85], '先除后减'],
    ['15 + 7 × 2', 29, [44, 22, 17], '先乘'],
  ]) {
    add(`ma-4d-op-${ans}`, 4, '下册', 'math.ops.int', `整数四则：${expr} = ?`, mathChoices(ans, distractors), String(ans), hint)
  }

  // G5 fractions decimals
  add('ma-5u-f-1', 5, '上册', 'math.fraction.ops', '1/2 + 1/4 = ?', ['3/4', '2/6', '1/6', '1/4'], '3/4', '通分', 'bridge', ['分数'])
  add('ma-5u-f-2', 5, '上册', 'math.fraction.ops', '3/5 − 1/5 = ?', ['2/5', '4/5', '3/10', '1/5'], '2/5', '同分母相减', 'bridge', ['分数'])
  add('ma-5u-f-3', 5, '上册', 'math.fraction.ops', '1/3 × 3 = ?', ['1', '1/9', '3', '2/3'], '1', '分数乘整数', 'door', ['分数'])
  add('ma-5u-f-4', 5, '上册', 'math.fraction.ops', '2/3 ÷ 2 = ?', ['1/3', '4/3', '1', '2/6'], '1/3', '除以整数', 'monster', ['分数'])
  add('ma-5u-d-1', 5, '上册', 'math.decimal.ops', '1.5 + 2.3 = ?', ['3.8', '3.5', '4.8', '2.8'], '3.8', '小数加法', 'bridge', ['小数'])
  add('ma-5u-d-2', 5, '上册', 'math.decimal.ops', '4.6 − 1.2 = ?', ['3.4', '3.8', '5.8', '2.4'], '3.4', '小数减法', 'bridge', ['小数'])
  add('ma-5u-d-3', 5, '上册', 'math.decimal.ops', '1.2 × 3 = ?', ['3.6', '1.5', '4.2', '2.4'], '3.6', '小数乘法', 'door', ['小数'])
  add('ma-5u-d-4', 5, '上册', 'math.decimal.ops', '4.8 ÷ 2 = ?', ['2.4', '2.8', '1.4', '3.4'], '2.4', '小数除法', 'monster', ['小数'])
  add('ma-5d-t-1', 5, '下册', 'math.area.tri', '底 8、高 5 的三角形面积？', ['20', '40', '13', '25'], '20', '底×高÷2', 'bridge', ['几何', '面积'])
  add('ma-5d-t-2', 5, '下册', 'math.area.tri', '底 10、高 6 的三角形面积？', ['30', '60', '16', '36'], '30', '10×6÷2', 'bridge', ['几何', '面积'])
  add('ma-5d-t-3', 5, '下册', 'math.area.tri', '底 7、高 4 的三角形面积？', ['14', '28', '11', '21'], '14', '7×4÷2', 'door', ['几何', '面积'])
  add('ma-5d-time-1', 5, '下册', 'math.unit.time', '1 小时 = ? 分钟', ['60', '100', '24', '30'], '60', '时间换算', 'door', ['单位'])
  add('ma-5d-time-2', 5, '下册', 'math.unit.time', '2 分钟 = ? 秒', ['120', '60', '200', '24'], '120', '1分=60秒', 'bridge', ['单位'])
  add('ma-5d-time-3', 5, '下册', 'math.unit.time', '90 分钟 = ? 小时', ['1.5', '9', '0.9', '15'], '1.5', '÷60', 'monster', ['单位'])

  // G6
  add('ma-6u-p-1', 6, '上册', 'math.percent', '1/2 = ?%', ['50%', '20%', '25%', '12%'], '50%', '百分数', 'door', ['百分数'])
  add('ma-6u-p-2', 6, '上册', 'math.percent', '0.25 = ?%', ['25%', '2.5%', '250%', '0.25%'], '25%', '小数→百分数', 'bridge', ['百分数'])
  add('ma-6u-p-3', 6, '上册', 'math.percent', '40% of 50 = ?', ['20', '40', '10', '45'], '20', '50×0.4', 'monster', ['百分数'])
  add('ma-6u-c-1', 6, '上册', 'math.area.circle', '半径 3，周长用 π≈3，约？', ['18', '9', '27', '6'], '18', '2πr', 'bridge', ['几何', '周长'])
  add('ma-6u-c-2', 6, '上册', 'math.area.circle', '半径 2，面积用 π≈3，约？', ['12', '6', '8', '4'], '12', 'πr²', 'bridge', ['几何', '面积'])
  add('ma-6u-c-3', 6, '上册', 'math.area.circle', '直径 10，半径是？', ['5', '10', '20', '15'], '5', '半径=直径/2', 'door', ['几何'])
  add('ma-6d-r-1', 6, '下册', 'math.ratio', '化简比 2:4', ['1:2', '2:4', '4:2', '1:4'], '1:2', '同除以 2', 'door', ['比'])
  add('ma-6d-r-2', 6, '下册', 'math.ratio', '化简比 6:9', ['2:3', '3:2', '6:9', '1:3'], '2:3', '同除以 3', 'bridge', ['比'])
  add('ma-6d-r-3', 6, '下册', 'math.ratio', '化简比 10:15', ['2:3', '5:3', '10:15', '1:5'], '2:3', '同除以 5', 'monster', ['比'])
  add('ma-6d-mix-1', 6, '下册', 'math.mix', '0.5 + 1/4 = ?', ['0.75', '0.5', '1', '0.25'], '0.75', '统一成分数或小数', 'bridge', ['综合'])
  add('ma-6d-mix-2', 6, '下册', 'math.mix', '50% × 1/2 = ?', ['1/4', '1', '1/2', '2'], '1/4', '百分数×分数', 'door', ['综合'])
  add('ma-6d-mix-3', 6, '下册', 'math.mix', '长 6 宽 4 的长方形周长+面积之和？', ['44', '24', '20', '10'], '44', '周长20+面积24', 'monster', ['综合'])

  return items
}

// ========== ENGLISH ==========
function enItem(id, grade, volume, knowledgeId, prompt, choices, answer, hint, kind = 'door', format, tags = ['单词']) {
  const o = {
    id,
    subject: 'english',
    grade,
    volume,
    knowledgeId,
    kind,
    prompt,
    choices,
    answer,
    hint,
    tags,
  }
  if (format) o.format = format
  return o
}

function buildEnglishBank() {
  const items = []
  const push = (...a) => items.push(enItem(...a))

  const wordMaps = [
    // g1
    [1, '全一册', 'en.word.greeting', [
      ['「你好」', 'hello', ['hello', 'bye', 'thanks', 'sorry'], '见面问候'],
      ['「再见」', 'goodbye', ['goodbye', 'hello', 'please', 'yes'], '道别'],
      ['「谢谢」', 'thank you', ['thank you', 'sorry', 'hello', 'no'], '礼貌'],
      ['「对不起」', 'sorry', ['sorry', 'hello', 'great', 'ok'], '道歉'],
    ]],
    [1, '全一册', 'en.word.color', [
      ['红色', 'red', ['red', 'blue', 'green', 'black'], '颜色'],
      ['蓝色', 'blue', ['blue', 'red', 'yellow', 'white'], '颜色'],
      ['绿色', 'green', ['green', 'blue', 'brown', 'pink'], '颜色'],
      ['黄色', 'yellow', ['yellow', 'purple', 'red', 'gray'], '颜色'],
      ['黑色', 'black', ['black', 'white', 'blue', 'green'], '颜色'],
      ['白色', 'white', ['white', 'black', 'red', 'yellow'], '颜色'],
    ]],
    [2, '全一册', 'en.word.number', [
      ['一', 'one', ['one', 'two', 'ten', 'zero'], '数字'],
      ['二', 'two', ['two', 'too', 'to', 'twelve'], '数字'],
      ['五', 'five', ['five', 'four', 'nine', 'six'], '数字'],
      ['十', 'ten', ['ten', 'two', 'twelve', 'twenty'], '数字'],
      ['二十', 'twenty', ['twenty', 'twelve', 'two', 'ten'], '数字'],
      ['七', 'seven', ['seven', 'six', 'eleven', 'seventeen'], '数字'],
    ]],
    [2, '全一册', 'en.word.animal', [
      ['猫', 'cat', ['cat', 'cap', 'car', 'cut'], '动物'],
      ['狗', 'dog', ['dog', 'dig', 'doll', 'duck'], '动物'],
      ['鸟', 'bird', ['bird', 'bear', 'bed', 'book'], '动物'],
      ['鱼', 'fish', ['fish', 'frog', 'fox', 'five'], '动物'],
      ['兔子', 'rabbit', ['rabbit', 'robot', 'ruler', 'river'], '动物'],
      ['熊猫', 'panda', ['panda', 'pen', 'pencil', 'pink'], '动物'],
    ]],
    [3, '上册', 'en.word.school', [
      ['铅笔', 'pencil', ['pencil', 'pen', 'book', 'bag'], '学校用品'],
      ['橡皮', 'eraser', ['eraser', 'ruler', 'desk', 'chair'], '学校用品'],
      ['书包', 'bag', ['bag', 'book', 'ball', 'bus'], '学校用品'],
      ['尺子', 'ruler', ['ruler', 'eraser', 'crayon', 'glue'], '学校用品'],
      ['书桌', 'desk', ['desk', 'chair', 'door', 'floor'], '学校用品'],
      ['书', 'book', ['book', 'look', 'cook', 'hook'], '学校用品'],
    ]],
    [3, '下册', 'en.word.body', [
      ['头', 'head', ['head', 'hand', 'foot', 'eye'], '身体'],
      ['手', 'hand', ['hand', 'head', 'hair', 'arm'], '身体'],
      ['脚', 'foot', ['foot', 'food', 'face', 'finger'], '身体'],
      ['眼睛', 'eye', ['eye', 'ear', 'egg', 'end'], '身体'],
      ['鼻子', 'nose', ['nose', 'noise', 'note', 'neck'], '身体'],
      ['嘴巴', 'mouth', ['mouth', 'month', 'mouse', 'math'], '身体'],
    ]],
    [4, '上册', 'en.word.family', [
      ['父亲', 'father', ['father', 'mother', 'brother', 'sister'], '家庭'],
      ['母亲', 'mother', ['mother', 'father', 'uncle', 'aunt'], '家庭'],
      ['兄弟', 'brother', ['brother', 'sister', 'friend', 'cousin'], '家庭'],
      ['姐妹', 'sister', ['sister', 'brother', 'daughter', 'son'], '家庭'],
      ['爷爷', 'grandpa', ['grandpa', 'grandma', 'uncle', 'aunt'], '家庭'],
      ['朋友', 'friend', ['friend', 'family', 'father', 'front'], '人际'],
    ]],
    [4, '上册', 'en.word.food', [
      ['苹果', 'apple', ['apple', 'orange', 'banana', 'pear'], '食物'],
      ['面包', 'bread', ['bread', 'rice', 'milk', 'egg'], '食物'],
      ['牛奶', 'milk', ['milk', 'water', 'juice', 'tea'], '饮料'],
      ['米饭', 'rice', ['rice', 'noodles', 'soup', 'cake'], '食物'],
      ['水', 'water', ['water', 'milk', 'juice', 'coffee'], '饮料'],
      ['鸡蛋', 'egg', ['egg', 'meat', 'fish', 'bread'], '食物'],
    ]],
    [4, '下册', 'en.word.time', [
      ['早上', 'morning', ['morning', 'evening', 'night', 'noon'], '时间'],
      ['晚上', 'evening', ['evening', 'morning', 'today', 'yesterday'], '时间'],
      ['今天', 'today', ['today', 'tomorrow', 'yesterday', 'tonight'], '时间'],
      ['明天', 'tomorrow', ['tomorrow', 'today', 'tonight', 'yesterday'], '时间'],
      ['钟', 'clock', ['clock', 'watch', 'time', 'hour'], '时间'],
      ['小时', 'hour', ['hour', 'minute', 'second', 'day'], '时间'],
    ]],
    [4, '下册', 'en.word.place', [
      ['学校', 'school', ['school', 'home', 'park', 'zoo'], '地点'],
      ['家', 'home', ['home', 'house', 'room', 'door'], '地点'],
      ['公园', 'park', ['park', 'bank', 'shop', 'farm'], '地点'],
      ['动物园', 'zoo', ['zoo', 'park', 'farm', 'shop'], '地点'],
      ['商店', 'shop', ['shop', 'ship', 'stop', 'sport'], '地点'],
      ['图书馆', 'library', ['library', 'lab', 'classroom', 'office'], '地点'],
    ]],
    [5, '上册', 'en.word.weather', [
      ['晴天', 'sunny', ['sunny', 'rainy', 'windy', 'cloudy'], '天气'],
      ['下雨', 'rainy', ['rainy', 'sunny', 'snowy', 'hot'], '天气'],
      ['有风', 'windy', ['windy', 'cloud', 'warm', 'cool'], '天气'],
      ['多云', 'cloudy', ['cloudy', 'clear', 'cold', 'cool'], '天气'],
      ['下雪', 'snowy', ['snowy', 'sunny', 'rainy', 'foggy'], '天气'],
      ['热', 'hot', ['hot', 'cold', 'warm', 'cool'], '天气'],
    ]],
    [5, '下册', 'en.phrase.g5', [
      ['「起床」', 'get up', ['get up', 'go to bed', 'sit down', 'stand up'], '短语'],
      ['「去上学」', 'go to school', ['go to school', 'go home', 'go shopping', 'go swimming'], '短语'],
      ['「做作业」', 'do homework', ['do homework', 'do sports', 'have lunch', 'watch TV'], '短语'],
      ['「看电影」', 'watch a movie', ['watch a movie', 'read a book', 'play football', 'draw a picture'], '短语'],
    ]],
    [6, '上册', 'en.word.travel', [
      ['公共汽车', 'bus', ['bus', 'car', 'bike', 'train'], '交通'],
      ['火车', 'train', ['train', 'plane', 'ship', 'taxi'], '交通'],
      ['飞机', 'plane', ['plane', 'train', 'bike', 'boat'], '交通'],
      ['自行车', 'bike', ['bike', 'bus', 'car', 'taxi'], '交通'],
      ['车站', 'station', ['station', 'airport', 'hotel', 'museum'], '出行'],
      ['旅行', 'trip', ['trip', 'tree', 'train', 'trade'], '出行'],
    ]],
    [6, '下册', 'en.word.basic', [
      ['快乐的', 'happy', ['happy', 'sad', 'angry', 'hungry'], '形容词'],
      ['大的', 'big', ['big', 'small', 'long', 'short'], '形容词'],
      ['新的', 'new', ['new', 'old', 'nice', 'near'], '形容词'],
      ['帮助', 'help', ['help', 'hold', 'hope', 'hear'], '动词'],
      ['学习', 'study', ['study', 'play', 'sleep', 'swim'], '动词'],
      ['喜欢', 'like', ['like', 'love', 'live', 'look'], '动词'],
    ]],
  ]

  for (const [grade, volume, kid, rows] of wordMaps) {
    let i = 0
    for (const [zh, en, choices, hint] of rows) {
      i++
      push(`en-w-${grade}-${kid.split('.').pop()}-${i}`, grade, volume, kid, `选词：${zh}`, choices, en, hint)
    }
  }

  // Grammar / phrases with drag
  const grammar = [
    enItem('en-g-3u-1', 3, '上册', 'en.grammar.be', 'I ____ a student.', ['am', 'is', 'are', 'be'], 'am', 'I + am', 'door', undefined, ['语法']),
    enItem('en-g-3u-2', 3, '上册', 'en.grammar.be', 'She ____ my teacher.', ['is', 'am', 'are', 'be'], 'is', 'She + is', 'door', undefined, ['语法']),
    enItem('en-g-3u-3', 3, '上册', 'en.grammar.be', 'They ____ friends.', ['are', 'is', 'am', 'be'], 'are', 'They + are', 'monster', undefined, ['语法']),
    enItem('en-g-3u-4', 3, '上册', 'en.grammar.be', '拖词：我是学生', ['I', 'am', 'a', 'student'], 'I|am|a|student', 'be 动词', 'bridge', 'drag', ['语法']),
    enItem('en-g-3d-1', 3, '下册', 'en.phrase.g3', '「Stand up」意思？', ['起立', '坐下', '闭嘴', '快跑'], '起立', '课堂指令', 'door', undefined, ['短语']),
    enItem('en-g-3d-2', 3, '下册', 'en.phrase.g3', '「Sit down」意思？', ['坐下', '起立', '过来', '安静'], '坐下', '课堂指令', 'door', undefined, ['短语']),
    enItem('en-g-3d-3', 3, '下册', 'en.phrase.g3', '拖词：打开书', ['Open', 'your', 'book'], 'Open|your|book', '指令', 'bridge', 'drag', ['短语']),
    enItem('en-g-5u-1', 5, '上册', 'en.grammar.ing', 'I am ____ (read) a book.', ['reading', 'read', 'reads', 'readed'], 'reading', 'be + V-ing', 'door', undefined, ['语法']),
    enItem('en-g-5u-2', 5, '上册', 'en.grammar.ing', 'They are ____ (play) football.', ['playing', 'play', 'plays', 'played'], 'playing', '现在进行时', 'bridge', undefined, ['语法']),
    enItem('en-g-5u-3', 5, '上册', 'en.grammar.ing', '拖词：她正在唱歌', ['She', 'is', 'singing'], 'She|is|singing', 'ing', 'bridge', 'drag', ['语法']),
    enItem('en-g-5d-1', 5, '下册', 'en.grammar.compare', 'Tom is ____ than Jim.（更高）', ['taller', 'tall', 'tallest', 'more tall'], 'taller', '比较级', 'door', undefined, ['语法']),
    enItem('en-g-5d-2', 5, '下册', 'en.grammar.compare', 'This book is ____ than that one.（更好）', ['better', 'good', 'best', 'well'], 'better', '不规则比较级', 'monster', undefined, ['语法']),
    enItem('en-g-5d-3', 5, '下册', 'en.grammar.compare', '夏天比春天 ____。', ['hotter', 'hot', 'hottest', 'more hot'], 'hotter', '双写 t + er', 'door', undefined, ['语法']),
    enItem('en-g-6u-1', 6, '上册', 'en.grammar.past', '昨天去了用？', ['went', 'go', 'goes', 'going'], 'went', 'go 过去式', 'door', undefined, ['语法']),
    enItem('en-g-6u-2', 6, '上册', 'en.grammar.past', 'I ____ a student last year.', ['was', 'am', 'were', 'is'], 'was', '过去 be', 'door', undefined, ['语法']),
    enItem('en-g-6u-3', 6, '上册', 'en.grammar.past', 'They ____ happy yesterday.', ['were', 'was', 'are', 'is'], 'were', 'They + were', 'monster', undefined, ['语法']),
    enItem('en-g-6u-4', 6, '上册', 'en.grammar.past', '拖词：我昨天看了书', ['I', 'read', 'a', 'book', 'yesterday'], 'I|read|a|book|yesterday', '过去时', 'bridge', 'drag', ['语法']),
    enItem('en-g-6d-1', 6, '下册', 'en.phrase.g6', '「Nice to meet you」用于？', ['初次见面', '道别睡觉', '点餐', '问路'], '初次见面', '社交', 'door', undefined, ['短语']),
    enItem('en-g-6d-2', 6, '下册', 'en.phrase.g6', '「How are you?」常见回答？', ["I'm fine", 'I am 10', 'Yes, I can', 'It is a pen'], "I'm fine", '问候应答', 'door', undefined, ['短语']),
    enItem('en-g-6d-3', 6, '下册', 'en.phrase.g6', '拖词：很高兴见到你', ['Nice', 'to', 'meet', 'you'], 'Nice|to|meet|you', '短语', 'bridge', 'drag', ['短语']),
  ]
  items.push(...grammar)
  return items
}

function emitBankTs(filePath, exportName, items) {
  const body = items
    .map((it) => {
      const lines = [
        '  {',
        `    id: ${JSON.stringify(it.id)},`,
        `    subject: ${JSON.stringify(it.subject)},`,
        `    grade: ${it.grade},`,
        `    volume: ${JSON.stringify(it.volume)},`,
        `    knowledgeId: ${JSON.stringify(it.knowledgeId)},`,
        `    kind: ${JSON.stringify(it.kind)},`,
      ]
      if (it.format) lines.push(`    format: ${JSON.stringify(it.format)},`)
      lines.push(`    prompt: ${JSON.stringify(it.prompt)},`)
      lines.push(`    choices: ${choiceLine(it.choices)},`)
      lines.push(`    answer: ${JSON.stringify(it.answer)},`)
      lines.push(`    hint: ${JSON.stringify(it.hint)},`)
      if (it.tags) lines.push(`    tags: ${choiceLine(it.tags)},`)
      lines.push('  }')
      return lines.join('\n')
    })
    .join(',\n')
  const src = `import type { BankItem } from '../../types'\n\n/** Auto-generated first-batch bank — self-authored items, not textbook pages. */\nexport const ${exportName}: BankItem[] = [\n${body}\n]\n`
  fs.writeFileSync(filePath, src)
}

const chinese = buildChineseBank()
const math = buildMathBank()
const english = buildEnglishBank()

emitBankTs(out('chinese', 'bank.ts'), 'CHINESE_BANK', chinese)
emitBankTs(out('math', 'bank.ts'), 'MATH_BANK', math)
emitBankTs(out('english', 'bank.ts'), 'ENGLISH_BANK', english)

console.log(
  JSON.stringify(
    {
      chinese: chinese.length,
      math: math.length,
      english: english.length,
      total: chinese.length + math.length + english.length,
    },
    null,
    2,
  ),
)
