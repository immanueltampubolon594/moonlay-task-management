"use client";

import { Calendar, ChevronLeft, ChevronRight, Eye, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatDeadlineID,
  getDeadlineInfo,
  getInitials,
} from "@/lib/task-helpers";
import type { Task, TaskStatus } from "@/types";

interface TaskKanbanViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}

const COLUMNS: { id: TaskStatus; label: string; badgeColor: string }[] = [
  { id: "Todo", label: "Todo", badgeColor: "bg-slate-100 text-slate-700" },
  {
    id: "In Progress",
    label: "In Progress",
    badgeColor: "bg-amber-100 text-amber-800",
  },
  { id: "Done", label: "Done", badgeColor: "bg-emerald-100 text-emerald-800" },
];

export function TaskKanbanView({
  tasks,
  onSelectTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
}: TaskKanbanViewProps) {
  function getAdjacentStatus(
    current: TaskStatus,
    direction: "prev" | "next"
  ): TaskStatus | null {
    if (direction === "prev") {
      if (current === "In Progress") return "Todo";
      if (current === "Done") return "In Progress";
      return null;
    }
    if (current === "Todo") return "In Progress";
    if (current === "In Progress") return "Done";
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);

        return (
          <div
            key={col.id}
            className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-3"
          >
            {/* Header Kolom */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {col.label}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${col.badgeColor}`}
                >
                  {colTasks.length}
                </span>
              </div>
            </div>

            {/* Daftar Kartu Task */}
            <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[calc(100vh-320px)] pr-1">
              {colTasks.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 bg-white/60 p-6 text-center text-xs text-slate-400">
                  Belum ada task di kolom ini
                </div>
              ) : (
                colTasks.map((task) => {
                  const deadlineInfo = getDeadlineInfo(
                    task.deadline,
                    task.status
                  );
                  const prevStatus = getAdjacentStatus(task.status, "prev");
                  const nextStatus = getAdjacentStatus(task.status, "next");

                  return (
                    <Card
                      key={task.id}
                      className="border-slate-200 bg-white shadow-xs hover:border-slate-300 transition-all"
                    >
                      <CardHeader className="p-3.5 pb-2 space-y-1">
                        <button
                          type="button"
                          onClick={() => onSelectTask(task)}
                          className="text-left font-medium text-slate-900 hover:text-sky-600 transition-colors text-sm line-clamp-2"
                        >
                          {task.title}
                        </button>
                        {task.description && (
                          <p className="text-xs text-slate-500 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                      </CardHeader>

                      <CardContent className="p-3.5 pt-0 space-y-3">
                        {/* Assignee & Deadline */}
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                          <div
                            className="flex items-center gap-1.5"
                            title={`Assignee: ${task.assignee.name}`}
                          >
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-700">
                              {getInitials(task.assignee.name)}
                            </div>
                            <span className="text-xs text-slate-600 max-w-[100px] truncate">
                              {task.assignee.name}
                            </span>
                          </div>

                          <Badge
                            variant="outline"
                            className={`text-[10px] font-medium ${
                              deadlineInfo.urgency === "overdue"
                                ? "border-red-200 bg-red-50 text-red-700"
                                : deadlineInfo.urgency === "today"
                                ? "border-amber-200 bg-amber-50 text-amber-700 font-semibold"
                                : deadlineInfo.urgency === "soon"
                                ? "border-sky-200 bg-sky-50 text-sky-700"
                                : deadlineInfo.urgency === "done"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-slate-50 text-slate-600"
                            }`}
                          >
                            {deadlineInfo.label}
                          </Badge>
                        </div>

                        {/* Baris Tombol Aksi */}
                        <div className="flex items-center justify-between pt-1">
                          {/* Tombol Pindah Kolom Kiri/Kanan */}
                          <div className="inline-flex items-center gap-1">
                            {prevStatus && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-6 px-1.5 text-[10px]"
                                onClick={() =>
                                  onStatusChange(task, prevStatus)
                                }
                                title={`Pindahkan ke ${prevStatus}`}
                              >
                                <ChevronLeft className="h-3 w-3 mr-0.5" />
                                {prevStatus}
                              </Button>
                            )}
                            {nextStatus && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-6 px-1.5 text-[10px]"
                                onClick={() =>
                                  onStatusChange(task, nextStatus)
                                }
                                title={`Pindahkan ke ${nextStatus}`}
                              >
                                {nextStatus}
                                <ChevronRight className="h-3 w-3 ml-0.5" />
                              </Button>
                            )}
                          </div>

                          {/* Tombol Detail, Edit, Hapus */}
                          <div className="inline-flex items-center gap-0.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-slate-400 hover:text-slate-900"
                              onClick={() => onSelectTask(task)}
                              title="Lihat Detail"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-slate-400 hover:text-sky-600"
                              onClick={() => onEditTask(task)}
                              title="Edit Task"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-slate-400 hover:text-red-600"
                              onClick={() => onDeleteTask(task)}
                              title="Hapus Task"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}