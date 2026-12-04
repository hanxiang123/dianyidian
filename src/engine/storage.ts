import type { AnswerRecord, Question, Level, QuestionType } from '../types'

const CUSTOM_KEY = 'dian-custom-bank'
const HISTORY_KEY = 'dian-history'
const SETTINGS_KEY = 'dian-settings'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or unavailable — silently continue
  }
}

export function getCustomQuestions(): Question[] {
  return read<Question[]>(CUSTOM_KEY, [])
}

export function addCustomQuestion(q: Question) {
  const list = getCustomQuestions()
  list.push({ ...q, source: 'custom' })
  write(CUSTOM_KEY, list)
}

export function removeCustomQuestion(id: string) {
  write(CUSTOM_KEY, getCustomQuestions().filter((q) => q.id !== id))
}

export function importCustomQuestions(questions: Question[]) {
  write(CUSTOM_KEY, questions.map((q) => ({ ...q, source: 'custom' as const })))
}

export function getHistory(): AnswerRecord[] {
  return read<AnswerRecord[]>(HISTORY_KEY, [])
}

export function recordAnswer(record: AnswerRecord) {
  const history = getHistory()
  history.push(record)
  if (history.length > 500) history.splice(0, history.length - 500)
  write(HISTORY_KEY, history)
}

export function getWrongQuestions(): Question[] {
  const seen = new Set<string>()
  const wrong: Question[] = []
  getHistory()
    .slice()
    .reverse()
    .forEach((r) => {
      if (!r.correct && !seen.has(r.questionId)) {
        seen.add(r.questionId)
        wrong.push(r.question)
      }
    })
  return wrong
}

export function clearHistory() {
  write(HISTORY_KEY, [])
}

export type MathRange = 10 | 20 | 30 | 50 | 100

export interface Settings {
  level: Level
  type: QuestionType
  mathRange: MathRange
}

const VALID_TYPES: QuestionType[] = ['hanzi', 'pinyin', 'english', 'sentence', 'number', 'arithmetic']

export const defaultSettings: Settings = { level: 'kg', type: 'hanzi', mathRange: 10 }

export function getSettings(): Settings {
  const loaded = { ...defaultSettings, ...read<Partial<Settings>>(SETTINGS_KEY, {}) }
  const validRanges: MathRange[] = [10, 20, 30, 50, 100]
  if (!validRanges.includes(loaded.mathRange)) loaded.mathRange = 10
  // 兼容旧版本的 'all' 或无效值
  const t = loaded.type as QuestionType | 'all'
  if (!VALID_TYPES.includes(t as QuestionType)) loaded.type = defaultSettings.type
  return loaded
}

export function saveSettings(settings: Settings) {
  write(SETTINGS_KEY, settings)
}

export function resetAll() {
  localStorage.removeItem(CUSTOM_KEY)
  localStorage.removeItem(HISTORY_KEY)
  localStorage.removeItem(SETTINGS_KEY)
}
