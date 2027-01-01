from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.chatbot import ChatRequest, ChatResponse
from app.schemas.common import ApiResponse
from app.ai.chatbot_service import ChatbotService

router = APIRouter()


@router.post(
    "/ask",
    response_model=ApiResponse[ChatResponse],
    summary="Kirim pertanyaan seputar data task ke AI Chatbot (Google Gemini)",
)
def ask_chatbot(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> ApiResponse[ChatResponse]:
    result = ChatbotService.ask(db, payload.message)
    return ApiResponse(
        success=True,
        message="Jawaban berhasil didapatkan dari AI Chatbot.",
        data=ChatResponse(
            answer=result["answer"],
            tools_used=result["tools_used"],
        ),
    )