from datetime import date

from fastapi import APIRouter, Depends, Path, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.task import TaskStatus
from app.models.user import User
from app.schemas.common import ApiResponse
from app.schemas.task import (
    TaskCreate,
    TaskResponse,
    TaskStatsResponse,
    TaskStatusUpdate,
    TaskUpdate,
)
from app.services.task_service import TaskService

router = APIRouter()


@router.get(
    "/stats",
    response_model=ApiResponse[TaskStatsResponse],
    summary="Ambil ringkasan statistik task",
)
def get_task_stats(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> ApiResponse[TaskStatsResponse]:
    stats = TaskService.get_stats(db)
    return ApiResponse(
        success=True,
        message="Statistik task berhasil diambil.",
        data=TaskStatsResponse(**stats),
    )


@router.get(
    "",
    response_model=ApiResponse[list[TaskResponse]],
    summary="Ambil daftar seluruh task dengan opsi filter",
)
def list_tasks(
    status_filter: TaskStatus | None = Query(default=None, alias="status"),
    assignee_id: int | None = Query(default=None, gt=0),
    deadline: date | None = Query(default=None),
    deadline_from: date | None = Query(default=None),
    deadline_to: date | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> ApiResponse[list[TaskResponse]]:
    tasks = TaskService.list_tasks(
        db=db,
        status=status_filter,
        assignee_id=assignee_id,
        deadline=deadline,
        deadline_from=deadline_from,
        deadline_to=deadline_to,
        search=search,
    )
    return ApiResponse(
        success=True,
        message="Daftar task berhasil diambil.",
        data=[TaskResponse.model_validate(task) for task in tasks],
    )


@router.get(
    "/{task_id}",
    response_model=ApiResponse[TaskResponse],
    summary="Ambil detail satu task berdasarkan ID",
)
def get_task(
    task_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> ApiResponse[TaskResponse]:
    task = TaskService.get_task(db, task_id)
    return ApiResponse(
        success=True,
        message="Detail task berhasil diambil.",
        data=TaskResponse.model_validate(task),
    )


@router.post(
    "",
    response_model=ApiResponse[TaskResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Buat task baru",
)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> ApiResponse[TaskResponse]:
    task = TaskService.create_task(db, payload)
    return ApiResponse(
        success=True,
        message="Task berhasil dibuat.",
        data=TaskResponse.model_validate(task),
    )


@router.put(
    "/{task_id}",
    response_model=ApiResponse[TaskResponse],
    summary="Perbarui seluruh atau sebagian data task",
)
def update_task(
    payload: TaskUpdate,
    task_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> ApiResponse[TaskResponse]:
    task = TaskService.update_task(db, task_id, payload)
    return ApiResponse(
        success=True,
        message="Task berhasil diperbarui.",
        data=TaskResponse.model_validate(task),
    )


@router.patch(
    "/{task_id}/status",
    response_model=ApiResponse[TaskResponse],
    summary="Ubah status task secara cepat",
)
def update_task_status(
    payload: TaskStatusUpdate,
    task_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> ApiResponse[TaskResponse]:
    task = TaskService.update_task_status(db, task_id, payload)
    return ApiResponse(
        success=True,
        message="Status task berhasil diperbarui.",
        data=TaskResponse.model_validate(task),
    )


@router.delete(
    "/{task_id}",
    response_model=ApiResponse[None],
    summary="Hapus task berdasarkan ID",
)
def delete_task(
    task_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> ApiResponse[None]:
    TaskService.delete_task(db, task_id)
    return ApiResponse(
        success=True,
        message="Task berhasil dihapus.",
        data=None,
    )