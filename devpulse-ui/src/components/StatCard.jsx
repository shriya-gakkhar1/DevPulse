import styles from './StatCard.module.css'

export default function StatCard({ label, value, unit, highlight, muted }) {
  const valueClass = [
    styles.value,
    highlight ? styles.highlight : '',
    muted ? styles.muted : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={styles.card}>
      <div className={styles.label}>{label}</div>
      <div className={valueClass}>{value}</div>
      <div className={styles.unit}>{unit}</div>
    </div>
  )
}
