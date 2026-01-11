from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.conversation import Conversation, Message, ConversationType, MessageRole
from app.schemas.chat import (
    ChatRequest, ChatResponse, ConversationResponse, MessageResponse
)
from app.services.ai_service import get_ai_response, get_daily_checkin_message
from app.services.crisis_detector import detect_crisis, get_quick_replies_for_crisis

router = APIRouter(prefix="/chat", tags=["AI Chat"])


@router.post("/", response_model=ChatResponse)
async def send_message(
    chat_data: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a message to the AI chatbot."""
    # Get or create conversation
    if chat_data.conversation_id:
        conversation = db.query(Conversation).filter(
            Conversation.id == chat_data.conversation_id,
            Conversation.user_id == current_user.id
        ).first()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conversation = Conversation(
            user_id=current_user.id,
            type=ConversationType.FREE_CHAT.value
        )
        db.add(conversation)
        db.commit()
        db.refresh(conversation)
    
    # Save user message
    user_message = Message(
        conversation_id=conversation.id,
        role=MessageRole.USER.value,
        content=chat_data.message
    )
    db.add(user_message)
    db.commit()
    db.refresh(user_message)
    
    # Check for crisis
    is_crisis, crisis_level, crisis_data = detect_crisis(chat_data.message)
    
    # Get conversation history for context
    history = db.query(Message).filter(
        Message.conversation_id == conversation.id
    ).order_by(Message.created_at).limit(20).all()
    
    messages_for_ai = [
        {"role": msg.role, "content": msg.content}
        for msg in history
    ]
    
    # Get AI response
    if is_crisis and crisis_data:
        ai_content = crisis_data["message"]
        quick_replies = get_quick_replies_for_crisis(crisis_level)
    else:
        ai_content = await get_ai_response(messages_for_ai, current_user.name)
        quick_replies = None
    
    # Save AI response
    ai_message = Message(
        conversation_id=conversation.id,
        role=MessageRole.ASSISTANT.value,
        content=ai_content,
        extra_data={"crisis_level": crisis_level} if is_crisis else {}
    )
    db.add(ai_message)
    db.commit()
    db.refresh(ai_message)
    
    return ChatResponse(
        conversation_id=conversation.id,
        message=MessageResponse.model_validate(user_message),
        ai_response=MessageResponse.model_validate(ai_message),
        is_crisis=is_crisis,
        crisis_type=crisis_level,
        quick_replies=quick_replies
    )


@router.get("/daily-checkin")
async def get_daily_checkin(current_user: User = Depends(get_current_user)):
    """Get a daily check-in message."""
    message = get_daily_checkin_message(current_user.name)
    return {"message": message}


@router.get("/conversations", response_model=List[ConversationResponse])
async def get_conversations(
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's conversation history."""
    conversations = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).order_by(Conversation.updated_at.desc()).limit(limit).all()
    return conversations


@router.get("/conversations/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific conversation with messages."""
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return conversation


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a conversation."""
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    # Delete messages first
    db.query(Message).filter(Message.conversation_id == conversation_id).delete()
    db.delete(conversation)
    db.commit()
    
    return {"message": "Conversation deleted"}
