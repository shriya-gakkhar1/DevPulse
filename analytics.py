from database import get_connection


def contribution_streak(user_id):
    query = """
    WITH days AS (
        SELECT DISTINCT DATE(created_at) AS day
        FROM events
        WHERE user_id = %s
    ), grouped AS (
        SELECT day, day - (ROW_NUMBER() OVER (ORDER BY day))::INT AS grp
        FROM days
    ), streaks AS (
        SELECT COUNT(*) AS streak, MAX(day) AS end_day
        FROM grouped
        GROUP BY grp
    )
    SELECT
        COALESCE(MAX(streak), 0) AS max_streak,
        COALESCE(
            (SELECT streak FROM streaks ORDER BY end_day DESC LIMIT 1),
            0
        ) AS current_streak
    FROM streaks;
    """

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, (user_id,))
            row = cursor.fetchone()
            if not row:
                return {"current_streak": 0, "max_streak": 0}
            return {"current_streak": row[1], "max_streak": row[0]}
    finally:
        conn.close()


def most_active_day(user_id):
    query = """
    SELECT EXTRACT(DOW FROM created_at) AS dow, COUNT(*) AS total
    FROM events
    WHERE user_id = %s
    GROUP BY dow
    ORDER BY total DESC
    LIMIT 1;
    """

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, (user_id,))
            row = cursor.fetchone()
            if not row:
                return {"most_active_day": None}

            day_map = {
                0: "Sunday",
                1: "Monday",
                2: "Tuesday",
                3: "Wednesday",
                4: "Thursday",
                5: "Friday",
                6: "Saturday",
            }
            return {"most_active_day": day_map.get(int(row[0]))}
    finally:
        conn.close()


def top_language(user_id):
    query = """
    SELECT language, COUNT(*) AS total
    FROM repos
    WHERE user_id = %s AND language IS NOT NULL
    GROUP BY language
    ORDER BY total DESC
    LIMIT 1;
    """

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, (user_id,))
            row = cursor.fetchone()
            if not row:
                return {"top_language": None}
            return {"top_language": row[0]}
    finally:
        conn.close()


def language_breakdown(user_id):
    query = """
    SELECT language, COUNT(*) AS total
    FROM repos
    WHERE user_id = %s AND language IS NOT NULL
    GROUP BY language
    ORDER BY total DESC;
    """

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, (user_id,))
            rows = cursor.fetchall()
            total = sum(row[1] for row in rows) if rows else 0
            if total == 0:
                return {"languages": []}

            breakdown = []
            for language, count in rows:
                percent = round((count / total) * 100, 2)
                breakdown.append({"language": language, "percent": percent})

            return {"languages": breakdown}
    finally:
        conn.close()


def activity_timeline(user_id, limit=25):
    query = """
    SELECT event_type, repo_name, created_at
    FROM events
    WHERE user_id = %s
    ORDER BY created_at DESC
    LIMIT %s;
    """

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, (user_id, limit))
            rows = cursor.fetchall()
            events = []
            for event_type, repo_name, created_at in rows:
                events.append(
                    {
                        "event_type": event_type,
                        "repo_name": repo_name,
                        "created_at": created_at.isoformat(),
                    }
                )
            return {"events": events}
    finally:
        conn.close()


def activity_heatmap(user_id, days=140):
    days = max(1, min(days, 365))
    offset = days - 1
    query = """
    WITH days AS (
        SELECT (CURRENT_DATE - offs) AS day
        FROM generate_series(0, %s) AS offs
    ), counts AS (
        SELECT DATE(created_at) AS day, COUNT(*) AS total
        FROM events
        WHERE user_id = %s
          AND created_at >= CURRENT_DATE - (%s || ' days')::interval
        GROUP BY DATE(created_at)
    )
    SELECT days.day, COALESCE(counts.total, 0) AS total
    FROM days
    LEFT JOIN counts ON counts.day = days.day
    ORDER BY days.day;
    """

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, (offset, user_id, offset))
            rows = cursor.fetchall()
            data = []
            for day, total in rows:
                data.append({"date": day.isoformat(), "count": total})
            return {"days": data}
    finally:
        conn.close()


def language_trends(user_id, days=30):
    days = max(1, min(days, 365))
    query = """
    SELECT language, COUNT(*) AS total
    FROM repos
    WHERE user_id = %s
      AND language IS NOT NULL
      AND updated_at >= NOW() - (%s || ' days')::interval
    GROUP BY language
    ORDER BY total DESC;
    """

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, (user_id, days))
            rows = cursor.fetchall()
            total = sum(row[1] for row in rows) if rows else 0
            if total == 0:
                return {"languages": []}

            breakdown = []
            for language, count in rows:
                percent = round((count / total) * 100, 2)
                breakdown.append({"language": language, "percent": percent})

            return {"languages": breakdown}
    finally:
        conn.close()


def repo_quality_signals(user_id, limit=10):
    limit = max(1, min(limit, 50))
    query = """
    SELECT name, language, stars, forks, updated_at
    FROM repos
    WHERE user_id = %s
    ORDER BY stars DESC NULLS LAST, forks DESC NULLS LAST, updated_at DESC NULLS LAST
    LIMIT %s;
    """

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, (user_id, limit))
            rows = cursor.fetchall()
            repos = []
            for name, language, stars, forks, updated_at in rows:
                repos.append(
                    {
                        "name": name,
                        "language": language,
                        "stars": stars or 0,
                        "forks": forks or 0,
                        "updated_at": updated_at.isoformat() if updated_at else None,
                    }
                )
            return {"repos": repos}
    finally:
        conn.close()
