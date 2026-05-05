# DevPulse

DevPulse is a GitHub analytics REST API that fetches public activity for any GitHub username, stores the raw data in PostgreSQL, runs SQL-based analytics, and returns clean JSON insights via FastAPI endpoints. It supports streak analysis, language usage, and activity summaries, and keeps data fresh with a scheduled background refresh.

## Tech Stack
- Python 3.11
- FastAPI
- PostgreSQL
- httpx
- APScheduler
- psycopg2-binary

## Local Setup

### 1) Clone and install
```bash
git clone <YOUR_REPO_URL>
cd DevPulse
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
# source .venv/bin/activate
pip install -r requirements.txt
```

### 2) Configure environment
Create a `.env` file in the project root:
```bash
DATABASE_URL=postgresql://postgres:<PASSWORD>@localhost:5432/devpulse
GITHUB_TOKEN=<YOUR_GITHUB_TOKEN>
```

### 3) Create database and schema
```bash
# Create the database (if it does not exist)
psql -U postgres -d postgres -c "CREATE DATABASE devpulse;"

# Apply schema
psql -U postgres -d devpulse -f schema.sql
```

### 4) Run the API
```bash
uvicorn api:app --reload
```

Open Swagger UI at `http://127.0.0.1:8000/docs`.

## API Endpoints

### GET /health
Response:
```json
{
  "status": "ok"
}
```

### GET /user/{username}/summary
Response:
```json
{
  "current_streak": 1,
  "max_streak": 2,
  "top_language": "Python",
  "most_active_day": "Wednesday"
}
```

### GET /user/{username}/languages
Response:
```json
{
  "languages": [
    {"language": "Python", "percent": 62.5},
    {"language": "JavaScript", "percent": 37.5}
  ]
}
```

### GET /user/{username}/streak
Response:
```json
{
  "current_streak": 1,
  "max_streak": 2
}
```<img width="899" height="599" alt="Screenshot 2026-05-05 200837" src="https://github.com/user-attachments/assets/c1d4d1b0-0570-44e4-b33d-e31b1dc554f2" />
<img width="999" height="598" alt="Screenshot 2026-05-05 200848" src="https://github.com/user-attachments/assets/54cff4e1-062f-4519-aaf2-2c4008655ab3" />
<img width="946" height="596" alt="Screenshot 2026-05-05 200900" src="https://github.com/user-attachments/assets/170487b6-fcb5-4eae-87f2-a96c50c63c44" />


