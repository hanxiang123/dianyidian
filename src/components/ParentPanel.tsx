import { useState } from 'react'
import { LEVELS, TYPES, type Level, type QuestionType, type Question } from '../types'
import { getCustomQuestions, addCustomQuestion, removeCustomQuestion, clearHistory, resetAll } from '../engine/storage'
import { getBankStats } from '../engine/quiz'

interface Props {
  onClose: () => void
}

export default function ParentPanel({ onClose }: Props) {
  const stats = getBankStats()
  const custom = getCustomQuestions()
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({
    type: 'hanzi' as QuestionType,
    level: 'kg' as Level,
    stem: '这个字读什么？',
    display: '',
    optionA: '', optionB: '', optionC: '', optionD: '',
    answer: 'A',
  })
  const [saved, setSaved] = useState(false)

  function handleSave() {
    const options = [form.optionA, form.optionB, form.optionC, form.optionD].filter(Boolean)
    const answerIndex = { A: 0, B: 1, C: 2, D: 3 }[form.answer as 'A' | 'B' | 'C' | 'D']
    const question: Question = {
      id: `custom-${Date.now()}`,
      type: form.type,
      level: form.level,
      stem: form.stem,
      display: form.display,
      options,
      answer: options[answerIndex] || form.optionA,
      hint: '',
      audio: form.display,
      source: 'custom',
    }
    addCustomQuestion(question)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
    setShowAdd(false)
    setForm({ ...form, display: '', optionA: '', optionB: '', optionC: '', optionD: '' })
  }

  return (
    <div className="screen parent-screen">
      <header className="parent-header">
        <button className="icon-btn" onClick={onClose}>←</button>
        <h1>家长设置</h1>
      </header>

      <section className="panel">
        <h2 className="section-title">题库概况</h2>
        <div className="stats-grid">
          <div className="stat-item"><span className="stat-num">{stats.total}</span><span>内置题</span></div>
          <div className="stat-item"><span className="stat-num">{stats.custom}</span><span>自建题</span></div>
        </div>
        <p className="hint-text">自建题会优先出现，适合把孩子反复做错的题单独录进来。</p>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <h2 className="section-title">自建题目</h2>
          <button className="small-btn" onClick={() => setShowAdd(!showAdd)}>{showAdd ? '取消' : '+ 添加'}</button>
        </div>

        {showAdd && (
          <div className="add-form">
            <label>类型
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as QuestionType })}>
                {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </label>
            <label>难度
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value as Level })}>
                {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </label>
            <label>题干
              <input value={form.stem} onChange={(e) => setForm({ ...form, stem: e.target.value })} />
            </label>
            <label>题目内容（大字显示）
              <input value={form.display} onChange={(e) => setForm({ ...form, display: e.target.value })} placeholder="如：大 / apple / 3+4" />
            </label>
            <div className="option-inputs">
              {(['A', 'B', 'C', 'D'] as const).map((letter) => (
                <label key={letter}>{letter}
                  <input
                    value={form[`option${letter}` as keyof typeof form] as string}
                    onChange={(e) => setForm({ ...form, [`option${letter}`]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <label>正确答案
              <select value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })}>
                {(['A', 'B', 'C', 'D'] as const).map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </label>
            <button className="primary-btn" onClick={handleSave}>保存题目</button>
            {saved && <p className="saved-msg">已保存</p>}
          </div>
        )}

        {custom.length === 0 ? (
          <p className="hint-text">还没有自建题目。</p>
        ) : (
          <div className="custom-list">
            {custom.map((q) => (
              <div className="custom-item" key={q.id}>
                <span>{q.display}</span>
                <button
                  className="delete-btn"
                  onClick={() => { removeCustomQuestion(q.id); window.location.reload() }}
                >
                  删除
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="panel">
        <h2 className="section-title">数据管理</h2>
        <div className="danger-zone">
          <button className="secondary-btn" onClick={() => { if (confirm('清空所有答题记录？')) clearHistory() }}>
            清空答题记录
          </button>
          <button className="danger-btn" onClick={() => { if (confirm('重置全部数据？自建题和记录都会删除，无法恢复。')) { resetAll(); window.location.reload() } }}>
            重置全部数据
          </button>
        </div>
      </section>
    </div>
  )
}
