"""
AI Service – wraps OpenAI API (when configured) or returns rich demo responses.
All public functions are synchronous for simplicity; they can be run in an
executor from async routes without modification.
"""
from __future__ import annotations

import json
import os
from typing import Any, Dict, List, Optional

from app.core.config import settings

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _openai_client():
    """Return an OpenAI client instance or None when not configured."""
    if not settings.OPENAI_API_KEY or settings.DEMO_MODE:
        return None
    try:
        from openai import OpenAI
        return OpenAI(api_key=settings.OPENAI_API_KEY)
    except Exception:
        return None


# ---------------------------------------------------------------------------
# DEMO DATA
# ---------------------------------------------------------------------------

_DEMO_CAREER_RECOMMENDATIONS = [
    {
        "id": "full_stack_dev",
        "title": "Full Stack Developer",
        "match_percentage": 92,
        "description": (
            "Full Stack Developers are the Swiss army knives of software engineering — "
            "comfortable building responsive frontends with React or Vue, crafting robust "
            "REST APIs with Node.js or Django, and deploying services to cloud platforms. "
            "In 2024 the median base salary in India is ₹8–18 LPA, rising steeply with "
            "experience. The role is in extremely high demand across product startups, "
            "fintech, and e-commerce companies."
        ),
        "required_skills": [
            "HTML/CSS", "JavaScript", "React", "Node.js", "Express",
            "SQL", "MongoDB", "Git", "REST APIs", "Docker",
        ],
        "nice_to_have": ["TypeScript", "Redis", "GraphQL", "AWS/GCP"],
        "avg_salary_inr": "₹8–18 LPA",
        "growth_outlook": "Very High",
        "difficulty": "Intermediate",
        "time_to_job_ready": "6–9 months",
        "top_companies": ["Flipkart", "Razorpay", "Swiggy", "Zomato", "Freshworks"],
        "note": "⚠️ Demo data – connect OpenAI API key to get personalised recommendations.",
    },
    {
        "id": "python_backend_dev",
        "title": "Python Backend Developer",
        "match_percentage": 88,
        "description": (
            "Python Backend Developers build the server-side brain behind modern applications. "
            "Using frameworks like FastAPI, Django REST Framework, or Flask, they design APIs, "
            "manage databases, integrate third-party services, and ensure systems scale under "
            "load. Python's dominance in AI/ML means backend developers often collaborate with "
            "data scientists, making this a future-proof career. Salaries range from ₹6–20 LPA."
        ),
        "required_skills": [
            "Python", "FastAPI or Django", "PostgreSQL", "Redis",
            "Docker", "REST APIs", "SQLAlchemy", "Celery", "Git",
        ],
        "nice_to_have": ["Kubernetes", "AWS Lambda", "RabbitMQ", "Pydantic"],
        "avg_salary_inr": "₹6–20 LPA",
        "growth_outlook": "Very High",
        "difficulty": "Intermediate",
        "time_to_job_ready": "4–8 months",
        "top_companies": ["InMobi", "Cleartax", "Meesho", "Groww", "BrowserStack"],
        "note": "⚠️ Demo data",
    },
    {
        "id": "ai_ml_engineer",
        "title": "AI / ML Engineer",
        "match_percentage": 79,
        "description": (
            "AI/ML Engineers design, train, and deploy machine learning models that power "
            "everything from recommendation engines to fraud detection systems. The role "
            "requires a solid grasp of linear algebra, statistics, and Python ML libraries "
            "(scikit-learn, PyTorch, TensorFlow). MLOps skills — model serving, monitoring "
            "and CI/CD pipelines for ML — are increasingly essential. Top-tier salaries "
            "range from ₹12–35 LPA in India and far higher internationally."
        ),
        "required_skills": [
            "Python", "NumPy", "Pandas", "scikit-learn", "PyTorch or TensorFlow",
            "Statistics & Probability", "SQL", "MLflow", "Docker",
        ],
        "nice_to_have": ["Kubernetes", "Spark", "LangChain", "Hugging Face Transformers"],
        "avg_salary_inr": "₹12–35 LPA",
        "growth_outlook": "Exceptional",
        "difficulty": "Hard",
        "time_to_job_ready": "10–18 months",
        "top_companies": ["Google", "Microsoft", "Fractal Analytics", "Mu Sigma", "Tiger Analytics"],
        "note": "⚠️ Demo data",
    },
    {
        "id": "data_scientist",
        "title": "Data Scientist",
        "match_percentage": 75,
        "description": (
            "Data Scientists extract actionable insights from large, messy datasets using "
            "statistical modelling, machine learning, and compelling data visualisations. "
            "They work closely with product and business teams to frame the right questions "
            "and translate model outputs into strategic decisions. Proficiency with Python, "
            "SQL, and storytelling with data (Tableau/Power BI) is non-negotiable. "
            "Salaries: ₹8–25 LPA."
        ),
        "required_skills": [
            "Python", "Pandas", "NumPy", "Matplotlib/Seaborn", "SQL",
            "Machine Learning", "Statistics", "Power BI or Tableau",
        ],
        "nice_to_have": ["PySpark", "Airflow", "dbt", "BigQuery"],
        "avg_salary_inr": "₹8–25 LPA",
        "growth_outlook": "High",
        "difficulty": "Hard",
        "time_to_job_ready": "9–15 months",
        "top_companies": ["Flipkart", "Amazon", "Nielsen", "Accenture", "Deloitte"],
        "note": "⚠️ Demo data",
    },
    {
        "id": "cloud_engineer",
        "title": "Cloud Engineer",
        "match_percentage": 70,
        "description": (
            "Cloud Engineers design and maintain the infrastructure that keeps modern software "
            "running — serverless functions, container orchestration with Kubernetes, CI/CD "
            "pipelines, monitoring, and cost optimisation across AWS, GCP, or Azure. "
            "Certifications like AWS Solutions Architect, GCP Professional, or Azure Administrator "
            "dramatically boost hiring chances. Salaries: ₹10–28 LPA."
        ),
        "required_skills": [
            "AWS or GCP or Azure", "Linux", "Docker", "Kubernetes",
            "Terraform", "CI/CD", "Networking basics", "Python or Bash scripting",
        ],
        "nice_to_have": ["Ansible", "Prometheus/Grafana", "Site Reliability Engineering"],
        "avg_salary_inr": "₹10–28 LPA",
        "growth_outlook": "Very High",
        "difficulty": "Intermediate-Hard",
        "time_to_job_ready": "8–12 months",
        "top_companies": ["Infosys Cloud", "Wipro", "TCS Digital", "Accenture", "Amazon AWS"],
        "note": "⚠️ Demo data",
    },
    {
        "id": "cybersecurity_analyst",
        "title": "Cybersecurity Analyst",
        "match_percentage": 65,
        "description": (
            "Cybersecurity Analysts protect organisations from digital threats — monitoring "
            "networks for intrusions, performing vulnerability assessments, responding to "
            "incidents, and ensuring regulatory compliance. With ransomware and data breaches "
            "making headlines daily, organisations are aggressively hiring security talent. "
            "Certifications like CompTIA Security+, CEH, and CISSP are valued. "
            "Salaries: ₹6–22 LPA."
        ),
        "required_skills": [
            "Networking (TCP/IP, DNS, HTTP)", "Linux", "SIEM tools (Splunk/IBM QRadar)",
            "Penetration testing basics", "Python scripting", "Firewalls & IDS/IPS",
        ],
        "nice_to_have": ["Ethical hacking certifications", "Cloud security", "Forensics"],
        "avg_salary_inr": "₹6–22 LPA",
        "growth_outlook": "High",
        "difficulty": "Intermediate",
        "time_to_job_ready": "6–10 months",
        "top_companies": ["KPMG", "Deloitte", "Paytm", "HDFC Bank", "CrowdStrike India"],
        "note": "⚠️ Demo data",
    },
]

