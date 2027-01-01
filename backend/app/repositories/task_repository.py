from datetime import date

from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models.task import Task, TaskStatus
from app.models.user import User


class TaskRepository:
    @staticmethod
    def get_by_id(db: Session, task_id: int) -> Task | None:
        stmt = (
            select(Task)
            .options(joinedload(Task.assignee))
            .where(Task.id == task_id)
        )
        return db.scalar(stmt)

    @staticmethod
    def get_all(
        db: Session,
        status: TaskStatus | None = None,
        assignee_id: int | None = None,
        deadline: date | None = None,
        deadline_from: date | None = None,
        deadline_to: date | None = None,
        search: str | None = None,
    ) -> list[Task]:
        stmt = select(Task).options(joinedload(Task.assignee))

        if status is not None:
            stmt = stmt.where(Task.status == status)
        if assignee_id is not None:
            stmt = stmt.where(Task.assignee_id == assignee_id)
        if deadline is not None:
            stmt = stmt.where(Task.deadline == deadline)
        if deadline_from is not None:
            stmt = stmt.where(Task.deadline >= deadline_from)
        if deadline_to is not None:
            stmt = stmt.where(Task.deadline <= deadline_to)
        if search:
            pattern = f"%{search.strip()}%"
            stmt = stmt.where(
                or_(Task.title.ilike(pattern), Task.description.ilike(pattern))
            )

        stmt = stmt.order_by(Task.deadline.asc(), Task.id.desc())
        return list(db.scalars(stmt).unique().all())

    @staticmethod
    def create(
        db: Session,
        title: str,
        description: str | None,
        status: TaskStatus,
        deadline: date,
        assignee_id: int,
    ) -> Task:
        task = Task(
            title=title.strip(),
            description=description.strip() if description else None,
            status=status,
            deadline=deadline,
            assignee_id=assignee_id,
        )
        db.add(task)
        db.commit()
        db.refresh(task)
        return TaskRepository.get_by_id(db, task.id)  # type: ignore[return-value]

    @staticmethod
    def update(db: Session, task: Task, **fields: object) -> Task:
        for key, value in fields.items():
            if value is not None or key == "description":
                setattr(task, key, value)
        db.commit()
        db.refresh(task)
        return TaskRepository.get_by_id(db, task.id)  # type: ignore[return-value]

    @staticmethod
    def delete(db: Session, task: Task) -> None:
        db.delete(task)
        db.commit()

    @staticmethod
    def get_statistics(db: Session, today: date) -> dict[str, int]:
        stmt = select(
            func.count(Task.id).label("total"),
            func.count(case((Task.status == TaskStatus.TODO, 1))).label("todo"),
            func.count(case((Task.status == TaskStatus.IN_PROGRESS, 1))).label(
                "in_progress"
            ),
            func.count(case((Task.status == TaskStatus.DONE, 1))).label("done"),
            func.count(
                case(
                    (
                        (Task.deadline < today) & (Task.status != TaskStatus.DONE),
                        1,
                    )
                )
            ).label("overdue"),
        )
        row = db.execute(stmt).one()
        return {
            "total": row.total or 0,
            "todo": row.todo or 0,
            "in_progress": row.in_progress or 0,
            "done": row.done or 0,
            "overdue": row.overdue or 0,
        }

    @staticmethod
    def get_assignee_workload(db: Session) -> list[dict[str, object]]:
        stmt = (
            select(
                User.id.label("user_id"),
                User.name.label("name"),
                func.count(Task.id).label("total_tasks"),
                func.count(case((Task.status == TaskStatus.TODO, 1))).label(
                    "todo_count"
                ),
                func.count(case((Task.status == TaskStatus.IN_PROGRESS, 1))).label(
                    "in_progress_count"
                ),
                func.count(case((Task.status == TaskStatus.DONE, 1))).label(
                    "done_count"
                ),
            )
            .outerjoin(Task, Task.assignee_id == User.id)
            .group_by(User.id, User.name)
            .order_by(func.count(Task.id).desc(), User.name.asc())
        )
        rows = db.execute(stmt).all()
        return [
            {
                "user_id": row.user_id,
                "name": row.name,
                "total_tasks": row.total_tasks or 0,
                "todo_count": row.todo_count or 0,
                "in_progress_count": row.in_progress_count or 0,
                "done_count": row.done_count or 0,
            }
            for row in rows
        ]

    @staticmethod
    def search_for_chatbot(
        db: Session,
        status: TaskStatus | None = None,
        exclude_done: bool = False,
        assignee_name: str | None = None,
        search_title: str | None = None,
        deadline_exact: date | None = None,
        deadline_from: date | None = None,
        deadline_to: date | None = None,
        overdue_before: date | None = None,
    ) -> list[Task]:
        stmt = select(Task).join(Task.assignee).options(joinedload(Task.assignee))

        if status is not None:
            stmt = stmt.where(Task.status == status)
        if exclude_done:
            stmt = stmt.where(Task.status != TaskStatus.DONE)
        if assignee_name:
            stmt = stmt.where(User.name.ilike(f"%{assignee_name.strip()}%"))
        if search_title:
            stmt = stmt.where(Task.title.ilike(f"%{search_title.strip()}%"))
        if deadline_exact is not None:
            stmt = stmt.where(Task.deadline == deadline_exact)
        if deadline_from is not None:
            stmt = stmt.where(Task.deadline >= deadline_from)
        if deadline_to is not None:
            stmt = stmt.where(Task.deadline <= deadline_to)
        if overdue_before is not None:
            stmt = stmt.where(
                Task.deadline < overdue_before,
                Task.status != TaskStatus.DONE,
            )

        stmt = stmt.order_by(Task.deadline.asc(), Task.id.asc())
        return list(db.scalars(stmt).unique().all())