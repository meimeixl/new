import type { BankItem } from '../../types'
import { buildCharBankItems } from './charBank'
import { CHINESE_WORDS_POEMS } from './wordsPoems'

/** 语文词表：公开课标向生字全表 + 自编词语/古诗题 */
export const CHINESE_BANK: BankItem[] = [...buildCharBankItems(), ...CHINESE_WORDS_POEMS]
