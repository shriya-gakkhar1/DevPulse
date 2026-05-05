import asyncio

from apscheduler.schedulers.background import BackgroundScheduler

from database import get_connection
from ingestion import fetch_events, fetch_repos


_scheduler = None


def _list_usernames():
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id, username FROM users ORDER BY id")
            return cursor.fetchall()
    finally:
        conn.close()


def _refresh_user(username, user_id):
    asyncio.run(fetch_repos(username, user_id))
    asyncio.run(fetch_events(username, user_id))


def _refresh_all_users():
    for user_id, username in _list_usernames():
        _refresh_user(username, user_id)


def start_scheduler():
    global _scheduler
    if _scheduler:
        return _scheduler

    scheduler = BackgroundScheduler()
    scheduler.add_job(_refresh_all_users, "interval", hours=24, id="refresh_users")
    scheduler.start()
    _scheduler = scheduler
    return _scheduler
