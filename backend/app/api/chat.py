import os
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_current_user
from app.database.db import get_db
from app.models.models import ChatConversation, ChatMessage, Skill, StudentProfile, User
from app.schemas.schemas import (
    ChatMessageCreate,
    ChatMessageResponse,
    ConversationCreate,
    MessageResponse,
)
from app.services.ai.ai_service import chat_with_mentor

router = APIRouter()


@router.get("/conversations")
def list_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convos = (
        db.query(ChatConversation)
        .filter(ChatConversation.user_id == current_user.id)
        .order_by(ChatConversation.updated_at.desc())
        .all()
    )
    return [
        {
            "id": c.id,
            "title": c.title,
            "created_at": c.created_at.isoformat(),
            "updated_at": c.updated_at.isoformat(),
            "message_count": len(c.messages),
        }
        for c in convos
    ]


@router.post("/conversations", status_code=status.HTTP_201_CREATED)
def create_conversation(
    body: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo = ChatConversation(user_id=current_user.id, title=body.title or "New Conversation")
    db.add(convo)
    db.commit()
    db.refresh(convo)
    return {
        "id": convo.id,
        "title": convo.title,
        "created_at": convo.created_at.isoformat(),
        "updated_at": convo.updated_at.isoformat(),
        "message_count": 0,
    }


@router.get("/conversations/{conversation_id}/messages", response_model=List[ChatMessageResponse])
def get_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(ChatConversation)
        .filter(ChatConversation.id == conversation_id, ChatConversation.user_id == current_user.id)
        .first()
    )
    if not convo:
        if os.getenv("VERCEL") and "sqlite" in settings.DATABASE_URL:
            return []
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return convo.messages


@router.post("/conversations/{conversation_id}/messages", response_model=ChatMessageResponse)
def post_message_to_conversation(
    conversation_id: int,
    body: ChatMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(ChatConversation)
        .filter(ChatConversation.id == conversation_id, ChatConversation.user_id == current_user.id)
        .first()
    )
    if not convo:
        if os.getenv("VERCEL") and "sqlite" in settings.DATABASE_URL:
            convo = ChatConversation(
                user_id=current_user.id,
                title=body.content[:50] + ("..." if len(body.content) > 50 else ""),
            )
            db.add(convo)
            db.commit()
            db.refresh(convo)
        else:
            raise HTTPException(status_code=404, detail="Conversation not found.")

    user_msg = ChatMessage(conversation_id=convo.id, role="user", content=body.content)
    db.add(user_msg)
    db.commit()

    # Update title if first message
    if convo.title == "New Conversation":
        convo.title = body.content[:50] + ("..." if len(body.content) > 50 else "")
        db.commit()

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    skills = db.query(Skill).filter(Skill.user_id == current_user.id).all()

    student_context = {
        "name": current_user.full_name,
        "target_career": profile.target_career if profile else "Full Stack Developer",
        "experience_level": profile.experience_level if profile else "fresher",
        "skills": [s.name for s in skills],
    }
    history = [{"role": m.role, "content": m.content} for m in convo.messages]
    reply_text = chat_with_mentor(history, student_context)

    ai_msg = ChatMessage(conversation_id=convo.id, role="assistant", content=reply_text)
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)
    return ai_msg


@router.post("/message")
def quick_message(
    body: ChatMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo_id = body.conversation_id
    if not convo_id:
        convo = ChatConversation(user_id=current_user.id, title=body.content[:40])
        db.add(convo)
        db.commit()
        db.refresh(convo)
        convo_id = convo.id

    ai_msg = post_message_to_conversation(convo_id, body, current_user, db)
    return {"message": ai_msg, "conversation_id": convo_id}


@router.delete("/conversations/{conversation_id}", response_model=MessageResponse)
def delete_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(ChatConversation)
        .filter(ChatConversation.id == conversation_id, ChatConversation.user_id == current_user.id)
        .first()
    )
    if not convo:
        if os.getenv("VERCEL") and "sqlite" in settings.DATABASE_URL:
            convo = ChatConversation(
                user_id=current_user.id,
                title=body.content[:50] + ("..." if len(body.content) > 50 else ""),
            )
            db.add(convo)
            db.commit()
            db.refresh(convo)
        else:
            raise HTTPException(status_code=404, detail="Conversation not found.")
    db.delete(convo)
    db.commit()
    return MessageResponse(message="Conversation deleted", success=True)
