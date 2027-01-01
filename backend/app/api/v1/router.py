from fastapi import APIRouter

from app.api.v1 import auth, chatbot, tasks, users

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["Tasks"])
api_router.include_router(chatbot.router, prefix="/chatbot", tags=["AI Chatbot"])