# CareerCompass AI

**Your Career. Your Skills. Your Future.**

---

Demo Video Link: https://drive.google.com/file/d/1dau3AdBF2Wr3CvaHqi8kmJ_OeP2e-Ar1/view?usp=sharing

Live working Project: https://careercompass-ai-beryl.vercel.app/ 


## 🔹 Project Overview & Problem Solved
Students and aspiring tech professionals often struggle with fragmented career advice, unclear skill requirements, and unstructured tutorial hopping. **CareerCompass AI** solves this by acting as a personal AI career mentor that answers three core questions:
1. **Where do I stand?** — Assess current technical skills or analyze an uploaded resume/document.
2. **What do I need?** — Compare existing skills against target tech roles to pinpoint prioritized skill gaps.
3. **What do I do next?** — Follow a personalized, persistent 30/60/90-day learning roadmap with an interactive AI Career Mentor.

---

## 🔹 Key Features
- **Guided Student Onboarding:** Captures education level, current skills & proficiency, domains of interest, and career goals.
- **Career Discovery:** Explore and compare 8+ tech career paths (Full Stack Developer, Python Backend Developer, AI/ML Engineer, Data Scientist, Data Analyst, Cloud Engineer, Cybersecurity Analyst, Mobile App Developer) with real skill-match percentages.
- **Skill Gap Analyzer & Resume/Document Scanner:** Visualizes current vs. target proficiency levels, highlights strengths and weaknesses, and parses uploaded resumes/documents (`.pdf`, `.docx`, `.txt`, `.md`) to generate an analysis report and sync detected skills.
- **Personalized 30/60/90-Day Roadmap:** Generates week-by-week schedules, daily tasks, and curated resources with persistent completion tracking and Markdown (`.md`) export.
- **CareerCompass AI Mentor:** Context-aware chatbot tailored to the student's saved profile, skills, and target career.
- **Real-Time Progress & Analytics:** Tracks study hours, completed roadmap tasks, learning streaks, skill growth, and unlocked milestones in SQLite.

---

## 🔹 Tech Stack Used
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React, Axios
- **Backend:** Python, FastAPI, Pydantic v2, SQLAlchemy ORM, Uvicorn
- **Database:** SQLite (local development, structured for PostgreSQL)
- **Authentication & Security:** JWT (`python-jose`), bcrypt password hashing (`passlib`), environment-based secrets (`backend/.env`)
- **Document Parsing & AI:** Google Gemini API (`gemini-3.5-flash-lite`), OpenAI-compatible fallback, `pypdf`
- **DevOps & Testing:** Docker, Docker Compose, Git, Pytest

---

## 🔹 How to Run the Project

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env   # Add GEMINI_API_KEY in backend/.env (optional; Demo Mode fallback included)
uvicorn main:app --reload --port 8000
```
- Backend API: `http://localhost:8000`
- Swagger API Docs: `http://localhost:8000/docs`

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- Frontend App: `http://localhost:5173`

### 3. Docker Compose
```bash
cp .env.example .env
docker-compose up --build
```

### 4. Run Backend Tests
```bash
cd backend
pytest -v
```

---

## 🔹 AI Tools Used & Their Contribution
- **Google Gemini API (`gemini-3.5-flash-lite`):** Powers real-time student mentoring in **CareerCompass AI Mentor**, structured JSON skill gap summaries, career recommendation insights, personalized 30/60/90-day roadmap generation, and AI-powered resume/document analysis (with deterministic fallbacks when offline or unconfigured).
- **AI-Assisted Development (Antigravity):** Used for full-stack architecture scaffolding, React + FastAPI integration, UI/UX refinement, Framer Motion animations, and automated end-to-end testing.