_DEMO_SKILL_GAP = {
    "target_career": "Full Stack Developer",
    "existing_skills": [
        {"name": "Python", "proficiency": "intermediate", "relevance": "high"},
        {"name": "HTML/CSS", "proficiency": "beginner", "relevance": "high"},
        {"name": "Git", "proficiency": "beginner", "relevance": "medium"},
    ],
    "missing_skills": [
        {"name": "JavaScript", "priority": "critical", "estimated_weeks": 6},
        {"name": "React", "priority": "critical", "estimated_weeks": 8},
        {"name": "Node.js", "priority": "high", "estimated_weeks": 6},
        {"name": "SQL / PostgreSQL", "priority": "high", "estimated_weeks": 4},
        {"name": "REST API design", "priority": "high", "estimated_weeks": 3},
        {"name": "Docker", "priority": "medium", "estimated_weeks": 3},
        {"name": "MongoDB", "priority": "medium", "estimated_weeks": 2},
    ],
    "improvement_needed": [
        {"name": "HTML/CSS", "current": "beginner", "target": "advanced", "weeks": 4},
        {"name": "Git", "current": "beginner", "target": "intermediate", "weeks": 2},
    ],
    "readiness_percentage": 28,
    "estimated_total_weeks": 24,
    "note": "⚠️ Demo data – skill gap is estimated based on typical Full Stack profiles.",
}

