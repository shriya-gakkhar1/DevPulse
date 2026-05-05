import styles from './LanguageTrends.module.css'
import LanguageBar from './LanguageBar'

const ACCENT_COLORS = ['#7c6aff', '#6affd4', '#6ab0ff', '#ffd96a']

const renderList = (items, title) => (
  <div className={styles.trendColumn}>
    <div className={styles.trendTitle}>{title}</div>
    {items.length === 0 ? (
      <div className={styles.empty}>No recent updates.</div>
    ) : (
      items.map((item, index) => (
        <LanguageBar
          key={`${title}-${item.name}-${index}`}
          language={item.name}
          percentage={item.percentage}
          color={ACCENT_COLORS[index % ACCENT_COLORS.length]}
          delay={index * 80}
        />
      ))
    )}
  </div>
)

export default function LanguageTrends({ trends }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionLabel}>LANGUAGE TRENDS</div>
      <div className={styles.trendGrid}>
        {renderList(trends.last30, 'Last 30 days')}
        {renderList(trends.last90, 'Last 90 days')}
      </div>
    </div>
  )
}
