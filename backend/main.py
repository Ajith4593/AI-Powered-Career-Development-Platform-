from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database.db import init_db
from app.api import auth, profile, careers, skills, roadmap, chat, progress


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database tables on startup."""
    init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="AI-Powered Career Development Platform API",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(profile.router, prefix="/api/profile", tags=["Student Profile"])
app.include_router(careers.router, prefix="/api/careers", tags=["Careers"])
app.include_router(skills.router, prefix="/api/skills", tags=["Skills & Gap Analysis"])
app.include_router(roadmap.router, prefix="/api/roadmap", tags=["Learning Roadmap"])
app.include_router(chat.router, prefix="/api/chat", tags=["AI Career Mentor"])
app.include_router(progress.router, prefix="/api/progress", tags=["Progress & Dashboard"])


@app.get("/", tags=["Health"])
def root():
    return {
        "name": settings.APP_NAME,
        "status": "running",
        "demo_mode": settings.DEMO_MODE,
        "docs_url": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "demo_mode": settings.DEMO_MODE}