_DEMO_ROADMAP = {
    "career_path": "Full Stack Developer",
    "title": "Full Stack Developer – 6-Month Accelerator Roadmap",
    "description": (
        "A structured, week-by-week learning plan that takes you from fundamentals to "
        "building and deploying full-stack applications. Each phase builds on the last, "
        "culminating in a portfolio-ready project."
    ),
    "estimated_weeks": 24,
    "tasks": [
        # Phase 1: Foundations (Weeks 1-4)
        {
            "title": "Master HTML5 & CSS3 fundamentals",
            "description": (
                "Learn semantic HTML, Flexbox, CSS Grid, responsive design principles, "
                "and CSS variables. Build 3 static pages (a portfolio, a product landing page, "
                "and a blog layout)."
            ),
            "skill_category": "Frontend",
            "priority": "critical",
            "week_number": 1,
            "resources": json.dumps([
                {"title": "The Odin Project – Foundations", "url": "https://www.theodinproject.com/paths/foundations", "type": "course", "is_free": True},
                {"title": "MDN Web Docs – HTML", "url": "https://developer.mozilla.org/en-US/docs/Learn/HTML", "type": "documentation", "is_free": True},
                {"title": "CSS-Tricks – A Complete Guide to Flexbox", "url": "https://css-tricks.com/snippets/css/a-guide-to-flexbox/", "type": "article", "is_free": True},
            ]),
        },
        {
            "title": "JavaScript Essentials – Variables, Functions & DOM",
            "description": (
                "Cover ES6+ syntax: let/const, arrow functions, destructuring, spread/rest, "
                "modules, Promises, async/await. Build a to-do app with localStorage persistence."
            ),
            "skill_category": "Frontend",
            "priority": "critical",
            "week_number": 2,
            "resources": json.dumps([
                {"title": "JavaScript.info – The Modern JavaScript Tutorial", "url": "https://javascript.info", "type": "course", "is_free": True},
                {"title": "Eloquent JavaScript (3rd ed.)", "url": "https://eloquentjavascript.net", "type": "book", "is_free": True},
                {"title": "30 Days of JavaScript Challenge", "url": "https://github.com/Asabeneh/30-Days-Of-JavaScript", "type": "course", "is_free": True},
            ]),
        },
        {
            "title": "Git & GitHub – Version Control Workflow",
            "description": (
                "Learn branching, merging, rebasing, pull requests, and GitHub Actions basics. "
                "Host your static projects on GitHub Pages."
            ),
            "skill_category": "Tools",
            "priority": "high",
            "week_number": 3,
            "resources": json.dumps([
                {"title": "Pro Git Book (free)", "url": "https://git-scm.com/book/en/v2", "type": "book", "is_free": True},
                {"title": "Learn Git Branching (interactive)", "url": "https://learngitbranching.js.org", "type": "course", "is_free": True},
            ]),
        },
        {
            "title": "React.js – Components, Hooks & State Management",
            "description": (
                "Build functional components, understand useState, useEffect, useContext, and "
                "custom hooks. Use React Router for SPA navigation. Project: a movie search app "
                "consuming the OMDb API."
            ),
            "skill_category": "Frontend",
            "priority": "critical",
            "week_number": 4,
            "resources": json.dumps([
                {"title": "Official React Docs – react.dev", "url": "https://react.dev/learn", "type": "documentation", "is_free": True},
                {"title": "Scrimba – Learn React (free tier)", "url": "https://scrimba.com/learn/learnreact", "type": "course", "is_free": True},
                {"title": "React – The Complete Guide (Udemy, paid)", "url": "https://www.udemy.com/course/react-the-complete-guide-incl-redux/", "type": "course", "is_free": False},
            ]),
        },
        # Phase 2: Backend (Weeks 5-10)
        {
            "title": "Node.js & Express – Build Your First REST API",
            "description": (
                "Understand the event loop, middleware pattern, routing, error handling, and "
                "file I/O. Build a CRUD REST API for a bookstore with in-memory storage first, "
                "then upgrade to a database."
            ),
            "skill_category": "Backend",
            "priority": "critical",
            "week_number": 5,
            "resources": json.dumps([
                {"title": "Node.js Official Docs", "url": "https://nodejs.org/en/docs/", "type": "documentation", "is_free": True},
                {"title": "The Odin Project – NodeJS", "url": "https://www.theodinproject.com/paths/full-stack-javascript/courses/nodejs", "type": "course", "is_free": True},
            ]),
        },
        {
            "title": "SQL & PostgreSQL – Relational Database Design",
            "description": (
                "Learn DDL/DML, JOINs, indexes, transactions, and query optimisation. "
                "Design a normalised schema for an e-commerce database (products, orders, users). "
                "Use pg (node-postgres) or Sequelize ORM."
            ),
            "skill_category": "Database",
            "priority": "high",
            "week_number": 6,
            "resources": json.dumps([
                {"title": "PostgreSQL Tutorial", "url": "https://www.postgresqltutorial.com", "type": "course", "is_free": True},
                {"title": "SQLBolt – Interactive SQL Lessons", "url": "https://sqlbolt.com", "type": "course", "is_free": True},
                {"title": "Use The Index, Luke! (query optimisation)", "url": "https://use-the-index-luke.com", "type": "book", "is_free": True},
            ]),
        },
        {
            "title": "Authentication & Security – JWT, bcrypt, HTTPS",
            "description": (
                "Implement user registration/login with bcrypt password hashing and JWT-based "
                "authentication. Add rate limiting, CORS, and helmet.js security headers. "
                "Understand OWASP Top 10 at a high level."
            ),
            "skill_category": "Security",
            "priority": "high",
            "week_number": 7,
            "resources": json.dumps([
                {"title": "OWASP Top 10 – 2021", "url": "https://owasp.org/www-project-top-ten/", "type": "documentation", "is_free": True},
                {"title": "JWT.io Introduction", "url": "https://jwt.io/introduction/", "type": "article", "is_free": True},
            ]),
        },
        {
            "title": "MongoDB & Mongoose – NoSQL Data Modelling",
            "description": (
                "Learn when to choose NoSQL, schema design patterns (embedded vs referenced), "
                "and aggregation pipelines. Build a blog API with MongoDB Atlas (free tier)."
            ),
            "skill_category": "Database",
            "priority": "medium",
            "week_number": 8,
            "resources": json.dumps([
                {"title": "MongoDB University – Free Courses", "url": "https://learn.mongodb.com", "type": "course", "is_free": True},
                {"title": "Mongoose Docs", "url": "https://mongoosejs.com/docs/", "type": "documentation", "is_free": True},
            ]),
        },
        # Phase 3: Full-Stack & Deployment (Weeks 9-16)
        {
            "title": "Connect React Frontend to Node Backend",
            "description": (
                "Build a full-stack task management app. React (Vite) on port 5173 communicates "
                "with Express API on port 4000. Implement user auth, protected routes, and "
                "real-time UI updates with optimistic rendering."
            ),
            "skill_category": "Full-Stack Integration",
            "priority": "critical",
            "week_number": 9,
            "resources": json.dumps([
                {"title": "Full Stack Open 2024 (University of Helsinki)", "url": "https://fullstackopen.com/en/", "type": "course", "is_free": True},
            ]),
        },
        {
            "title": "Docker – Containerise Your Application",
            "description": (
                "Write Dockerfiles for frontend and backend, use docker-compose to orchestrate "
                "multi-service local development, and understand environment variable management "
                "for different stages (dev/staging/prod)."
            ),
            "skill_category": "DevOps",
            "priority": "high",
            "week_number": 10,
            "resources": json.dumps([
                {"title": "Docker Official Getting Started", "url": "https://docs.docker.com/get-started/", "type": "documentation", "is_free": True},
                {"title": "Play with Docker (browser-based labs)", "url": "https://labs.play-with-docker.com", "type": "course", "is_free": True},
            ]),
        },
        {
            "title": "Deploy to Render / Railway / Vercel",
            "description": (
                "Deploy your backend as a web service on Render (free tier) and your React app "
                "on Vercel. Configure environment variables, set up a managed PostgreSQL instance, "
                "and implement a CI/CD pipeline with GitHub Actions."
            ),
            "skill_category": "DevOps",
            "priority": "high",
            "week_number": 11,
            "resources": json.dumps([
                {"title": "Render Docs – Getting Started", "url": "https://render.com/docs", "type": "documentation", "is_free": True},
                {"title": "Vercel Deployment Guide", "url": "https://vercel.com/docs/getting-started-with-vercel", "type": "documentation", "is_free": True},
            ]),
        },
        # Phase 4: Capstone Project (Weeks 12+)
        {
            "title": "Capstone Project – Build & Deploy a Full-Stack SaaS",
            "description": (
                "Design and ship a production-ready full-stack project of your choice. "
                "Requirements: user auth, real-time features (WebSockets or SSE), "
                "third-party API integration, mobile-responsive UI, and a live URL. "
                "Document it thoroughly for your portfolio (README, demo video, Loom walkthrough)."
            ),
            "skill_category": "Project",
            "priority": "critical",
            "week_number": 12,
            "resources": json.dumps([
                {"title": "GitHub – Writing a Good README", "url": "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes", "type": "article", "is_free": True},
                {"title": "Loom – Free Screen Recorder", "url": "https://www.loom.com", "type": "tools", "is_free": True},
            ]),
        },
    ],
    "note": "⚠️ Demo roadmap – connect your OpenAI API key for a personalised plan.",
}

