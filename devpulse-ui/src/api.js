const getApiBaseUrl = () => {
  const base = import.meta.env.VITE_API_BASE_URL
  return base ? base.replace(/\/$/, '') : 'http://127.0.0.1:8000'
}

const parseErrorDetail = async (response) => {
  try {
    const data = await response.json()
    return data?.detail || response.statusText
  } catch {
    return response.statusText
  }
}

export const fetchUserData = async (username) => {
  const baseUrl = getApiBaseUrl()
  const encoded = encodeURIComponent(username)

  const [
    summaryRes,
    languagesRes,
    streakRes,
    timelineRes,
    heatmapRes,
    trends30Res,
    trends90Res,
    reposRes,
  ] = await Promise.all([
    fetch(`${baseUrl}/user/${encoded}/summary`),
    fetch(`${baseUrl}/user/${encoded}/languages`),
    fetch(`${baseUrl}/user/${encoded}/streak`),
    fetch(`${baseUrl}/user/${encoded}/timeline`),
    fetch(`${baseUrl}/user/${encoded}/heatmap`),
    fetch(`${baseUrl}/user/${encoded}/language-trends?days=30`),
    fetch(`${baseUrl}/user/${encoded}/language-trends?days=90`),
    fetch(`${baseUrl}/user/${encoded}/repos?limit=10`),
  ])

  const responses = [
    { name: 'summary', res: summaryRes },
    { name: 'languages', res: languagesRes },
    { name: 'streak', res: streakRes },
    { name: 'timeline', res: timelineRes },
    { name: 'heatmap', res: heatmapRes },
    { name: 'trends30', res: trends30Res },
    { name: 'trends90', res: trends90Res },
    { name: 'repos', res: reposRes },
  ]

  for (const item of responses) {
    if (!item.res.ok) {
      const detail = await parseErrorDetail(item.res)
      const error = new Error(detail || `Request failed: ${item.name}`)
      error.code = item.res.status
      error.detail = detail
      throw error
    }
  }

  const summary = await summaryRes.json()
  const languages = await languagesRes.json()
  const streak = await streakRes.json()
  const timeline = await timelineRes.json()
  const heatmap = await heatmapRes.json()
  const trends30 = await trends30Res.json()
  const trends90 = await trends90Res.json()
  const repos = await reposRes.json()

  return {
    username,
    streak: {
      current: streak.current_streak ?? summary.current_streak,
      max: streak.max_streak ?? summary.max_streak,
    },
    topLanguage: summary.top_language || '—',
    mostActiveDay: summary.most_active_day || '—',
    languages: (languages.languages || []).map((item) => ({
      name: item.language,
      percentage: item.percent,
    })),
    timeline: (timeline.events || []).map((item) => ({
      type: item.event_type,
      repo: item.repo_name,
      createdAt: item.created_at,
    })),
    heatmap: (heatmap.days || []).map((item) => ({
      date: item.date,
      count: item.count,
    })),
    trends: {
      last30: (trends30.languages || []).map((item) => ({
        name: item.language,
        percentage: item.percent,
      })),
      last90: (trends90.languages || []).map((item) => ({
        name: item.language,
        percentage: item.percent,
      })),
    },
    repos: (repos.repos || []).map((item) => ({
      name: item.name,
      language: item.language,
      stars: item.stars,
      forks: item.forks,
      updatedAt: item.updated_at,
    })),
  }
}

export const fetchComparison = async (left, right) => {
  const baseUrl = getApiBaseUrl()
  const params = new URLSearchParams({ left, right })
  const response = await fetch(`${baseUrl}/compare?${params.toString()}`)

  if (!response.ok) {
    const detail = await parseErrorDetail(response)
    const error = new Error(detail || 'Comparison request failed')
    error.code = response.status
    error.detail = detail
    throw error
  }

  const data = await response.json()
  return {
    left: data.left,
    right: data.right,
  }
}
