import { apiFetch } from "@/lib/api";
import type {
  Task,
  TaskCreatePayload,
  TaskFilterParams,
  TaskStats,
  TaskStatus,
  TaskUpdatePayload,
} from "@/types";

export const taskService = {
  async getTasks(filters?: TaskFilterParams): Promise<Task[]> {
    const params = new URLSearchParams();

    if (filters?.status && filters.status !== "ALL") {
      params.set("status", filters.status);
    }
    if (filters?.assignee_id && filters.assignee_id !== "ALL") {
      params.set("assignee_id", String(filters.assignee_id));
    }
    if (filters?.deadline) {
      params.set("deadline", filters.deadline);
    }
    if (filters?.search && filters.search.trim()) {
      params.set("search", filters.search.trim());
    }

    const query = params.toString();
    const endpoint = query ? `/tasks?${query}` : "/tasks";
    const res = await apiFetch<Task[]>(endpoint, { method: "GET" });
    return res.data;
  },

  async getStats(): Promise<TaskStats> {
    const res = await apiFetch<TaskStats>("/tasks/stats", { method: "GET" });
    return res.data;
  },

  async getTask(taskId: number): Promise<Task> {
    const res = await apiFetch<Task>(`/tasks/${taskId}`, { method: "GET" });
    return res.data;
  },

  async createTask(payload: TaskCreatePayload): Promise<Task> {
    const res = await apiFetch<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateTask(taskId: number, payload: TaskUpdatePayload): Promise<Task> {
    const res = await apiFetch<Task>(`/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateTaskStatus(taskId: number, status: TaskStatus): Promise<Task> {
    const res = await apiFetch<Task>(`/tasks/${taskId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  async deleteTask(taskId: number): Promise<void> {
    await apiFetch<null>(`/tasks/${taskId}`, {
      method: "DELETE",
    });
  },
};