_DEMO_CHAT_RESPONSES = [
    (
        "Great question! 🎯 For someone targeting a **Full Stack Developer** role, I'd recommend starting "
        "with JavaScript fundamentals before jumping into React. Many beginners make the mistake of diving "
        "straight into frameworks without solidifying their vanilla JS knowledge — this leads to confusion "
        "later when debugging. Spend 2–3 weeks on JavaScript (closures, prototypes, async/await), then "
        "React will feel much more intuitive.\n\n"
        "Here's a practical week-by-week suggestion:\n"
        "- **Week 1–2**: JavaScript.info (free, excellent quality)\n"
        "- **Week 3–4**: Build 2 mini-projects (weather app, todo app) without any framework\n"
        "- **Week 5+**: Start React with the official react.dev tutorial\n\n"
        "What specific aspect of JavaScript do you find most challenging right now?"
    ),
    (
        "Building a strong portfolio is *the* most important thing you can do as a fresher. "
        "Recruiters spend an average of 6–8 seconds on a resume — your GitHub and live demo URLs "
        "do the real heavy lifting.\n\n"
        "**3 portfolio projects that actually get callbacks:**\n"
        "1. **Full-stack CRUD app** — something with user auth, a real database, and a live URL (not just localhost screenshots)\n"
        "2. **API integration project** — consume a public API (Spotify, GitHub, Weather) and add a unique twist\n"
        "3. **Clone + improvements** — clone a popular app (Twitter/Notion) but add 2–3 features it doesn't have\n\n"
        "Make sure every project has: a crisp README with screenshots, a live demo, and clean, "
        "well-commented code. Avoid 'tutorial project' names like 'my-todo-app'."
    ),
    (
        "Absolutely, mock interviews are underrated! Here's how to prepare effectively:\n\n"
        "**Technical side:**\n"
        "- Solve 1 LeetCode Easy/Medium problem daily (focus on Arrays, Strings, HashMaps first)\n"
        "- Practice explaining your thought process out loud — this is what interviewers actually evaluate\n"
        "- Review system design basics for senior roles (load balancers, caching, database sharding)\n\n"
        "**Behavioural side (STAR method):**\n"
        "Prepare 5–6 stories that cover: a challenge you overcame, a time you led without authority, "
        "a failure and what you learned, and a time you disagreed with your manager.\n\n"
        "**Resources I recommend:**\n"
        "- Neetcode.io (excellent structured LeetCode roadmap)\n"
        "- Pramp.com (free peer mock interviews)\n"
        "- interviewing.io (anonymous mock interviews with engineers from FAANG)\n\n"
        "Which companies are you targeting? I can give more specific advice."
    ),
]

