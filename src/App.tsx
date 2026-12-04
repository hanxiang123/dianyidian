import { useState } from 'react'
import Home from './components/Home'
import Quiz, { type SessionStats } from './components/Quiz'
import Result from './components/Result'
import ParentPanel from './components/ParentPanel'
import { getSettings, saveSettings, type Settings } from './engine/storage'

type Screen = 'home' | 'quiz' | 'result' | 'parent'

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [settings, setSettings] = useState<Settings>(getSettings())
  const [reviewMode, setReviewMode] = useState(false)
  const [lastStats, setLastStats] = useState<SessionStats>({ total: 0, correct: 0, level: 'kg' })

  function handleChangeSettings(next: Settings) {
    setSettings(next)
    saveSettings(next)
  }

  function handleStart(review: boolean) {
    setReviewMode(review)
    setScreen('quiz')
  }

  function handleQuizExit(stats: SessionStats) {
    setLastStats(stats)
    setScreen('result')
  }

  return (
    <div className="app">
      {screen === 'home' && (
        <Home
          settings={settings}
          onChange={handleChangeSettings}
          onStart={handleStart}
          onParent={() => setScreen('parent')}
        />
      )}
      {screen === 'quiz' && (
        <Quiz
          key={`${settings.level}-${settings.type}-${reviewMode}`}
          settings={settings}
          reviewMode={reviewMode}
          onExit={handleQuizExit}
        />
      )}
      {screen === 'result' && (
        <Result
          stats={lastStats}
          onAgain={() => setScreen('quiz')}
          onHome={() => setScreen('home')}
        />
      )}
      {screen === 'parent' && <ParentPanel onClose={() => setScreen('home')} />}
    </div>
  )
}
