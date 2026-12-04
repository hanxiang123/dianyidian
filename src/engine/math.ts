import type { Level, Question } from '../types'
import type { MathRange } from './storage'

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 数字转中文读法（支持 10 ~ 99999，即 2~5 位数） */
export function numToCn(n: number): string {
  const cn = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  const units = ['', '十', '百', '千']
  if (n < 10) return cn[n]
  if (n < 100) {
    const t = Math.floor(n / 10)
    const o = n % 10
    return (t === 1 ? '' : cn[t]) + '十' + (o ? cn[o] : '')
  }
  // 4 位以内逐位转换（处理零的读法：105 → 一百零五）
  const fourDigit = (x: number): string => {
    if (x === 0) return ''
    const str = String(x)
    const len = str.length
    let s = ''
    let zeroPending = false
    for (let i = 0; i < len; i++) {
      const d = Number(str[i])
      if (d === 0) {
        zeroPending = true
      } else {
        if (zeroPending && s) s += '零'
        zeroPending = false
        s += cn[d] + units[len - 1 - i]
      }
    }
    return s
  }
  if (n < 10000) return fourDigit(n)
  // 5 位数：万位部分 + 余数（10500 → 一万零五百）
  const w = Math.floor(n / 10000)
  const r = n % 10000
  const head = numToCn(w) + '万'
  if (r === 0) return head
  if (r < 1000) return head + '零' + fourDigit(r)
  return head + fourDigit(r)
}

/** 随机生成一道数字认读题：2~5 位随机数，答它的中文读法 */
export function generateNumber(level: Level): Question {
  const digits = randomInt(2, 5)
  const min = 10 ** (digits - 1)
  const max = 10 ** digits - 1
  const n = randomInt(min, max)
  const answer = numToCn(n)

  // 干扰项：改动其中某几位数字，读法不同即可
  const distractors: string[] = []
  let guard = 0
  while (distractors.length < 3 && guard < 60) {
    guard++
    const mutated = mutateNumber(n, min, max)
    const reading = numToCn(mutated)
    if (reading !== answer && !distractors.includes(reading)) distractors.push(reading)
  }

  const options = shuffle([answer, ...distractors])

  return {
    id: `number-${level}-${Date.now()}-${randomInt(100, 999)}`,
    type: 'number',
    level,
    stem: '这个数字怎么读？',
    display: String(n),
    options,
    answer,
    hint: `${n} 读作「${answer}」`,
    audio: answer,
    source: 'generated',
  }
}

/** 对数字做少量变异，保证位数不变且不等于原数 */
function mutateNumber(n: number, min: number, max: number): number {
  for (let attempt = 0; attempt < 30; attempt++) {
    const str = String(n).split('')
    const changes = randomInt(1, Math.min(2, str.length))
    for (let i = 0; i < changes; i++) {
      const pos = randomInt(0, str.length - 1)
      str[pos] = String(randomInt(0, 9))
    }
    const value = Number(str.join(''))
    if (value >= min && value <= max && value !== n) return value
  }
  // 兜底：直接偏移
  return n >= max - 10 ? n - randomInt(1, 9) : n + randomInt(1, 9)
}

export function generateArithmetic(level: Level, range: MathRange = 10): Question {
  const max = range
  const isAddition = Math.random() < 0.5
  let a: number, b: number, answer: number, display: string

  if (isAddition) {
    a = randomInt(1, max - 1)
    b = randomInt(1, max - a)
    answer = a + b
    display = `${a} + ${b} = ?`
  } else {
    a = randomInt(2, max)
    b = randomInt(1, a)
    answer = a - b
    display = `${a} - ${b} = ?`
  }

  const offsets = shuffle([1, -1, 2, -2, 3, -3, 10, -10])
  const distractors: number[] = []
  for (const o of offsets) {
    const candidate = answer + o
    if (candidate >= 0 && candidate <= max * 2 && candidate !== answer && !distractors.includes(candidate)) {
      distractors.push(candidate)
    }
    if (distractors.length >= 3) break
  }
  while (distractors.length < 3) {
    const candidate = randomInt(0, max)
    if (candidate !== answer && !distractors.includes(candidate)) distractors.push(candidate)
  }

  const options = shuffle([answer, ...distractors.slice(0, 3)]).map(String)

  return {
    id: `arithmetic-${level}-${Date.now()}-${randomInt(100, 999)}`,
    type: 'arithmetic',
    level,
    stem: '算一算，答案是多少？',
    display,
    options,
    answer: String(answer),
    hint: `${isAddition ? '加法' : '减法'}，结果是 ${answer}`,
    audio: display.replace('?', '几'),
    source: 'generated',
  }
}
