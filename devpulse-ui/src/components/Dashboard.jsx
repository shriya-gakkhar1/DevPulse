import styles from './Dashboard.module.css'
import StatCard from './StatCard'
import LanguageBar from './LanguageBar'
import ActivityTimeline from './ActivityTimeline'
import Heatmap from './Heatmap'
import LanguageTrends from './LanguageTrends'
import RepoSignals from './RepoSignals'
import TeamCompare from './TeamCompare'

const ACCENT_COLORS = ['#7c6aff', '#6affd4', '#6ab0ff', '#ffd96a']

const getDocsUrl = () => {
  const base = import.meta.env.VITE_API_BASE_URL
  const normalized = base ? base.replace(/\/$/, '') : 'http://127.0.0.1:8000'
  return `${normalized}/docs`
}

export default function Dashboard({ userData, onReset }) {
  const avatarUrl = `https://github.com/${userData.username}.png`
  const highlightStreak = userData.streak.current > 7
  const mutedStreak = userData.streak.current === 0

  return (
    <div className={styles.page}>
      <div className={styles.identityRow}>
        <div className={styles.identityLeft}>
          <img
            src={avatarUrl}
            alt="GitHub avatar"
            className={styles.avatar}
            loading="lazy"
          />
          <div>
            <div className={styles.username}>{userData.username}</div>
            <div className={styles.status}>
              <span className={styles.statusDot}></span>
              data loaded
            </div>
          </div>
        </div>
        <button className={styles.ghostButton} type="button" onClick={onReset}>
          Search another
        </button>
      </div>

      <div className={styles.rule}></div>

      <div className={styles.statsGrid}>
        <StatCard
          label="CURRENT STREAK"
          value={userData.streak.current}
          unit="consecutive days"
          highlight={highlightStreak}
          muted={mutedStreak}
        />
        <StatCard
          label="TOP LANGUAGE"
          value={userData.topLanguage}
          unit="by repo count"
        />
        <StatCard
          label="MOST ACTIVE DAY"
          value={userData.mostActiveDay}
          unit="most commits"
        />
      </div>

      <div className={styles.languagesSection}>
        <div className={styles.sectionLabel}>LANGUAGE BREAKDOWN</div>
        <div className={styles.languageList}>
          {userData.languages.length === 0 ? (
            <div className={styles.emptyState}>No language data available.</div>
          ) : (
            userData.languages.map((item, index) => (
              <LanguageBar
                key={`${item.name}-${index}`}
                language={item.name}
                percentage={item.percentage}
                color={ACCENT_COLORS[index % ACCENT_COLORS.length]}
                delay={index * 80}
              />
            ))
          )}
        </div>
      </div>

      <Heatmap days={userData.heatmap} />

      <LanguageTrends trends={userData.trends} />

      <RepoSignals repos={userData.repos} />

      <TeamCompare initialLeft={userData.username} />

      <ActivityTimeline events={userData.timeline} />

      <div className={styles.footerRule}></div>
      <div className={styles.footer}>
        <div className={styles.footerBrand}>DevPulse</div>
        <a
          className={styles.footerLink}
          href={getDocsUrl()}
          target="_blank"
          rel="noreferrer"
        >
          View API docs →
        </a>
      </div>
    </div>
  )
}
