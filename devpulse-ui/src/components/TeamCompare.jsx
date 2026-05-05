import { useState } from 'react'
import styles from './TeamCompare.module.css'
import { fetchComparison } from '../api'

export default function TeamCompare({ initialLeft }) {
  const [left, setLeft] = useState(initialLeft || '')
  const [right, setRight] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleCompare = async () => {
    if (!left.trim() || !right.trim()) return
    setError('')
    setIsLoading(true)

    try {
      const data = await fetchComparison(left.trim(), right.trim())
      setResult(data)
    } catch (err) {
      setError(err?.detail || err?.message || 'Comparison failed')
      setResult(null)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={styles.section}>
      <div className={styles.sectionLabel}>TEAM COMPARISON</div>
      <div className={styles.controls}>
        <input
          className={styles.input}
          value={left}
          onChange={(event) => setLeft(event.target.value)}
          placeholder="Username A"
        />
        <input
          className={styles.input}
          value={right}
          onChange={(event) => setRight(event.target.value)}
          placeholder="Username B"
        />
        <button className={styles.button} type="button" onClick={handleCompare}>
          Compare
        </button>
      </div>
      {error ? <div className={styles.error}>{error}</div> : null}

      {isLoading ? <div className={styles.loading}>Comparing...</div> : null}

      {result ? (
        <div className={styles.resultGrid}>
          {[result.left, result.right].map((user) => (
            <div key={user.username} className={styles.card}>
              <div className={styles.username}>{user.username}</div>
              <div className={styles.metric}>
                <span>Current streak</span>
                <span className={styles.value}>{user.current_streak}</span>
              </div>
              <div className={styles.metric}>
                <span>Max streak</span>
                <span className={styles.value}>{user.max_streak}</span>
              </div>
              <div className={styles.metric}>
                <span>Top language</span>
                <span className={styles.value}>{user.top_language || '—'}</span>
              </div>
              <div className={styles.metric}>
                <span>Most active day</span>
                <span className={styles.value}>{user.most_active_day || '—'}</span>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
