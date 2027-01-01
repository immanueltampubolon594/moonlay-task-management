import { apiFetch } from "@/lib/api";
import type { LoginPayload, RegisterPayload, TokenData, User } from "@/types";

export const authService = {
  async login(payload: LoginPayload): Promise<TokenData> {
    const res = await apiFetch<TokenData>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async register(payload: RegisterPayload): Promise<User> {
    const res = await apiFetch<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getMe(): Promise<User> {
    const res = await apiFetch<User>("/auth/me", {
      method: "GET",
    });
    return res.data;
  },
};