import styles from './LanguageBar.module.css'

export default function LanguageBar({ language, percentage, color, delay }) {
  const percentText = `${percentage}%`

  return (
    <div className={styles.row}>
      <div className={styles.name}>{language}</div>
      <div className={styles.track}>
        <div
          className={styles.fill}
          style={{
            '--bar-width': percentText,
            '--bar-color': color,
            '--bar-delay': `${delay}ms`,
          }}
        ></div>
      </div>
      <div className={styles.percent}>{percentText}</div>
    </div>
  )
}
