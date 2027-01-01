import { apiFetch } from "@/lib/api";
import type { User } from "@/types";

export const userService = {
  async getUsers(): Promise<User[]> {
    const res = await apiFetch<User[]>("/users", {
      method: "GET",
    });
    return res.data;
  },
};