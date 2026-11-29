import os
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.db import get_db

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


# ---------------------------------------------------------------------------
# Password utilities
# ---------------------------------------------------------------------------

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


# ---------------------------------------------------------------------------
# JWT utilities
# ---------------------------------------------------------------------------

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta if expires_delta else timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None


# ---------------------------------------------------------------------------
# FastAPI dependency – current authenticated user
# ---------------------------------------------------------------------------

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    from app.models.models import StudentProfile, User  # local import to avoid circular refs

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    user_id: Optional[int] = payload.get("sub")
    if user_id is None:
        raise credentials_exception

    email: Optional[str] = payload.get("email")
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None and email:
        user = db.query(User).filter(User.email == email).first()

    # Re-hydrate user in ephemeral /tmp SQLite on Vercel serverless across cold instances
    if user is None and os.getenv("VERCEL") and "sqlite" in settings.DATABASE_URL and email:
        user = User(
            email=email,
            hashed_password=get_password_hash(token[-16:]),
            full_name=payload.get("full_name") or email.split("@")[0],
            is_active=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        db.add(
            StudentProfile(
                user_id=user.id,
                profile_completion=15,
                career_readiness_score=0,
                learning_streak=1,
                skills_mastered=0,
            )
        )
        db.commit()

    if user is None or not user.is_active:
        raise credentials_exception
    return user
