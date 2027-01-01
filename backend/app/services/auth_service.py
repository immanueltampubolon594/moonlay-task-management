from sqlalchemy.orm import Session

from app.core.exceptions import ConflictException, UnauthorizedException
from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenData
from app.schemas.user import UserResponse


class AuthService:
    @staticmethod
    def register(db: Session, payload: RegisterRequest) -> User:
        existing_user = UserRepository.get_by_email(db, payload.email)
        if existing_user:
            raise ConflictException(
                message="Email sudah terdaftar, silakan gunakan email lain."
            )

        hashed = hash_password(payload.password)
        return UserRepository.create(
            db=db,
            name=payload.name,
            email=payload.email,
            password_hash=hashed,
        )

    @staticmethod
    def login(db: Session, payload: LoginRequest) -> TokenData:
        user = UserRepository.get_by_email(db, payload.email)
        if not user or not verify_password(payload.password, user.password_hash):
            raise UnauthorizedException(
                message="Email atau password tidak valid."
            )

        access_token = create_access_token(
            subject=user.id,
            extra_claims={"email": user.email, "name": user.name},
        )
        return TokenData(
            access_token=access_token,
            token_type="bearer",
            user=UserResponse.model_validate(user),
        )