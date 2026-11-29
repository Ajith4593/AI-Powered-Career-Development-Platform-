from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {},
    echo=False,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """Dependency to get a DB session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables in the database and seed initial student records."""
    from app.models import models  # noqa: F401 – ensures models are registered
    from app.database.seed import seed_initial_users

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_users(db)
    finally:
        db.close()
