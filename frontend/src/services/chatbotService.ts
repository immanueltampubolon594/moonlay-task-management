import { apiFetch } from "@/lib/api";
import type { ChatbotAskResponse } from "@/types";

export const chatbotService = {
  async ask(message: string): Promise<ChatbotAskResponse> {
    const res = await apiFetch<ChatbotAskResponse>("/chatbot/ask", {
      method: "POST",
      body: JSON.stringify({ message }),
    });
    return res.data;
  },
};