# CareerCompass AI

**Your Career. Your Skills. Your Future.**

An AI-powered career development platform built for students to answer three core questions:
1. **Where do I stand?** — Assess existing skills and knowledge.
2. **What do I need?** — Identify missing skills and proficiency gaps for target tech careers.
3. **What do I do next?** — Follow a personalized, persistent week-by-week learning roadmap with an AI Career Mentor.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React
- **Backend:** Python, FastAPI, Pydantic v2, SQLAlchemy ORM, SQLite (PostgreSQL-ready), JWT Auth (bcrypt + python-jose)
- **AI Integration:** OpenAI API with deterministic Demo Mode fallback (`DEMO_MODE=true`)
- **Containerization:** Docker & Docker Compose

## Quick Start (Local Development)

### 1. Backend
```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
API docs available at `http://localhost:8000/docs`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
App available at `http://localhost:5173`.

### 3. Docker Compose
```bash
cp .env.example .env
docker-compose up --build
```

## Running Tests
```bash
cd backend
pytest
```
