import styles from './RepoSignals.module.css'

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function RepoSignals({ repos }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionLabel}>REPO QUALITY SIGNALS</div>
      <div className={styles.table}>
        <div className={styles.head}>Repository</div>
        <div className={styles.head}>Language</div>
        <div className={styles.head}>Stars</div>
        <div className={styles.head}>Forks</div>
        <div className={styles.head}>Updated</div>

        {repos.length === 0 ? (
          <div className={styles.empty}>No repos available.</div>
        ) : (
          repos.map((repo) => (
            <div className={styles.row} key={repo.name}>
              <div className={styles.cellStrong}>{repo.name}</div>
              <div className={styles.cellMuted}>{repo.language || '—'}</div>
              <div className={styles.cellMono}>{repo.stars}</div>
              <div className={styles.cellMono}>{repo.forks}</div>
              <div className={styles.cellMuted}>{formatDate(repo.updatedAt)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