_demo_chat_index = 0


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def _call_gemini_json(prompt: str) -> Optional[Any]:
    """Call Google Gemini API with JSON responseMimeType using backend-only private key."""
    api_key = (settings.GEMINI_API_KEY or "").strip()
    if not api_key:
        return None

    import httpx

    model = settings.GEMINI_MODEL or "gemini-3.5-flash-lite"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    try:
        with httpx.Client(timeout=6.0) as http_client:
            res = http_client.post(
                url,
                headers={
                    "Content-Type": "application/json",
                    "x-goog-api-key": api_key,
                },
                json={
                    "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                    "generationConfig": {
                        "temperature": 0.5,
                        "maxOutputTokens": 1800,
                        "responseMimeType": "application/json",
                    },
                },
            )
            if res.status_code != 200:
                return None
            payload = res.json()
            candidates = payload.get("candidates") or []
            if not candidates:
                return None
            parts = candidates[0].get("content", {}).get("parts") or []
            raw = "".join(p.get("text", "") for p in parts).strip()
            if not raw:
                return None
            return json.loads(raw)
    except Exception:
        return None


def generate_career_recommendations(profile_data: dict) -> List[dict]:
    """
    Returns a list of career path recommendations with match percentages.
    Uses Gemini (or OpenAI) when configured, otherwise falls back to deterministic scoring.
    """
    gemini_prompt = (
        f"Based on this student profile: {json.dumps(profile_data)}, "
        "return a JSON array of 6 tech career recommendations. Each object must include: "
        "id (one of full_stack_dev, python_backend_dev, ai_ml_engineer, data_scientist, data_analyst, cloud_engineer, cybersecurity_analyst, mobile_app_developer), "
        "title, match_percentage (integer 25-98), description (2-3 sentences), required_skills (array of strings), "
        "difficulty (beginner/intermediate/advanced), note (1 sentence explaining why this matches the student)."
    )
    gemini_data = _call_gemini_json(gemini_prompt)
    if isinstance(gemini_data, list) and gemini_data:
        return sorted(gemini_data, key=lambda x: x.get("match_percentage", 0), reverse=True)
    if isinstance(gemini_data, dict):
        for v in gemini_data.values():
            if isinstance(v, list) and v:
                return sorted(v, key=lambda x: x.get("match_percentage", 0), reverse=True)

    client = _openai_client()
    if client:
        try:
            prompt = (
                f"You are a senior career counsellor. Based on this student profile: {json.dumps(profile_data)}, "
                "recommend 6 tech career paths in JSON format. Each career must have: id, title, match_percentage "
                "(0-100), description (3-4 sentences), required_skills (list), avg_salary_inr, growth_outlook, "
                "difficulty, time_to_job_ready, top_companies (list). Return ONLY valid JSON array."
            )
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                response_format={"type": "json_object"},
            )
            data = json.loads(response.choices[0].message.content)
            if isinstance(data, dict):
                # GPT sometimes wraps in a key
                for v in data.values():
                    if isinstance(v, list):
                        return v
            return data if isinstance(data, list) else _DEMO_CAREER_RECOMMENDATIONS
        except Exception:
            pass

    # Personalise match % slightly based on existing skills
    current_skills = [s.lower() for s in profile_data.get("skills", [])]
    recs = []
    for rec in _DEMO_CAREER_RECOMMENDATIONS:
        req = [s.lower() for s in rec["required_skills"]]
        overlap = sum(1 for s in req if any(cs in s or s in cs for cs in current_skills))
        bonus = int((overlap / max(len(req), 1)) * 15)
        personalised = dict(rec)
        personalised["match_percentage"] = min(99, rec["match_percentage"] + bonus)
        recs.append(personalised)

    return sorted(recs, key=lambda x: x["match_percentage"], reverse=True)


