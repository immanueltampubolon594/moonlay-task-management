export type TaskStatus = "Todo" | "In Progress" | "Done";

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface UserSummary {
  id: number;
  name: string;
  email: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  deadline: string; // YYYY-MM-DD
  assignee_id: number;
  assignee: UserSummary;
  created_at: string;
  updated_at: string;
}

export interface TaskStats {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  overdue: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorDetail {
  code: string;
  details: unknown;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  error: ApiErrorDetail;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface TokenData {
  access_token: string;
  token_type: string;
  user: User;
}

export interface TaskCreatePayload {
  title: string;
  description?: string | null;
  status: TaskStatus;
  deadline: string;
  assignee_id: number;
}

export interface TaskUpdatePayload {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  deadline?: string;
  assignee_id?: number;
}

export interface TaskFilterParams {
  status?: TaskStatus | "ALL";
  assignee_id?: number | "ALL";
  deadline?: string;
  search?: string;
}

export interface ChatbotAskResponse {
  answer: string;
  tools_used: string[];
}