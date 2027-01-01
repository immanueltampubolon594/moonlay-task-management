from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import ApiResponse
from app.schemas.user import UserResponse
from app.services.user_service import UserService

router = APIRouter()


@router.get(
    "",
    response_model=ApiResponse[list[UserResponse]],
    summary="Ambil daftar seluruh user (untuk dropdown assignee)",
)
def list_users(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> ApiResponse[list[UserResponse]]:
    users = UserService.list_users(db)
    return ApiResponse(
        success=True,
        message="Daftar user berhasil diambil.",
        data=[UserResponse.model_validate(user) for user in users],
    )