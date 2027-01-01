from datetime import datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.task import Task, TaskStatus
from app.models.user import User


def seed_database(db: Session) -> bool:
    """Isi database dengan data demo awal jika tabel users masih kosong.
    Mengembalikan True jika seeding dijalankan, False jika data sudah ada.
    """
    existing_users = db.scalar(select(func.count()).select_from(User))
    if existing_users and existing_users > 0:
        return False

    settings = get_settings()
    today = datetime.now(settings.tz).date()
    demo_password_hash = hash_password("password123")

    users = [
        User(
            name="Andi Pratama",
            email="andi@moonlay.com",
            password_hash=demo_password_hash,
        ),
        User(
            name="Budi Santoso",
            email="budi@moonlay.com",
            password_hash=demo_password_hash,
        ),
        User(
            name="Citra Lestari",
            email="citra@moonlay.com",
            password_hash=demo_password_hash,
        ),
        User(
            name="Dewi Anggraini",
            email="dewi@moonlay.com",
            password_hash=demo_password_hash,
        ),
    ]
    db.add_all(users)
    db.flush()

    andi, budi, citra, dewi = users

    tasks = [
        Task(
            title="Setup Arsitektur Backend FastAPI",
            description="Inisialisasi struktur modular FastAPI, konfigurasi Pydantic settings, dan koneksi PostgreSQL.",
            status=TaskStatus.DONE,
            deadline=today - timedelta(days=3),
            assignee_id=andi.id,
        ),
        Task(
            title="Desain Skema Database & ERD",
            description="Merancang tabel users dan tasks beserta relasi foreign key di PostgreSQL dan dbdiagram.io.",
            status=TaskStatus.DONE,
            deadline=today - timedelta(days=1),
            assignee_id=citra.id,
        ),
        Task(
            title="Implementasi Autentikasi JWT",
            description="Membuat endpoint login, hashing password dengan Argon2, dan validasi Bearer token.",
            status=TaskStatus.IN_PROGRESS,
            deadline=today,
            assignee_id=andi.id,
        ),
        Task(
            title="Integrasi Dropdown Assignee di Frontend",
            description="Menghubungkan form pembuatan task di Next.js dengan endpoint GET /api/v1/users.",
            status=TaskStatus.IN_PROGRESS,
            deadline=today,
            assignee_id=budi.id,
        ),
        Task(
            title="Perbaiki Validasi Filter Tanggal",
            description="Menangani format tanggal dan zona waktu WIB pada filter deadline task.",
            status=TaskStatus.TODO,
            deadline=today - timedelta(days=2),
            assignee_id=budi.id,
        ),
        Task(
            title="Integrasi AI Chatbot Gemini",
            description="Menghubungkan Google Gemini API menggunakan Function Calling ke fungsi query PostgreSQL.",
            status=TaskStatus.IN_PROGRESS,
            deadline=today + timedelta(days=1),
            assignee_id=andi.id,
        ),
        Task(
            title="Buat Halaman Dashboard Task Board",
            description="Membangun tampilan list & kanban board dengan Tailwind CSS dan shadcn/ui.",
            status=TaskStatus.TODO,
            deadline=today + timedelta(days=2),
            assignee_id=citra.id,
        ),
        Task(
            title="Susun Dokumentasi API di Postman",
            description="Melengkapi Postman Collection dengan contoh request, response, dan environment variables.",
            status=TaskStatus.TODO,
            deadline=today + timedelta(days=3),
            assignee_id=dewi.id,
        ),
        Task(
            title="Tulis Unit & Integration Tests",
            description="Membuat automated testing menggunakan pytest untuk endpoint Auth, CRUD Task, dan Chatbot.",
            status=TaskStatus.TODO,
            deadline=today + timedelta(days=5),
            assignee_id=andi.id,
        ),
    ]
    db.add_all(tasks)
    db.commit()
    return True


if __name__ == "__main__":
    with SessionLocal() as session:
        seeded = seed_database(session)
        if seeded:
            print("Database berhasil diisi dengan 4 users dan 9 tasks demo!")
        else:
            print("Database sudah memiliki data. Seeding dilewati.")