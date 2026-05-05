import asyncio
import os
from datetime import datetime

import httpx
from psycopg2.extras import Json

from database import get_connection

GITHUB_API_BASE = "https://api.github.com"


def _get_headers():
    token = os.getenv("GITHUB_TOKEN")
    if not token:
        raise RuntimeError("GITHUB_TOKEN is not set")

    return {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "User-Agent": "DevPulse",
    }


def _parse_github_ts(value):
    if not value:
        return None
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def _ensure_user_id(conn, username, user_json):
    with conn.cursor() as cursor:
        cursor.execute(
            """
            INSERT INTO users (username, github_id, avatar_url)
            VALUES (%s, %s, %s)
            ON CONFLICT (username) DO NOTHING
            """,
            (username, user_json.get("id"), user_json.get("avatar_url")),
        )
        conn.commit()

        cursor.execute("SELECT id FROM users WHERE username = %s", (username,))
        row = cursor.fetchone()
        if not row:
            raise RuntimeError("Failed to resolve user id after insert")
        return row[0]


def _upsert_repos(conn, user_id, repos):
    with conn.cursor() as cursor:
        for repo in repos:
            cursor.execute(
                """
                INSERT INTO repos (user_id, name, language, stars, forks, updated_at)
                VALUES (%s, %s, %s, %s, %s, %s)
                ON CONFLICT DO NOTHING
                """,
                (
                    user_id,
                    repo.get("name"),
                    repo.get("language"),
                    repo.get("stargazers_count"),
                    repo.get("forks_count"),
                    _parse_github_ts(repo.get("updated_at")),
                ),
            )
        conn.commit()


def _upsert_events(conn, user_id, events):
    with conn.cursor() as cursor:
        for event in events:
            cursor.execute(
                """
                INSERT INTO events (user_id, event_type, repo_name, created_at, raw_json)
                VALUES (%s, %s, %s, %s, %s)
                ON CONFLICT DO NOTHING
                """,
                (
                    user_id,
                    event.get("type"),
                    (event.get("repo") or {}).get("name"),
                    _parse_github_ts(event.get("created_at")),
                    Json(event),
                ),
            )
        conn.commit()


async def fetch_user(username):
    url = f"{GITHUB_API_BASE}/users/{username}"
    headers = _get_headers()

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get(url, headers=headers)
        response.raise_for_status()
        user_json = response.json()

    conn = get_connection()
    try:
        user_id = _ensure_user_id(conn, username, user_json)
    finally:
        conn.close()

    return user_id


async def fetch_repos(username, user_id):
    headers = _get_headers()
    repos = []
    page = 1

    async with httpx.AsyncClient(timeout=30) as client:
        while True:
            url = f"{GITHUB_API_BASE}/users/{username}/repos"
            response = await client.get(
                url,
                headers=headers,
                params={"per_page": 100, "page": page},
            )
            response.raise_for_status()
            page_data = response.json()
            if not page_data:
                break
            repos.extend(page_data)
            page += 1

    conn = get_connection()
    try:
        _upsert_repos(conn, user_id, repos)
    finally:
        conn.close()

    return len(repos)


async def fetch_events(username, user_id):
    headers = _get_headers()
    events = []
    page = 1

    async with httpx.AsyncClient(timeout=30) as client:
        while True:
            url = f"{GITHUB_API_BASE}/users/{username}/events/public"
            response = await client.get(
                url,
                headers=headers,
                params={"per_page": 100, "page": page},
            )
            response.raise_for_status()
            page_data = response.json()
            if not page_data:
                break
            events.extend(page_data)
            page += 1
            await asyncio.sleep(0)

    conn = get_connection()
    try:
        _upsert_events(conn, user_id, events)
    finally:
        conn.close()

    return len(events)