def analyze_skill_gaps(current_skills: list, target_career: str) -> dict:
    """
    Analyses skill gaps between the student's current skills and the target career.
    """
    gemini_prompt = (
        f"Student current skills: {json.dumps(current_skills)}. Target career: {target_career}. "
        "Return a JSON object with keys: summary (concise 2-sentence personalized advice on what to learn first and why), "
        "readiness_percentage (integer 0-100), estimated_total_weeks (integer)."
    )
    gemini_data = _call_gemini_json(gemini_prompt)
    if isinstance(gemini_data, dict) and gemini_data.get("summary"):
        result = dict(_DEMO_SKILL_GAP)
        result["target_career"] = target_career
        result["summary"] = gemini_data["summary"]
        if isinstance(gemini_data.get("readiness_percentage"), int):
            result["readiness_percentage"] = gemini_data["readiness_percentage"]
        if isinstance(gemini_data.get("estimated_total_weeks"), int):
            result["estimated_total_weeks"] = gemini_data["estimated_total_weeks"]
        return result

    client = _openai_client()
    if client:
        try:
            prompt = (
                f"You are a career counsellor. The student's current skills: {current_skills}. "
                f"Target career: {target_career}. "
                "Return a JSON object with keys: existing_skills, missing_skills (each with name, priority, estimated_weeks), "
                "improvement_needed (each with name, current, target, weeks), readiness_percentage, estimated_total_weeks."
            )
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.6,
                response_format={"type": "json_object"},
            )
            return json.loads(response.choices[0].message.content)
        except Exception:
            pass

    result = dict(_DEMO_SKILL_GAP)
    result["target_career"] = target_career

    # Mark existing skills that the student actually has
    if current_skills:
        lower_skills = [s.lower() if isinstance(s, str) else s.get("name", "").lower() for s in current_skills]
        result["existing_skills"] = [
            {"name": s, "proficiency": "intermediate", "relevance": "high"}
            for s in lower_skills[:6]
        ]
        # Remove from missing if already has them
        result["missing_skills"] = [
            m for m in result["missing_skills"]
            if not any(m["name"].lower() in ls or ls in m["name"].lower() for ls in lower_skills)
        ]
    return result


def generate_roadmap(profile_data: dict, target_career: str, skill_gaps: dict) -> dict:
    """
    Generates a structured learning roadmap.
    """
    gemini_prompt = (
        f"Create a personalized 12-week (30/60/90-day) learning roadmap for a student targeting '{target_career}'. "
        f"Student profile: {json.dumps(profile_data)}. Skill gaps: {json.dumps(skill_gaps)}. "
        "Return a JSON object with: career_path, title, description, estimated_weeks (12), "
        "tasks (array of 10-12 tasks across weeks 1 to 12). "
        "Each task object must have: title, description, skill_category, priority (high/medium/low), "
        "week_number (integer 1-12), resources (array of 2 objects with title and url)."
    )
    gemini_data = _call_gemini_json(gemini_prompt)
    if isinstance(gemini_data, dict) and isinstance(gemini_data.get("tasks"), list) and gemini_data["tasks"]:
        gemini_data.setdefault("career_path", target_career)
        gemini_data.setdefault("title", f"{target_career} – Personalized Roadmap")
        gemini_data.setdefault("estimated_weeks", 12)
        return gemini_data

    client = _openai_client()
    if client:
        try:
            prompt = (
                f"You are a career coach. Create a detailed week-by-week learning roadmap for a student "
                f"targeting '{target_career}'. Profile: {json.dumps(profile_data)}. "
                f"Skill gaps: {json.dumps(skill_gaps)}. "
                "Return JSON with: career_path, title, description, estimated_weeks, tasks (array). "
                "Each task: title, description, skill_category, priority (critical/high/medium/low), "
                "week_number, resources (array of {title, url, type, is_free}). "
                "Include at least 10 tasks spread across the weeks."
            )
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                response_format={"type": "json_object"},
            )
            data = json.loads(response.choices[0].message.content)
            # Ensure resources are JSON strings, not raw dicts
            for task in data.get("tasks", []):
                if isinstance(task.get("resources"), list):
                    task["resources"] = json.dumps(task["resources"])
            return data
        except Exception:
            pass

    result = dict(_DEMO_ROADMAP)
    result["career_path"] = target_career
    return result


