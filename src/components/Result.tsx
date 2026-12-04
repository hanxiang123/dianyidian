import type { SessionStats } from './Quiz'

interface Props {
  stats: SessionStats
  onAgain: () => void
  onHome: () => void
}

export default function Result({ stats, onAgain, onHome }: Props) {
  const rate = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0
  const emoji = rate >= 90 ? '🏆' : rate >= 60 ? '👍' : '💪'

  return (
    <div className="screen result-screen">
      <div className="result-card">
        <div className="result-emoji">{emoji}</div>
        <h1>这一轮完成啦</h1>
        <div className="result-score">
          <span className="score-number">{rate}%</span>
          <span className="score-label">正确率</span>
        </div>
        <div className="result-detail">
          共 {stats.total} 题，答对 {stats.correct} 题
        </div>
        <button className="primary-btn" onClick={onAgain}>再来一轮</button>
        <button className="secondary-btn" onClick={onHome}>回到首页</button>
      </div>
    </div>
  )
}
