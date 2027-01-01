"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Database,
  Loader2,
  Send,
  User,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiClientError } from "@/lib/api";
import { chatbotService } from "@/services/chatbotService";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  toolsUsed?: string[];
  timestamp: string;
}

interface ChatbotDrawerProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  "Tugas apa saja yang deadlinenya hari ini?",
  "Berapa jumlah task yang sudah selesai?",
  "Tampilkan semua task yang statusnya belum selesai.",
  "Siapa yang memiliki task paling banyak?",
  "Task apa saja yang mendekati deadline?",
];

// Helper parser Markdown sederhana agar **bold** dan * bullet tampil cantik
function renderMarkdownContent(content: string) {
  const lines = content.split("\n");

  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={lineIdx} className="h-2" />;
    }

    const isBullet = trimmed.startsWith("* ") || trimmed.startsWith("- ");
    const isNumbered = /^\d+\.\s/.test(trimmed);

    // Ambil isi teks setelah simbol list
    let textToParse = trimmed;
    if (isBullet) {
      textToParse = trimmed.slice(2);
    } else if (isNumbered) {
      textToParse = trimmed.replace(/^\d+\.\s/, "");
    }

    // Split untuk mendeteksi **tebal**
    const parts = textToParse.split(/(\*\*.*?\*\*)/g);
    const parsedText = parts.map((part, partIdx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={partIdx} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={partIdx}>{part}</span>;
    });

    if (isBullet) {
      return (
        <div key={lineIdx} className="flex items-start gap-2 pl-3 py-0.5">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
          <div className="flex-1 leading-relaxed">{parsedText}</div>
        </div>
      );
    }

    if (isNumbered) {
      const numberMatch = trimmed.match(/^(\d+)\./);
      const num = numberMatch ? numberMatch[1] : "•";
      return (
        <div key={lineIdx} className="flex items-start gap-2 pl-1 py-1 font-medium">
          <span className="shrink-0 text-sky-700 font-bold">{num}.</span>
          <div className="flex-1 leading-relaxed">{parsedText}</div>
        </div>
      );
    }

    return (
      <p key={lineIdx} className="leading-relaxed py-0.5">
        {parsedText}
      </p>
    );
  });
}

export function ChatbotDrawer({ open, onClose }: ChatbotDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Halo! Saya adalah Asisten AI Moonlay TaskFlow. Anda bisa bertanya apa saja mengenai tugas, deadline, status pekerjaan, dan beban kerja tim berdasarkan data PostgreSQL terkini.",
      timestamp: "Sekarang",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function handleSend(textToSend?: string) {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const result = await chatbotService.ask(query);
      const botMessage: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: "bot",
        text: result.answer,
        toolsUsed: result.tools_used,
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      const errMsg =
        err instanceof ApiClientError
          ? err.message
          : "Maaf, terjadi kesalahan saat menghubungi asisten AI.";
      const errorBotMessage: ChatMessage = {
        id: `b-err-${Date.now()}`,
        sender: "bot",
        text: `⚠️ ${errMsg}`,
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, errorBotMessage]);
    } finally {
      setIsLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs transition-opacity">
      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header Drawer */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600 text-white shadow-xs">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold text-slate-900">
                  AI Task Assistant
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Gemini Online
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Data real-time dari PostgreSQL
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0 text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Quick Prompt Chips */}
        <div className="border-b border-slate-100 bg-white px-3 py-2.5">
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Pertanyaan Cepat (Technical Test):
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => handleSend(prompt)}
                className="shrink-0 rounded-full border border-sky-200 bg-sky-50/70 px-2.5 py-1 text-[11px] text-sky-700 hover:bg-sky-100 transition-colors disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Daftar Chat */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
          {messages.map((m) => {
            const isUser = m.sender === "user";

            return (
              <div
                key={m.id}
                className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white text-xs">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-2xs ${
                    isUser
                      ? "bg-sky-600 text-white rounded-br-xs"
                      : "bg-slate-100 text-slate-800 rounded-bl-xs"
                  }`}
                >
                  <div className="text-xs sm:text-sm">
                    {isUser ? m.text : renderMarkdownContent(m.text)}
                  </div>

                  {/* Badge Transparansi Tool Digunakan */}
                  {m.toolsUsed && m.toolsUsed.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex flex-wrap gap-1 items-center">
                      <span className="text-[10px] text-slate-500 font-medium inline-flex items-center gap-1">
                        <Database className="h-3 w-3 text-sky-600" />
                        Tool DB:
                      </span>
                      {m.toolsUsed.map((tool) => (
                        <span
                          key={tool}
                          className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700 border border-slate-200 shadow-3xs"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    className={`mt-1 text-[10px] ${
                      isUser ? "text-sky-100 text-right" : "text-slate-400"
                    }`}
                  >
                    {m.timestamp}
                  </div>
                </div>

                {isUser && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white text-xs">
                    <User className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 w-fit">
              <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
              <span>Memproses data dengan Gemini &amp; query PostgreSQL...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Pesan */}
        <div className="border-t border-slate-200 p-3 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <Input
              type="text"
              placeholder="Tanyakan sesuatu tentang data task..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-sky-600 hover:bg-sky-700 text-white shrink-0"
              size="sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="mt-1.5 text-center text-[10px] text-slate-400">
            Didukung oleh Google Gemini Function Calling ke database PostgreSQL.
          </p>
        </div>
      </div>
    </div>
  );
}