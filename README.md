# Moonlay TaskFlow

Aplikasi manajemen tugas tim berbasis web dengan **AI Chatbot** yang menjawab pertanyaan operasional berdasarkan data nyata di PostgreSQL.

Dibuat untuk **Front-End & Back-End Developer Intern Technical Test, Moonlay Technologies**.

`Next.js 16` · `TypeScript` · `Tailwind CSS` · `FastAPI` · `PostgreSQL` · `Google Gemini`

## Daftar Isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Instalasi](#instalasi)
- [Akun Demo](#akun-demo)
- [AI Chatbot](#ai-chatbot)
- [Database](#database)
- [Pengujian](#pengujian)
- [Dokumentasi API](#dokumentasi-api)

## Fitur

**Manajemen tugas**
- Dashboard ringkasan: Total, Todo, In Progress, Done, dan Overdue
- Dua tampilan: **List** dan **Kanban Board**
- Tambah, lihat detail, edit, dan hapus tugas (dengan konfirmasi)
- Ubah status cepat langsung dari tabel atau kartu
- Penanda deadline: Terlambat, Hari Ini, Besok, atau Selesai
- Filter berdasarkan status, assignee, dan deadline, serta pencarian judul atau deskripsi
- Daftar assignee diambil dari `GET /api/v1/users`

**Keamanan dan arsitektur**
- Autentikasi JWT dengan password hashing Argon2
- Backend berlapis: Router, Schema, Service, Repository, dan Model
- Foreign key `ON DELETE RESTRICT`, indexing, dan migrasi Alembic
- Seeder otomatis: 4 user dan 9 tugas demo

## Teknologi

| Layer | Teknologi |
|---|---|
| Frontend | Next.js 16 (App Router), React, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Lucide, Sonner |
| Backend | Python 3.12+, FastAPI, Pydantic v2 |
| ORM dan migrasi | SQLAlchemy 2.0, Psycopg 3, Alembic |
| Autentikasi | PyJWT, pwdlib (Argon2) |
| Database | PostgreSQL 16+ |
| AI | Google Gemini API (`google-genai`), Function Calling |
| Testing | pytest |

## Instalasi

### Prasyarat

- Python 3.12 atau lebih baru
- Node.js 20.9 atau lebih baru
- PostgreSQL 16 atau lebih baru (port 5432)
- API key dari [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Database

```bash
createdb -U postgres moonlay_tasks
```

### 2. Backend

```bash
cd backend
python -m venv .venv
```

Aktifkan virtual environment:

```powershell
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

```bash
# Linux / macOS
source .venv/bin/activate
```

Pasang dependensi:

```bash
pip install -r requirements.txt
```

Buat file `backend/.env`:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/moonlay_tasks
JWT_SECRET_KEY=ganti-dengan-string-acak-minimal-32-karakter
GEMINI_API_KEY=ganti-dengan-api-key-anda
GEMINI_MODEL=models/gemini-2.5-flash
```

Jalankan migrasi dan server:

```bash
alembic upgrade head
uvicorn app.main:app --reload
```

- REST API: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs

### 3. Frontend

Buka terminal baru:

```bash
cd frontend
npm install
```

Buat file `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
```

```bash
npm run dev
```

Buka http://localhost:3000.

## Akun Demo

Klik salah satu akun pada panel **1-Klik Akun Demo** di halaman login, lalu klik **Masuk**.

| Nama | Email | Password | Peran |
|---|---|---|---|
| Andi Pratama | andi@moonlay.com | password123 | Team Lead |
| Budi Santoso | budi@moonlay.com | password123 | Frontend Engineer |
| Citra Lestari | citra@moonlay.com | password123 | UI/UX Designer |
| Dewi Anggraini | dewi@moonlay.com | password123 | QA Engineer |

## AI Chatbot

Chatbot memakai **Gemini Function Calling**, bukan Text-to-SQL. Model hanya dapat memilih fungsi yang sudah didefinisikan, sehingga tidak bisa menulis atau menjalankan SQL sendiri.

### Alur kerja

```text
Pengguna
  │  1. Mengirim pertanyaan
  ▼
POST /api/v1/chatbot/ask
  │  2. Meneruskan pesan, system instruction, dan definisi tools
  ▼
Gemini API
  │  3. Memilih tool yang sesuai
  ▼
TaskTools → SQLAlchemy Repository → PostgreSQL
  │  4. Menjalankan query dan mengembalikan data
  ▼
Gemini API
  │  5. Menyusun jawaban dalam Bahasa Indonesia
  ▼
Chat Drawer (Next.js)
     6. Menampilkan jawaban dan badge tool yang dipakai
```

### Tools

| Tool | Fungsi |
|---|---|
| `get_tasks_by_deadline(scope, days_ahead)` | Tugas hari ini, mendekati deadline, atau terlambat |
| `get_task_statistics()` | Jumlah tugas per status dan overdue |
| `get_tasks_by_filter(status, exclude_done, assignee_name, search_title)` | Mencari tugas berdasarkan status, assignee, atau judul |
| `get_assignee_workload()` | Jumlah tugas tiap anggota |
| `get_registered_users()` | Daftar anggota tim |

### Pencegahan halusinasi

- Tanggal server dalam zona waktu WIB disisipkan ke system instruction
- Model diinstruksikan tidak mengarang jika hasil query kosong
- `password_hash` tidak pernah disertakan dalam respons tool

### Pertanyaan uji coba

Ekspektasi berikut berlaku untuk **data seeder yang belum diubah**.

| No | Pertanyaan | Tool | Jawaban yang diharapkan |
|---|---|---|---|
| 1 | Tugas apa saja yang deadlinenya hari ini? | `get_tasks_by_deadline` | 2 tugas: Implementasi Autentikasi JWT (Andi) dan Integrasi Dropdown Assignee di Frontend (Budi) |
| 2 | Berapa jumlah task yang sudah selesai? | `get_task_statistics` | 2 dari 9 tugas |
| 3 | Tampilkan semua task yang statusnya belum selesai. | `get_tasks_by_filter` | 7 tugas berstatus Todo dan In Progress |
| 4 | Siapa assignee dari task Implementasi Autentikasi JWT? | `get_tasks_by_filter` | Andi Pratama |
| 5 | Berapa jumlah task milik masing-masing assignee? | `get_assignee_workload` | Andi 4, Budi 2, Citra 2, Dewi 1 |
| 6 | Siapa yang memiliki task paling banyak? | `get_assignee_workload` | Andi Pratama, 4 tugas |
| 7 | Task apa saja yang mendekati deadline? | `get_tasks_by_deadline` | Tugas dengan deadline 1 sampai 3 hari ke depan |

## Database

Relasi `users` ke `tasks` adalah **one-to-many**. Diagram ERD: [`documentation/ERD/ERD_Moonlay_Task_Management.png`](documentation/ERD/ERD_Moonlay_Task_Management.png)

```mermaid
erDiagram
    users ||--o{ tasks : "ditugaskan"
    users {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        timestamptz created_at
    }
    tasks {
        int id PK
        varchar title
        text description
        int assignee_id FK
        varchar status "Todo, In Progress, Done"
        date deadline
        timestamptz created_at
        timestamptz updated_at
    }
```

## Pengujian

### Otomatis

```bash
cd backend
pytest -v
```

Mencakup health check, login valid, login dengan password salah, daftar tugas terautentikasi, dan daftar user.

### Manual

| Skenario | Langkah | Hasil yang diharapkan |
|---|---|---|
| Login | Pilih akun demo, klik **Masuk** | Muncul notifikasi dan masuk ke dashboard |
| Logout | Klik **Keluar** | Sesi dihapus dan kembali ke `/login` |
| Create | Klik **+ Task Baru**, isi form, simpan | Tugas muncul di baris teratas |
| Read | Klik judul tugas | Modal detail terbuka |
| Update | Klik ikon pensil, ubah status, simpan | Data diperbarui |
| Delete | Klik ikon hapus, lalu **Ya, Hapus Task** | Tugas terhapus permanen |
| Status cepat | Ubah status dari dropdown tabel | Badge dan kartu statistik ikut berubah |
| Kanban | Klik **Kanban**, pindahkan kartu | Kartu berpindah kolom |
| Filter | Pilih status atau assignee, ketik kata kunci, lalu **Reset** | Daftar tersaring lalu kembali penuh |

## Dokumentasi API

File Postman (v2.1) ada di `documentation/postman/`:

- `Moonlay_Task_API.postman_collection.json`
- `Moonlay_Local.postman_environment.json`

Cara pakai:

1. Di Postman, klik **Import** lalu pilih kedua file.
2. Pilih environment **Moonlay Local Environment**.
3. Jalankan **Authentication → Login (Auto Save Token)**.
4. Token tersimpan otomatis di `{{token}}`, sehingga request Tasks, Users, dan AI Chatbot bisa langsung dijalankan.