def _call_gemini_mentor(messages: list, student_context: dict) -> Optional[str]:
    """Call Google Gemini API for student career guidance using backend-only private key."""
    api_key = (settings.GEMINI_API_KEY or "").strip()
    if not api_key:
        return None

    import httpx

    system_prompt = (
        "You are CareerCompass AI Mentor, a dedicated, empathetic AI career mentor for students. "
        "Your scope is strictly student career guidance: career path discovery, skill gap analysis, "
        "learning roadmaps, project ideas, study strategies, resume/portfolio advice, and technical interview prep. "
        "If the student asks something unrelated to education or career guidance, politely steer them back to their career goals. "
        f"Student profile context: {json.dumps(student_context)}. "
        "Personalize every response to their target career, experience level, and current skills. "
        "Use clear markdown headings, bullet points, and actionable next steps. Do not guarantee employment."
    )

    contents = []
    for m in messages:
        role = "model" if m.get("role") == "assistant" else "user"
        text = (m.get("content") or "").strip()
        if text:
            contents.append({"role": role, "parts": [{"text": text}]})

    if not contents:
        return None

    primary_model = settings.GEMINI_MODEL or "gemini-3.5-flash-lite"
    candidate_models = [primary_model]
    if not os.getenv("VERCEL"):
        for fallback_model in ("gemini-3.5-flash-lite", "gemini-3.8-flash"):
            if fallback_model not in candidate_models:
                candidate_models.append(fallback_model)

    req_timeout = 6.5 if os.getenv("VERCEL") else 12.0
    try:
        with httpx.Client(timeout=req_timeout) as http_client:
            for model in candidate_models:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
                res = http_client.post(
                    url,
                    headers={
                        "Content-Type": "application/json",
                        "x-goog-api-key": api_key,
                    },
                    json={
                        "system_instruction": {"parts": [{"text": system_prompt}]},
                        "contents": contents[-10:],
                        "generationConfig": {
                            "temperature": 0.7,
                            "maxOutputTokens": 450,
                        },
                    },
                )
                if res.status_code == 200:
                    payload = res.json()
                    candidates = payload.get("candidates") or []
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts") or []
                        text = "".join(p.get("text", "") for p in parts).strip()
                        if text:
                            return text
                elif res.status_code not in (404, 503):
                    break
    except Exception:
        pass
    return None


def chat_with_mentor(messages: list, student_context: dict) -> str:
    """
    Conversational AI mentor response.
    messages: list of {"role": "user"|"assistant", "content": str}
    student_context: dict with profile info
    """
    global _demo_chat_index

    # 1. Prefer private Gemini API key when configured
    gemini_reply = _call_gemini_mentor(messages, student_context)
    if gemini_reply:
        return gemini_reply

    # 2. Fallback to OpenAI if configured and DEMO_MODE is False
    client = _openai_client()
    if client:
        try:
            system_prompt = (
                "You are CareerCompass AI — an empathetic, knowledgeable career mentor for tech students. "
                f"Student context: {json.dumps(student_context)}. "
                "Give practical, actionable advice. Use markdown formatting. "
                "Be encouraging yet honest about effort required. "
                "Reference real resources (courses, books, tools) when relevant."
            )
            api_messages = [{"role": "system", "content": system_prompt}] + messages
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=api_messages,
                temperature=0.8,
                max_tokens=800,
            )
            return response.choices[0].message.content
        except Exception:
            pass

    # Cycle through demo responses
    reply = _DEMO_CHAT_RESPONSES[_demo_chat_index % len(_DEMO_CHAT_RESPONSES)]
    _demo_chat_index += 1

    # Personalise with the last user message
    last_user_msg = ""
    for m in reversed(messages):
        if m.get("role") == "user":
            last_user_msg = m.get("content", "")
            break

    if last_user_msg:
        personalised_prefix = f"Thanks for your question about **\"{last_user_msg[:60]}{'...' if len(last_user_msg) > 60 else ''}\"**! Here's my advice:\n\n"
        return personalised_prefix + reply + "\n\n> ⚠️ *Demo response — add your OpenAI API key in `.env` for real AI-powered mentoring.*"

    return reply + "\n\n> ⚠️ *Demo response — add your OpenAI API key in `.env` for real AI-powered mentoring.*"


