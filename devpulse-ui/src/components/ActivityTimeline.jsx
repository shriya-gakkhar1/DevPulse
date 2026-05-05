import { useMemo, useState } from 'react'
import styles from './ActivityTimeline.module.css'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'push', label: 'PushEvent' },
  { key: 'pull', label: 'PullRequestEvent' },
  { key: 'issue', label: 'IssuesEvent' },
]

const formatDate = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ActivityTimeline({ events }) {
  const [filter, setFilter] = useState('all')

  const filtered = useMemo(() => {
    if (filter === 'all') return events
    if (filter === 'push') return events.filter((item) => item.type === 'PushEvent')
    if (filter === 'pull') return events.filter((item) => item.type === 'PullRequestEvent')
    if (filter === 'issue') return events.filter((item) => item.type === 'IssuesEvent')
    return events
  }, [events, filter])

  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionLabel}>RECENT ACTIVITY</div>
        <div className={styles.filters}>
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`${styles.filterButton} ${filter === item.key ? styles.active : ''}`}
              onClick={() => setFilter(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.timeline}>
        {filtered.length === 0 ? (
          <div className={styles.empty}>No matching events.</div>
        ) : (
          filtered.map((item, index) => (
            <div className={styles.row} key={`${item.createdAt}-${index}`}>
              <div className={styles.dot}></div>
              <div className={styles.eventContent}>
                <div className={styles.eventType}>{item.type || 'Activity'}</div>
                <div className={styles.repo}>{item.repo || 'Unknown repo'}</div>
              </div>
              <div className={styles.time}>{formatDate(item.createdAt)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
