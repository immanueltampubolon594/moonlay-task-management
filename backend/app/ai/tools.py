from contextvars import ContextVar
from datetime import datetime, timedelta
from typing import Any

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.task import Task, TaskStatus
from app.repositories.task_repository import TaskRepository
from app.repositories.user_repository import UserRepository

# Context variable untuk mengalirkan session DB secara aman ke fungsi tool
current_db: ContextVar[Session | None] = ContextVar("current_db", default=None)


def get_current_db() -> Session:
    db = current_db.get()
    if db is None:
        raise RuntimeError("Database session belum diinisialisasi dalam context.")
    return db


def serialize_task(task: Task) -> dict[str, Any]:
    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "status": task.status.value,
        "deadline": task.deadline.isoformat(),
        "assignee_name": task.assignee.name if task.assignee else "Belum Ditentukan",
    }


def get_task_statistics() -> dict[str, Any]:
    """Mengambil ringkasan statistik jumlah seluruh task (total, todo, in_progress, done, dan overdue/terlambat)."""
    db = get_current_db()
    settings = get_settings()
    today = datetime.now(settings.tz).date()
    stats = TaskRepository.get_statistics(db, today)
    return {
        "as_of_date": today.isoformat(),
        "statistics": stats,
    }


def get_tasks_by_filter(
    status: str | None = None,
    exclude_done: bool = False,
    assignee_name: str | None = None,
    search_title: str | None = None,
) -> dict[str, Any]:
    """Mencari daftar task berdasarkan status ('Todo', 'In Progress', 'Done'), atau exclude_done=True jika user meminta task yang belum selesai, atau nama assignee, atau kata kunci judul."""
    db = get_current_db()
    valid_status = None
    if status:
        normalized = status.strip().title()
        if normalized in [e.value for e in TaskStatus]:
            valid_status = TaskStatus(normalized)

    tasks = TaskRepository.search_for_chatbot(
        db=db,
        status=valid_status,
        exclude_done=exclude_done,
        assignee_name=assignee_name,
        search_title=search_title,
    )
    return {
        "total_found": len(tasks),
        "tasks": [serialize_task(t) for t in tasks],
    }


def get_tasks_by_deadline(
    scope: str = "today",
    days_ahead: int = 3,
) -> dict[str, Any]:
    """Mengambil task berdasarkan kriteria deadline: 'today' untuk deadline hari ini, 'upcoming' untuk mendekati deadline, atau 'overdue' untuk yang terlambat."""
    db = get_current_db()
    settings = get_settings()
    today = datetime.now(settings.tz).date()

    if scope == "today":
        tasks = TaskRepository.search_for_chatbot(db=db, deadline_exact=today)
    elif scope == "overdue":
        tasks = TaskRepository.search_for_chatbot(db=db, overdue_before=today)
    elif scope == "upcoming":
        target = today + timedelta(days=max(1, days_ahead))
        tasks = TaskRepository.search_for_chatbot(
            db=db,
            exclude_done=True,
            deadline_from=today,
            deadline_to=target,
        )
    else:
        tasks = TaskRepository.search_for_chatbot(db=db, deadline_exact=today)

    return {
        "today_date": today.isoformat(),
        "scope": scope,
        "total_found": len(tasks),
        "tasks": [serialize_task(t) for t in tasks],
    }


def get_assignee_workload() -> dict[str, Any]:
    """Mengambil informasi beban kerja dan total task milik masing-masing assignee, serta siapa yang memiliki task paling banyak."""
    db = get_current_db()
    workload = TaskRepository.get_assignee_workload(db)
    return {
        "total_assignees": len(workload),
        "workload": workload,
    }


def get_registered_users() -> dict[str, Any]:
    """Mengambil daftar seluruh nama anggota tim/user yang terdaftar di sistem."""
    db = get_current_db()
    users = UserRepository.get_all(db)
    return {
        "total_users": len(users),
        "users": [{"id": u.id, "name": u.name, "email": u.email} for u in users],
    }


# Daftar fungsi murni untuk didaftarkan ke Gemini
ALL_CHATBOT_TOOLS = [
    get_task_statistics,
    get_tasks_by_filter,
    get_tasks_by_deadline,
    get_assignee_workload,
    get_registered_users,
]