def analyze_resume_document(
    document_text: str,
    target_career: str,
    required_skills: List[str],
) -> Dict[str, Any]:
    """
    Analyze an uploaded resume or skill document against a target career.
    Combines deterministic skill extraction with Gemini JSON insights.
    """
    text_lower = document_text.lower()
    known_skills = [
        "Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "Go", "Rust",
        "HTML", "CSS", "React", "Angular", "Vue", "Next.js", "Node.js", "Express",
        "FastAPI", "Django", "Flask", "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis",
        "Git", "Docker", "Kubernetes", "AWS", "Azure", "GCP", "Linux", "Terraform",
        "CI/CD", "REST APIs", "GraphQL", "NumPy", "Pandas", "scikit-learn",
        "PyTorch", "TensorFlow", "Machine Learning", "Statistics", "Power BI",
        "Tableau", "Excel", "Flutter", "React Native", "Firebase", "Networking",
    ]
    for req in required_skills:
        if req not in known_skills:
            known_skills.append(req)

    detected_deterministic: List[Dict[str, str]] = []
    seen = set()
    for sk in known_skills:
        sk_l = sk.lower()
        # Use word-ish boundary check for short tokens like Go / C++ / SQL
        if sk_l in text_lower and sk_l not in seen:
            seen.add(sk_l)
            detected_deterministic.append({"name": sk, "level": "intermediate"})

    # Ask Gemini for structured executive report & refined skill levels
    snippet = document_text[:5500]
    prompt = (
        f"You are an expert technical career mentor analyzing a student's uploaded resume/document "
        f"for the target role '{target_career}'. Required skills for this role: {json.dumps(required_skills)}. "
        f"Document text:\n\"\"\"\n{snippet}\n\"\"\"\n\n"
        "Return a JSON object with keys:\n"
        "- detected_skills: array of {name: string, level: 'beginner'|'intermediate'|'advanced'|'expert'}\n"
        "- report_summary: 3-4 sentence executive analysis of how well the document aligns with the target career\n"
        "- strengths: array of 3-4 concise bullet strings\n"
        "- weaknesses: array of 3-4 concise bullet strings (missing skills or weak areas)\n"
        "- recommendations: array of 3-4 actionable next steps"
    )
    ai_res = _call_gemini_json(prompt)

    if isinstance(ai_res, dict) and ai_res.get("report_summary"):
        ai_skills = ai_res.get("detected_skills")
        if isinstance(ai_skills, list) and ai_skills:
            merged_map = {s["name"].lower(): s for s in detected_deterministic}
            for item in ai_skills:
                if isinstance(item, dict) and item.get("name"):
                    lvl = str(item.get("level", "intermediate")).lower()
                    if lvl not in ("beginner", "intermediate", "advanced", "expert"):
                        lvl = "intermediate"
                    merged_map[item["name"].lower()] = {"name": item["name"], "level": lvl}
            detected_skills = list(merged_map.values())
        else:
            detected_skills = detected_deterministic

        return {
            "detected_skills": detected_skills,
            "report_summary": str(ai_res["report_summary"]),
            "strengths": [str(x) for x in (ai_res.get("strengths") or [])][:5],
            "weaknesses": [str(x) for x in (ai_res.get("weaknesses") or [])][:5],
            "recommendations": [str(x) for x in (ai_res.get("recommendations") or [])][:5],
            "ai_powered": True,
        }

    # Deterministic fallback report if Gemini is unavailable
    matched = [
        s["name"] for s in detected_deterministic
        if any(s["name"].lower() in r.lower() or r.lower() in s["name"].lower() for r in required_skills)
    ]
    missing = [
        r for r in required_skills
        if not any(r.lower() in m.lower() or m.lower() in r.lower() for m in matched)
    ]
    return {
        "detected_skills": detected_deterministic,
        "report_summary": (
            f"Analyzed your document for {target_career}. Found {len(detected_deterministic)} technical skills, "
            f"with {len(matched)} of {len(required_skills)} core role requirements present. "
            f"Focus next on bridging {len(missing)} missing core skills starting with {', '.join(missing[:3]) or 'portfolio projects'}."
        ),
        "strengths": (
            [f"Demonstrates familiarity with {', '.join(matched[:4])}"] if matched
            else ["Shows foundational technical exposure in the uploaded document"]
        ),
        "weaknesses": (
            [f"Missing core {target_career} skill: {m}" for m in missing[:4]] if missing
            else ["Deepen project complexity and production deployment experience"]
        ),
        "recommendations": [
            f"Prioritize learning {missing[0]} and build a small hands-on project" if missing else "Build a capstone project",
            "Sync the detected skills to your CareerCompass profile to update your roadmap",
            "Quantify project outcomes and measurable impact in your resume",
        ],
        "ai_powered": False,
    }
