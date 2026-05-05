import styles from './Loader.module.css'

export default function Loader({ username }) {
  const display = username || 'loading'

  return (
    <div className={styles.container}>
      <div className={styles.heading}>
        <span className={styles.mono}>{display}</span>
        <span className={styles.cursor} aria-hidden="true">▋</span>
      </div>
      <div className={styles.subheading}>Fetching activity data</div>
      <div className={styles.scanTrack}>
        <div className={styles.scanLine}></div>
      </div>
    </div>
  )
}
