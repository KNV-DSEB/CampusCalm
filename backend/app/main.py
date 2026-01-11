from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import create_tables
from app.api import (
    auth_router, mood_router, chat_router,
    community_router, calendar_router, content_router
)

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    description="Your 24/7 Mental Health Companion for University Life",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware - allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix="/api")
app.include_router(mood_router, prefix="/api")
app.include_router(chat_router, prefix="/api")
app.include_router(community_router, prefix="/api")
app.include_router(calendar_router, prefix="/api")
app.include_router(content_router, prefix="/api")


@app.on_event("startup")
async def startup():
    """Initialize database tables on startup."""
    create_tables()


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Welcome to CampusCalm API 🌿",
        "tagline": "Your 24/7 Mental Health Companion for University Life",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "app": settings.APP_NAME}
