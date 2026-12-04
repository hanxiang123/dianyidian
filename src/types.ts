export type Level = 'kg' | 'g1' | 'g2' | 'g3'

export type QuestionType = 'hanzi' | 'pinyin' | 'english' | 'sentence' | 'number' | 'arithmetic'

export interface Question {
  id: string
  type: QuestionType
  level: Level
  stem: string
  display: string
  options: string[]
  answer: string
  hint: string
  audio: string
  source?: 'custom' | 'builtin' | 'generated'
  /** 选项以图片（emoji）呈现，用于不识字的孩子 */
  pictureOptions?: boolean
  /** 看图识字题的中文释义，与英文单词一起显示 */
  wordMeaning?: string
  /** 与 options 一一对应的图片，选项同时显示图片+文字 */
  optionImages?: string[]
}

export interface AnswerRecord {
  questionId: string
  correct: boolean
  timestamp: number
  question: Question
}

export const LEVELS: { value: Level; label: string }[] = [
  { value: 'kg', label: '幼儿园' },
  { value: 'g1', label: '一年级' },
  { value: 'g2', label: '二年级' },
  { value: 'g3', label: '三年级' },
]

/** 学科：语文 / 数学 / 英语，每个学科下再选具体题型 */
export type Subject = 'chinese' | 'math' | 'english'

export interface SubjectDef {
  key: Subject
  label: string
  icon: string
  types: { value: QuestionType; label: string }[]
}

export const SUBJECTS: SubjectDef[] = [
  {
    key: 'chinese',
    label: '语文',
    icon: '文',
    types: [
      { value: 'hanzi', label: '汉字' },
      { value: 'pinyin', label: '拼音' },
    ],
  },
  {
    key: 'math',
    label: '数学',
    icon: '算',
    types: [
      { value: 'number', label: '数字' },
      { value: 'arithmetic', label: '加减法' },
    ],
  },
  {
    key: 'english',
    label: '英语',
    icon: 'A',
    types: [
      { value: 'english', label: '单词' },
      { value: 'sentence', label: '短句' },
    ],
  },
]

/** 全部题型平铺列表（家长面板录题用） */
export const TYPES: { value: QuestionType; label: string; icon: string }[] = [
  { value: 'hanzi', label: '汉字', icon: '字' },
  { value: 'pinyin', label: '拼音', icon: '拼' },
  { value: 'english', label: '单词', icon: 'A' },
  { value: 'sentence', label: '短句', icon: '句' },
  { value: 'number', label: '数字', icon: '0' },
  { value: 'arithmetic', label: '加减法', icon: '+' },
]

export function subjectOf(type: QuestionType): Subject {
  const s = SUBJECTS.find((s) => s.types.some((t) => t.value === type))
  return s ? s.key : 'chinese'
}

export function typeLabel(type: QuestionType): string {
  for (const s of SUBJECTS) {
    const t = s.types.find((t) => t.value === type)
    if (t) return t.label
  }
  return '汉字'
}
