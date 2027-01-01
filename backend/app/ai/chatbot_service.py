from datetime import datetime
from typing import Any

from google import genai
from google.genai import types
from sqlalchemy.orm import Session

from app.ai.tools import ALL_CHATBOT_TOOLS, current_db
from app.core.config import get_settings
from app.core.exceptions import BadRequestException


class ChatbotService:
    @staticmethod
    def ask(db: Session, message: str) -> dict[str, Any]:
        settings = get_settings()

        if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY.startswith("masukkan-"):
            raise BadRequestException(
                message="GEMINI_API_KEY belum dikonfigurasi di file backend/.env."
            )

        client = genai.Client(api_key=settings.GEMINI_API_KEY)

        # Pasang sesi DB ke contextvar
        token = current_db.set(db)

        today_str = datetime.now(settings.tz).strftime("%Y-%m-%d")
        system_instruction = (
            f"Anda adalah asisten AI resmi untuk Moonlay Task Management (Moonlay TaskFlow).\n"
            f"Tanggal server saat ini adalah {today_str} (Zona Waktu Asia/Jakarta / WIB).\n"
            f"PANDUAN UTAMA:\n"
            f"1. Jawab selalu dalam Bahasa Indonesia yang ramah, sopan, dan terstruktur rapi dengan markdown (bullet points/bold).\n"
            f"2. Jawab HANYA menggunakan data faktual yang didapatkan dari pemanggilan tool (database PostgreSQL).\n"
            f"3. DILARANG KERAS mengarang/berhalusinasi judul tugas, assignee, ataupun tanggal deadline.\n"
            f"4. Jika data kosong (tidak ada task yang cocok), sampaikan dengan jujur dan jelas bahwa data tidak ditemukan.\n"
            f"5. Jangan pernah menyebutkan hash password atau data rahasia server."
        )

        try:
            chat = client.chats.create(
                model=settings.GEMINI_MODEL,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    tools=ALL_CHATBOT_TOOLS,
                    temperature=0.2,
                ),
            )

            response = chat.send_message(message)

            # Ekstrak nama tools yang dipanggil dari riwayat chat
            tools_used: list[str] = []
            for msg in chat.get_history():
                for part in msg.parts:
                    if hasattr(part, "function_call") and part.function_call:
                        tools_used.append(part.function_call.name)

            answer = response.text or "Selesai memproses data."
            return {
                "answer": answer,
                "tools_used": list(dict.fromkeys(tools_used)),
            }
        finally:
            current_db.reset(token)