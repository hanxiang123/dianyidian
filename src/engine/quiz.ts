import type { Level, Question, QuestionType } from '../types'
import builtinBank from '../data/generated.json'
import { generateArithmetic, generateNumber } from './math'
import { getCustomQuestions, getWrongQuestions, type MathRange } from './storage'

const bank = builtinBank as Question[]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function matches(q: Question, level: Level, type: QuestionType) {
  return q.level === level && q.type === type
}

/**
 * 分层抽题：
 * 1. 自建题库（孩子做错过的题）优先
 * 2. 内置题库托底
 * 3. 加减法、数字实时生成（无限出题）
 * 最近 10 题不重复。
 */
export function pickQuestion(
  level: Level,
  type: QuestionType,
  recentIds: string[],
  preferWrong = false,
  mathRange: MathRange = 10,
): Question {
  const recent = new Set(recentIds.slice(-10))
  const fresh = (pool: Question[]) => pool.filter((q) => !recent.has(q.id))

  // 数字/加减法：规则实时生成，无限出题
  if (type === 'arithmetic' || type === 'number') {
    const generate = type === 'arithmetic' ? () => generateArithmetic(level, mathRange) : () => generateNumber(level)
    let q = generate()
    let tries = 0
    while (recent.has(q.id) && tries < 10) {
      q = generate()
      tries++
    }
    return q
  }

  // 第一层：错题本（只在复习模式下优先）
  if (preferWrong) {
    const wrong = fresh(getWrongQuestions().filter((q) => matches(q, level, type)))
    if (wrong.length > 0) return shuffle(wrong)[0]
  }

  // 第二层：自建题库
  const custom = fresh(getCustomQuestions().filter((q) => matches(q, level, type)))
  if (custom.length > 0) return shuffle(custom)[0]

  // 第三层：内置题库
  const builtin = fresh(bank.filter((q) => matches(q, level, type)))
  if (builtin.length > 0) return shuffle(builtin)[0]

  // 兜底：放宽难度取同类型任意题
  const relaxed = fresh(bank.filter((q) => q.type === type))
  if (relaxed.length > 0) return shuffle(relaxed)[0]

  // 极端兜底：任意题
  return shuffle(bank)[0]
}

export function getBankStats() {
  const byType: Record<string, number> = {}
  bank.forEach((q) => {
    byType[q.type] = (byType[q.type] || 0) + 1
  })
  return { total: bank.length, byType, custom: getCustomQuestions().length }
}
