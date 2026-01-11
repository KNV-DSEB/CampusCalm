from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import random

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.community import CommunityPost, PostComment
from app.schemas.community import (
    PostCreate, PostResponse, CommentCreate, 
    CommentResponse, ReactionUpdate
)

router = APIRouter(prefix="/community", tags=["Community"])

# Anonymous names for posts
ANONYMOUS_NAMES = ["🌸", "🌿", "🌊", "🌙", "⭐", "🌻", "🦋", "🌈", "💜", "🍀"]


@router.post("/posts", response_model=PostResponse)
async def create_post(
    post_data: PostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new anonymous post."""
    post = CommunityPost(
        user_id=current_user.id,
        content=post_data.content,
        topic=post_data.topic,
        anonymous_name=random.choice(ANONYMOUS_NAMES),
        reactions={"heart": 0, "hug": 0, "strong": 0}
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    
    return PostResponse(
        id=post.id,
        content=post.content,
        topic=post.topic,
        anonymous_name=post.anonymous_name,
        reactions=post.reactions,
        created_at=post.created_at,
        comment_count=0
    )


@router.get("/posts", response_model=List[PostResponse])
async def get_posts(
    topic: str = None,
    limit: int = 20,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    """Get community posts, optionally filtered by topic."""
    query = db.query(CommunityPost).filter(CommunityPost.is_flagged == False)
    
    if topic and topic != "all":
        query = query.filter(CommunityPost.topic == topic)
    
    posts = query.order_by(CommunityPost.created_at.desc()).offset(offset).limit(limit).all()
    
    result = []
    for post in posts:
        comment_count = db.query(PostComment).filter(PostComment.post_id == post.id).count()
        result.append(PostResponse(
            id=post.id,
            content=post.content,
            topic=post.topic,
            anonymous_name=post.anonymous_name,
            reactions=post.reactions or {"heart": 0, "hug": 0, "strong": 0},
            created_at=post.created_at,
            comment_count=comment_count
        ))
    
    return result


@router.get("/posts/{post_id}", response_model=PostResponse)
async def get_post(post_id: int, db: Session = Depends(get_db)):
    """Get a specific post."""
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    comment_count = db.query(PostComment).filter(PostComment.post_id == post.id).count()
    
    return PostResponse(
        id=post.id,
        content=post.content,
        topic=post.topic,
        anonymous_name=post.anonymous_name,
        reactions=post.reactions or {"heart": 0, "hug": 0, "strong": 0},
        created_at=post.created_at,
        comment_count=comment_count
    )


@router.post("/posts/{post_id}/react")
async def react_to_post(
    post_id: int,
    reaction: ReactionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a reaction to a post."""
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    if reaction.reaction_type not in ["heart", "hug", "strong"]:
        raise HTTPException(status_code=400, detail="Invalid reaction type")
    
    reactions = post.reactions or {"heart": 0, "hug": 0, "strong": 0}
    reactions[reaction.reaction_type] = reactions.get(reaction.reaction_type, 0) + 1
    post.reactions = reactions
    
    db.commit()
    
    return {"message": "Reaction added", "reactions": reactions}


@router.get("/posts/{post_id}/comments", response_model=List[CommentResponse])
async def get_comments(post_id: int, db: Session = Depends(get_db)):
    """Get comments for a post."""
    comments = db.query(PostComment).filter(
        PostComment.post_id == post_id
    ).order_by(PostComment.created_at).all()
    return comments


@router.post("/posts/{post_id}/comments", response_model=CommentResponse)
async def create_comment(
    post_id: int,
    comment_data: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a comment to a post."""
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    comment = PostComment(
        post_id=post_id,
        user_id=current_user.id,
        content=comment_data.content,
        anonymous_name=random.choice(ANONYMOUS_NAMES)
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    
    return comment


@router.get("/topics")
async def get_topics():
    """Get available community topics."""
    return {
        "topics": [
            {"id": "all", "name": "Tất cả", "icon": "🌐"},
            {"id": "study", "name": "Học tập", "icon": "📚"},
            {"id": "career", "name": "Tìm việc", "icon": "💼"},
            {"id": "relationship", "name": "Quan hệ", "icon": "❤️"},
            {"id": "family", "name": "Gia đình", "icon": "🏠"},
            {"id": "general", "name": "Chung", "icon": "💭"}
        ]
    }
