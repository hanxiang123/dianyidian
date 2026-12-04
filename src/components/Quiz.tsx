import { useEffect, useState, useRef } from 'react'
import type { Question, Level, QuestionType } from '../types'
import type { Settings } from '../engine/storage'
import type { AnswerRecord } from '../types'
import { pickQuestion } from '../engine/quiz'
import { recordAnswer } from '../engine/storage'
import { useSpeech } from '../hooks/useSpeech'

interface Props {
  settings: Settings
  reviewMode: boolean
  onExit: (stats: SessionStats) => void
}

export interface SessionStats {
  total: number
  correct: number
  level: Level
}

export default function Quiz({ settings, reviewMode, onExit }: Props) {
  const [level, setLevel] = useState<Level>(settings.level)
  const [current, setCurrent] = useState<Question>(() =>
    pickQuestion(settings.level, settings.type, [], reviewMode, settings.mathRange),
  )
  const [selected, setSelected] = useState<string | null>(null)
  const [answered, setAnswered] = useState(false)
  const [total, setTotal] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [streakWrong, setStreakWrong] = useState(0)
  const [recentIds, setRecentIds] = useState<string[]>([])
  const { speak } = useSpeech()

  const autoSpeak = useRef(true)

  useEffect(() => {
    if (autoSpeak.current) {
      const timer = setTimeout(() => {
        speak(current.audio, current.type === 'english' || current.type === 'sentence' ? 'en-US' : 'zh-CN')
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [current, speak])

  function handleAnswer(option: string) {
    if (answered) return
    setSelected(option)
    setAnswered(true)
    const correct = option === current.answer
    const record: AnswerRecord = {
      questionId: current.id,
      correct,
      timestamp: Date.now(),
      question: current,
    }
    recordAnswer(record)

    speak(current.audio, current.type === 'english' || current.type === 'sentence' ? 'en-US' : 'zh-CN')

    setTotal((t) => t + 1)
    if (correct) {
      setCorrectCount((c) => c + 1)
      setStreakWrong(0)
    } else {
      const nextStreak = streakWrong + 1
      setStreakWrong(nextStreak)
      if (nextStreak >= 3) {
        const levels: Level[] = ['kg', 'g1', 'g2', 'g3']
        const idx = levels.indexOf(level)
        if (idx > 0) setLevel(levels[idx - 1])
        setStreakWrong(0)
      }
    }
  }

  function handleNext() {
    const next = pickQuestion(level, settings.type, [...recentIds, current.id], reviewMode, settings.mathRange)
    setRecentIds((r) => [...r, current.id].slice(-20))
    setCurrent(next)
    setSelected(null)
    setAnswered(false)
  }

  return (
    <div className="screen quiz-screen">
      <div className="quiz-top">
        <button className="icon-btn" onClick={() => onExit({ total, correct: correctCount, level })} aria-label="退出">
          ✕
        </button>
        <div className="progress-text">
          第 {total + 1} 题 · 答对 {correctCount}
        </div>
        <div className="level-badge">{level === 'kg' ? '幼儿园' : level === 'g1' ? '一年级' : level === 'g2' ? '二年级' : '三年级'}</div>
      </div>

      <div className="question-card">
        <p className="question-stem">{current.stem}</p>
        {current.type === 'english' || current.type === 'sentence' ? (
          <div className={`english-word-row ${current.type === 'sentence' ? 'sentence-row' : ''}`}>
            <span className={current.type === 'sentence' ? 'english-word sentence-text' : 'english-word'}>{current.display}</span>
            <button
              className="inline-speaker"
              onClick={() => speak(current.audio, 'en-US')}
              aria-label="朗读单词"
            >
              🔊
            </button>
          </div>
        ) : (
          <>
            <div className="question-display">{current.display}</div>
            <button
              className="speak-btn"
              onClick={() => speak(current.audio, current.type === 'english' || current.type === 'sentence' ? 'en-US' : 'zh-CN')}
              aria-label="朗读题目"
            >
              🔊 听一听
            </button>
          </>
        )}
      </div>

      <div className={`options-grid ${current.optionImages ? 'image-options' : ''}`}>
        {current.options.map((option, idx) => {
          let cls = current.optionImages ? 'option-btn image-option' : 'option-btn'
          if (answered) {
            if (option === current.answer) cls += ' correct'
            else if (option === selected) cls += ' wrong'
            else cls += ' dimmed'
          }
          return (
            <button key={idx} className={cls} onClick={() => handleAnswer(option)} disabled={answered}>
              {current.optionImages ? (
                <span className="option-image-text">
                  <span className="option-emoji">{current.optionImages[idx]}</span>
                  <span className="option-text">{option}</span>
                </span>
              ) : (
                <>
                  <span className="option-label">{String.fromCharCode(65 + idx)}</span>
                  <span>{option}</span>
                </>
              )}
            </button>
          )
        })}
      </div>

      {answered && (
        <div className={`feedback ${selected === current.answer ? 'feedback-ok' : 'feedback-no'}`}>
          <div className="feedback-text">
            {selected === current.answer ? '答对啦！真棒 🎉' : `答错了，正确答案是「${current.hint || current.answer}」`}
          </div>
          <button className="primary-btn next-btn" onClick={handleNext}>
            下一题 →
          </button>
        </div>
      )}
    </div>
  )
}
