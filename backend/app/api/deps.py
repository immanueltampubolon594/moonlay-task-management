from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import UnauthorizedException
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.user import User
from app.repositories.user_repository import UserRepository

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedException(
            message="Token autentikasi Bearer diperlukan."
        )

    try:
        payload = decode_access_token(credentials.credentials)
        subject = payload.get("sub")
        user_id = int(subject)
    except (ValueError, TypeError) as exc:
        raise UnauthorizedException(
            message="Token autentikasi tidak valid atau sudah kedaluwarsa."
        ) from exc

    user = UserRepository.get_by_id(db, user_id)
    if not user:
        raise UnauthorizedException(
            message="Akun pengguna tidak ditemukan."
        )
    return user