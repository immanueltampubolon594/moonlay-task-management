from datetime import date, datetime

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.exceptions import BadRequestException, NotFoundException
from app.models.task import Task, TaskStatus
from app.repositories.task_repository import TaskRepository
from app.repositories.user_repository import UserRepository
from app.schemas.task import TaskCreate, TaskStatusUpdate, TaskUpdate


class TaskService:
    @staticmethod
    def list_tasks(
        db: Session,
        status: TaskStatus | None = None,
        assignee_id: int | None = None,
        deadline: date | None = None,
        deadline_from: date | None = None,
        deadline_to: date | None = None,
        search: str | None = None,
    ) -> list[Task]:
        return TaskRepository.get_all(
            db=db,
            status=status,
            assignee_id=assignee_id,
            deadline=deadline,
            deadline_from=deadline_from,
            deadline_to=deadline_to,
            search=search,
        )

    @staticmethod
    def get_task(db: Session, task_id: int) -> Task:
        task = TaskRepository.get_by_id(db, task_id)
        if not task:
            raise NotFoundException(
                message=f"Task dengan ID {task_id} tidak ditemukan."
            )
        return task

    @staticmethod
    def create_task(db: Session, payload: TaskCreate) -> Task:
        assignee = UserRepository.get_by_id(db, payload.assignee_id)
        if not assignee:
            raise NotFoundException(
                message=f"Assignee dengan ID {payload.assignee_id} tidak ditemukan."
            )

        return TaskRepository.create(
            db=db,
            title=payload.title,
            description=payload.description,
            status=payload.status,
            deadline=payload.deadline,
            assignee_id=payload.assignee_id,
        )

    @staticmethod
    def update_task(db: Session, task_id: int, payload: TaskUpdate) -> Task:
        task = TaskService.get_task(db, task_id)
        updates = payload.model_dump(exclude_unset=True)

        if not updates:
            raise BadRequestException(
                message="Tidak ada data yang dikirim untuk diperbarui."
            )

        non_nullable_fields = {"title", "status", "deadline", "assignee_id"}
        for field in non_nullable_fields:
            if field in updates and updates[field] is None:
                raise BadRequestException(
                    message=f"Field '{field}' tidak boleh bernilai null."
                )

        if "assignee_id" in updates:
            assignee = UserRepository.get_by_id(db, updates["assignee_id"])
            if not assignee:
                raise NotFoundException(
                    message=f"Assignee dengan ID {updates['assignee_id']} tidak ditemukan."
                )

        if "description" in updates and isinstance(updates["description"], str):
            cleaned_desc = updates["description"].strip()
            updates["description"] = cleaned_desc if cleaned_desc else None

        return TaskRepository.update(db, task, **updates)

    @staticmethod
    def update_task_status(
        db: Session, task_id: int, payload: TaskStatusUpdate
    ) -> Task:
        task = TaskService.get_task(db, task_id)
        return TaskRepository.update(db, task, status=payload.status)

    @staticmethod
    def delete_task(db: Session, task_id: int) -> None:
        task = TaskService.get_task(db, task_id)
        TaskRepository.delete(db, task)

    @staticmethod
    def get_stats(db: Session) -> dict[str, int]:
        settings = get_settings()
        today = datetime.now(settings.tz).date()
        return TaskRepository.get_statistics(db, today)