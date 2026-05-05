import styles from './Heatmap.module.css'

const getIntensity = (count) => {
  if (count === 0) return 0
  if (count <= 1) return 1
  if (count <= 3) return 2
  if (count <= 6) return 3
  return 4
}

export default function Heatmap({ days }) {
  const columns = []
  for (let i = 0; i < days.length; i += 7) {
    columns.push(days.slice(i, i + 7))
  }

  return (
    <div className={styles.section}>
      <div className={styles.sectionLabel}>ACTIVITY HEATMAP</div>
      <div className={styles.grid}>
        {columns.map((column, colIndex) => (
          <div className={styles.column} key={`col-${colIndex}`}>
            {column.map((day, rowIndex) => (
              <div
                key={`${day.date}-${rowIndex}`}
                className={`${styles.cell} ${styles[`lvl${getIntensity(day.count)}`]}`}
                data-tooltip={`${day.date}: ${day.count} events`}
                data-row={rowIndex}
                tabIndex={0}
                role="button"
                aria-label={`${day.date}: ${day.count} events`}
              ></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
