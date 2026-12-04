import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const source = JSON.parse(readFileSync(resolve(__dirname, 'source/bank-source.json'), 'utf8'))
const pictureSource = JSON.parse(readFileSync(resolve(__dirname, 'source/picture-words.json'), 'utf8'))
const sentenceSource = JSON.parse(readFileSync(resolve(__dirname, 'source/sentence-words.json'), 'utf8'))

function seededRandom(seed) {
  let t = seed >>> 0
  return function () {
    t += 0x6D2B79F5
    let x = t
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleWithSeed(items, seed) {
  const arr = [...items]
  const rand = seededRandom(seed)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function makeQuestion({ index, type, level, stem, display, answer, distractors, audio, hint = '', pictureOptions = false, wordMeaning = '', optionImageMap = null, id }) {
  const pool = shuffleWithSeed([answer, ...distractors.slice(0, 3)], index * 2654435761 + answer.length * 97)
  const images = optionImageMap ? pool.map((opt) => optionImageMap[opt] || '') : null
  return {
    id: id || `${type}-${level}-${String(index).padStart(3, '0')}`,
    type,
    level,
    stem,
    display,
    options: pool,
    answer,
    hint,
    audio: audio || answer,
    ...(pictureOptions ? { pictureOptions: true } : {}),
    ...(wordMeaning ? { wordMeaning } : {}),
    ...(images ? { optionImages: images } : {}),
  }
}

const DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
function numToChinese(n) {
  if (n < 10) return DIGITS[n]
  if (n === 10) return '十'
  if (n < 20) return `十${DIGITS[n % 10]}`
  const tens = Math.floor(n / 10)
  const ones = n % 10
  if (ones === 0) return `${DIGITS[tens]}十`
  return `${DIGITS[tens]}十${DIGITS[ones]}`
}

const bank = []

for (const [level, entries] of Object.entries(source.hanzi)) {
  const meanings = entries.map(([char]) => char)
  const sounds = entries.map(([, pinyin]) => pinyin)
  entries.forEach(([char, pinyin], i) => {
    bank.push(makeQuestion({
      index: i, type: 'hanzi', level,
      stem: '这个字读什么？', display: char,
      answer: pinyin, distractors: sounds.filter((s) => s !== pinyin),
      audio: char, hint: `“${char}”的读音`,
    }))
    bank.push(makeQuestion({
      index: i + 1000, type: 'pinyin', level,
      stem: '这个读音是哪个字？', display: pinyin,
      answer: char, distractors: meanings.filter((c) => c !== char),
      audio: char, hint: `读音 ${pinyin}`,
    }))
  })
}

for (const [level, entries] of Object.entries(source.english)) {
  if (level === 'kg') continue // 幼儿园用下方的听音选图题，不生成文字题
  const answers = entries.map(([, meaning]) => meaning)
  entries.forEach(([word, meaning], i) => {
    bank.push(makeQuestion({
      index: i, type: 'english', level,
      stem: '这个词是什么意思？', display: word,
      answer: meaning, distractors: answers.filter((m) => m !== meaning),
      audio: word, hint: word,
    }))
  })
}

// 幼儿园英语：看英文选中文（大号英文单词 + 语音朗读，四个「图片+中文」选项，认字又认词）
const picEntries = pictureSource.english
const meanings = picEntries.map(([, meaning]) => meaning)
const meaningToEmoji = Object.fromEntries(picEntries.map(([, meaning, emoji]) => [meaning, emoji]))
picEntries.forEach(([word, meaning], i) => {
  bank.push(makeQuestion({
    id: `english-kg-word-${String(i).padStart(3, '0')}`,
    index: i + 2000, type: 'english', level: 'kg',
    stem: '听一听，选出正确的中文',
    display: word,
    answer: meaning,
    distractors: meanings.filter((m) => m !== meaning),
    audio: word,
    hint: `${word} = ${meaning}`,
    optionImageMap: meaningToEmoji,
  }))
})

// 英语短句：看英文短句选中文，选项带核心词图片。按难度控制词汇量。
const LEVEL_WORD_LIMIT = { kg: 12, g1: 24, g2: 37, g3: 37 }
const LEVEL_VERB_LIMIT = { kg: 6, g1: 10, g2: 15, g3: 15 }

function fillPattern(pattern, word) {
  if (pattern.key === 'can') {
    return { en: pattern.en.replace('{v}', word[0]), zh: pattern.zh.replace('{z}', word[1]), emoji: word[2] }
  }
  const [singular, plural, article, zh, emoji] = word
  return {
    en: pattern.en.replace('{p}', plural).replace('{a}', article).replace('{s}', singular),
    zh: pattern.zh.replace('{z}', zh),
    emoji,
  }
}

for (const [level, limit] of Object.entries(LEVEL_WORD_LIMIT)) {
  const nouns = sentenceSource.nouns.slice(0, limit)
  const verbs = sentenceSource.verbs.slice(0, LEVEL_VERB_LIMIT[level])
  const byPattern = {}
  sentenceSource.patterns.forEach((pattern) => {
    const words = pattern.key === 'can' ? verbs : nouns
    byPattern[pattern.key] = words.map((w) => fillPattern(pattern, w))
  })
  const allItems = Object.values(byPattern).flat()
  const imageMap = Object.fromEntries(allItems.map((p) => [p.zh, p.emoji]))

  Object.entries(byPattern).forEach(([key, items]) => {
    items.forEach((item, i) => {
      // 干扰项优先同句式不同宾语，孩子必须听懂宾语才选得对
      const samePattern = items.filter((x) => x.zh !== item.zh).map((x) => x.zh)
      const otherPattern = allItems.filter((x) => x.zh !== item.zh && samePattern.indexOf(x.zh) < 0).map((x) => x.zh)
      const picked = [
        ...shuffleWithSeed(samePattern, i * 2654435761 + item.zh.length * 131).slice(0, 2),
        ...shuffleWithSeed(otherPattern, i * 7919 + item.zh.length).slice(0, 1),
      ]
      bank.push(makeQuestion({
        id: `sentence-${level}-${key}-${String(i).padStart(3, '0')}`,
        index: i * 17 + key.length * 100 + (level === 'kg' ? 3000 : level === 'g1' ? 4000 : level === 'g2' ? 5000 : 6000),
        type: 'sentence', level,
        stem: '听一听，选出正确的中文',
        display: item.en,
        answer: item.zh,
        distractors: picked,
        audio: item.en,
        hint: `${item.en} = ${item.zh}`,
        optionImageMap: imageMap,
      }))
    })
  })
}

for (const [level, entries] of Object.entries(source.numbers)) {
  const answers = entries.map(numToChinese)
  entries.forEach((n, i) => {
    bank.push(makeQuestion({
      index: i, type: 'number', level,
      stem: '这个数字怎么读？', display: String(n),
      answer: numToChinese(n), distractors: answers.filter((a) => a !== numToChinese(n)),
      audio: numToChinese(n), hint: `数字 ${n}`,
    }))
  })
}

const outDir = resolve(root, 'src/data')
mkdirSync(outDir, { recursive: true })
writeFileSync(resolve(outDir, 'generated.json'), JSON.stringify(bank, null, 2))

const counts = bank.reduce((acc, q) => {
  acc[q.type] = (acc[q.type] || 0) + 1
  return acc
}, {})
console.log('题库生成完成:', counts, '总计', bank.length, '题')
