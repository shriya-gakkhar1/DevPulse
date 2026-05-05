import os

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from analytics import (
    contribution_streak,
    language_breakdown,
    most_active_day,
    top_language,
    activity_timeline,
    activity_heatmap,
    language_trends,
    repo_quality_signals,
)
from database import get_connection
from ingestion import fetch_events, fetch_repos, fetch_user
from scheduler import start_scheduler


class HealthResponse(BaseModel):
    status: str


class SummaryResponse(BaseModel):
    current_streak: int
    max_streak: int
    top_language: str | None
    most_active_day: str | None


class LanguagePercent(BaseModel):
    language: str
    percent: float


class LanguagesResponse(BaseModel):
    languages: list[LanguagePercent]


class StreakResponse(BaseModel):
    current_streak: int
    max_streak: int


class TimelineEvent(BaseModel):
    event_type: str | None
    repo_name: str | None
    created_at: str


class TimelineResponse(BaseModel):
    events: list[TimelineEvent]


class HeatmapDay(BaseModel):
    date: str
    count: int


class HeatmapResponse(BaseModel):
    days: list[HeatmapDay]


class RepoSignal(BaseModel):
    name: str
    language: str | None
    stars: int
    forks: int
    updated_at: str | None


class RepoSignalsResponse(BaseModel):
    repos: list[RepoSignal]


class LanguageTrendResponse(BaseModel):
    days: int
    languages: list[LanguagePercent]


class CompareUser(BaseModel):
    username: str
    current_streak: int
    max_streak: int
    top_language: str | None
    most_active_day: str | None


class CompareResponse(BaseModel):
    left: CompareUser
    right: CompareUser


app = FastAPI(title="DevPulse", version="1.0.0")

_cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in _cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    load_dotenv()
    start_scheduler()


def _get_user_id(username):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id FROM users WHERE username = %s", (username,))
            row = cursor.fetchone()
            return row[0] if row else None
    finally:
        conn.close()


async def _ensure_user_data(username):
    user_id = _get_user_id(username)
    if user_id is None:
        user_id = await fetch_user(username)
        await fetch_repos(username, user_id)
        await fetch_events(username, user_id)
    return user_id


@app.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(status="ok")


@app.get("/user/{username}/summary", response_model=SummaryResponse)
async def user_summary(username: str):
    try:
        user_id = await _ensure_user_data(username)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    streak = contribution_streak(user_id)
    top = top_language(user_id)
    active = most_active_day(user_id)

    return SummaryResponse(
        current_streak=streak["current_streak"],
        max_streak=streak["max_streak"],
        top_language=top["top_language"],
        most_active_day=active["most_active_day"],
    )


@app.get("/user/{username}/languages", response_model=LanguagesResponse)
async def user_languages(username: str):
    try:
        user_id = await _ensure_user_data(username)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    languages = language_breakdown(user_id)
    return LanguagesResponse(languages=languages["languages"])


@app.get("/user/{username}/streak", response_model=StreakResponse)
async def user_streak(username: str):
    try:
        user_id = await _ensure_user_data(username)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    streak = contribution_streak(user_id)
    return StreakResponse(
        current_streak=streak["current_streak"],
        max_streak=streak["max_streak"],
    )


@app.get("/user/{username}/timeline", response_model=TimelineResponse)
async def user_timeline(username: str):
    try:
        user_id = await _ensure_user_data(username)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    timeline = activity_timeline(user_id)
    return TimelineResponse(events=timeline["events"])


@app.get("/user/{username}/heatmap", response_model=HeatmapResponse)
async def user_heatmap(username: str):
    try:
        user_id = await _ensure_user_data(username)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    heatmap = activity_heatmap(user_id)
    return HeatmapResponse(days=heatmap["days"])


@app.get("/user/{username}/language-trends", response_model=LanguageTrendResponse)
async def user_language_trends(username: str, days: int = Query(30, ge=1, le=365)):
    try:
        user_id = await _ensure_user_data(username)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    trends = language_trends(user_id, days=days)
    return LanguageTrendResponse(days=days, languages=trends["languages"])


@app.get("/user/{username}/repos", response_model=RepoSignalsResponse)
async def user_repo_signals(username: str, limit: int = Query(10, ge=1, le=50)):
    try:
        user_id = await _ensure_user_data(username)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    repos = repo_quality_signals(user_id, limit=limit)
    return RepoSignalsResponse(repos=repos["repos"])


@app.get("/compare", response_model=CompareResponse)
async def compare_users(
    left: str = Query(..., min_length=1),
    right: str = Query(..., min_length=1),
):
    try:
        left_id = await _ensure_user_data(left)
        right_id = await _ensure_user_data(right)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    left_streak = contribution_streak(left_id)
    left_top = top_language(left_id)
    left_active = most_active_day(left_id)

    right_streak = contribution_streak(right_id)
    right_top = top_language(right_id)
    right_active = most_active_day(right_id)

    return CompareResponse(
        left=CompareUser(
            username=left,
            current_streak=left_streak["current_streak"],
            max_streak=left_streak["max_streak"],
            top_language=left_top["top_language"],
            most_active_day=left_active["most_active_day"],
        ),
        right=CompareUser(
            username=right,
            current_streak=right_streak["current_streak"],
            max_streak=right_streak["max_streak"],
            top_language=right_top["top_language"],
            most_active_day=right_active["most_active_day"],
        ),
    )
