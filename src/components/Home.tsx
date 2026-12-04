import { useState } from 'react'
import { LEVELS, SUBJECTS, subjectOf, typeLabel, type Level, type QuestionType, type Subject } from '../types'
import type { Settings, MathRange } from '../engine/storage'
import { getBankStats } from '../engine/quiz'

interface Props {
  settings: Settings
  onChange: (settings: Settings) => void
  onStart: (reviewMode?: boolean) => void
  onParent: () => void
}

const RANGES: MathRange[] = [10, 20, 30, 50, 100]

export default function Home({ settings, onChange, onStart, onParent }: Props) {
  const stats = getBankStats()
  const [openSubject, setOpenSubject] = useState<Subject | null>(null)

  const activeSubject = subjectOf(settings.type)

  function pickType(subject: Subject, type: QuestionType) {
    onChange({ ...settings, type })
    // 数学弹窗里选完加减法后停留，方便继续调范围；其他情况直接关闭
    if (subject === 'math' && type === 'arithmetic') return
    setOpenSubject(null)
  }

  return (
    <div className="screen home-screen">
      <header className="home-header">
        <div className="brand-mark">点</div>
        <div>
          <h1>点一点</h1>
          <p className="subtitle">每天练一练，进步一点点</p>
        </div>
      </header>

      <section className="panel">
        <h2 className="section-title">选难度</h2>
        <div className="chip-grid">
          {LEVELS.map((l) => (
            <button
              key={l.value}
              className={`chip ${settings.level === l.value ? 'selected' : ''}`}
              onClick={() => onChange({ ...settings, level: l.value as Level })}
            >
              {l.label}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2 className="section-title">练什么</h2>
        <div className="subject-grid">
          {SUBJECTS.map((s) => (
            <button
              key={s.key}
              className={`subject-card ${activeSubject === s.key ? 'selected' : ''}`}
              onClick={() => setOpenSubject(s.key)}
            >
              <span className="subject-icon">{s.icon}</span>
              <span className="subject-name">{s.label}</span>
              <span className="subject-current">{activeSubject === s.key ? typeLabel(settings.type) : '点击选择'}</span>
            </button>
          ))}
        </div>
      </section>

      <button className="primary-btn start-btn" onClick={() => onStart(false)}>
        开始练习
      </button>
      <button className="secondary-btn" onClick={() => onStart(true)}>
        复习错题
      </button>

      <footer className="home-footer">
        <span>题库共 {stats.total} 题</span>
        <button className="link-btn" onClick={onParent}>家长设置</button>
      </footer>

      {openSubject && (
        <div className="modal-mask" onClick={() => setOpenSubject(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">
              {SUBJECTS.find((s) => s.key === openSubject)?.label} · 选一种练法
            </h3>
            <div className="chip-grid">
              {SUBJECTS.find((s) => s.key === openSubject)?.types.map((t) => (
                <button
                  key={t.value}
                  className={`chip ${settings.type === t.value ? 'selected' : ''}`}
                  onClick={() => pickType(openSubject, t.value as QuestionType)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {openSubject === 'math' && settings.type === 'arithmetic' && (
              <div className="modal-range">
                <p className="modal-range-title">加减法范围</p>
                <div className="chip-grid">
                  {RANGES.map((r) => (
                    <button
                      key={r}
                      className={`chip ${settings.mathRange === r ? 'selected' : ''}`}
                      onClick={() => onChange({ ...settings, mathRange: r })}
                    >
                      {r} 以内
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button className="modal-done" onClick={() => setOpenSubject(null)}>
              好了，去练习
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
