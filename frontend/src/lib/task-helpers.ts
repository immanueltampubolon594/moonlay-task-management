import type { TaskStatus } from "@/types";

export function getJakartaTodayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function formatDeadlineID(deadline: string): string {
  const [year, month, day] = deadline.split("-").map(Number);
  if (!year || !month || !day) return deadline;

  const dateObj = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dateObj);
}

export type DeadlineUrgency = "done" | "overdue" | "today" | "soon" | "normal";

export function getDeadlineInfo(
  deadline: string,
  status: TaskStatus
): { urgency: DeadlineUrgency; label: string } {
  if (status === "Done") {
    return { urgency: "done", label: "Selesai" };
  }

  const todayISO = getJakartaTodayISO();
  const todayMs = Date.parse(`${todayISO}T00:00:00Z`);
  const deadlineMs = Date.parse(`${deadline}T00:00:00Z`);
  const diffDays = Math.round((deadlineMs - todayMs) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      urgency: "overdue",
      label: `Terlambat ${Math.abs(diffDays)} hari`,
    };
  }
  if (diffDays === 0) {
    return { urgency: "today", label: "Hari Ini" };
  }
  if (diffDays === 1) {
    return { urgency: "soon", label: "Besok" };
  }
  if (diffDays <= 3) {
    return { urgency: "soon", label: `${diffDays} hari lagi` };
  }
  return { urgency: "normal", label: `${diffDays} hari lagi` };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}