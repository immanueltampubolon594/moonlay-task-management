from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundException
from app.models.user import User
from app.repositories.user_repository import UserRepository


class UserService:
    @staticmethod
    def list_users(db: Session) -> list[User]:
        return UserRepository.get_all(db)

    @staticmethod
    def get_user_by_id(db: Session, user_id: int) -> User:
        user = UserRepository.get_by_id(db, user_id)
        if not user:
            raise NotFoundException(
                message=f"User dengan ID {user_id} tidak ditemukan."
            )
        return user