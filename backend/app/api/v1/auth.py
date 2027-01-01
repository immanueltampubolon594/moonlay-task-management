from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import LoginRequest, RegisterRequest, TokenData
from app.schemas.common import ApiResponse
from app.schemas.user import UserResponse
from app.services.auth_service import AuthService

router = APIRouter()


@router.post(
    "/login",
    response_model=ApiResponse[TokenData],
    summary="Login pengguna dan dapatkan JWT access token",
)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
) -> ApiResponse[TokenData]:
    token_data = AuthService.login(db, payload)
    return ApiResponse(
        success=True,
        message="Login berhasil.",
        data=token_data,
    )


@router.post(
    "/register",
    response_model=ApiResponse[UserResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Daftarkan akun pengguna baru",
)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
) -> ApiResponse[UserResponse]:
    user = AuthService.register(db, payload)
    return ApiResponse(
        success=True,
        message="Registrasi akun berhasil.",
        data=UserResponse.model_validate(user),
    )


@router.get(
    "/me",
    response_model=ApiResponse[UserResponse],
    summary="Ambil profil pengguna yang sedang login",
)
def get_me(
    current_user: User = Depends(get_current_user),
) -> ApiResponse[UserResponse]:
    return ApiResponse(
        success=True,
        message="Profil pengguna berhasil diambil.",
        data=UserResponse.model_validate(current_user),
    )