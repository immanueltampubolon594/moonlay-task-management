"use client";

import { Calendar, CheckCircle2, Clock, Pencil, Trash2, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  formatDeadlineID,
  getDeadlineInfo,
  getInitials,
} from "@/lib/task-helpers";
import type { Task } from "@/types";

interface TaskDetailModalProps {
  task: Task | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskDetailModal({
  task,
  onOpenChange,
  onEdit,
  onDelete,
}: TaskDetailModalProps) {
  if (!task) return null;

  const deadlineInfo = getDeadlineInfo(task.deadline, task.status);

  return (
    <Dialog open={Boolean(task)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-white">
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-slate-400">
              Task #{task.id}
            </span>
            <Badge
              variant="outline"
              className={`text-xs ${
                task.status === "Done"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : task.status === "In Progress"
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              {task.status}
            </Badge>
          </div>
          <DialogTitle className="text-xl leading-snug">
            {task.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2 text-sm">
          {/* Deskripsi */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Deskripsi
            </p>
            <p className="mt-1 whitespace-pre-line text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-100">
              {task.description || "Tidak ada deskripsi untuk task ini."}
            </p>
          </div>

          {/* Info Assignee & Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Assignee */}
            <div className="rounded-lg border border-slate-200 p-3 space-y-1">
              <p className="text-xs font-medium text-slate-400">Assignee</p>
              <div className="flex items-center gap-2 pt-0.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                  {getInitials(task.assignee.name)}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-slate-900">
                    {task.assignee.name}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {task.assignee.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Deadline */}
            <div className="rounded-lg border border-slate-200 p-3 space-y-1">
              <p className="text-xs font-medium text-slate-400">Deadline</p>
              <div className="flex items-center justify-between pt-0.5">
                <span className="text-xs font-semibold text-slate-900">
                  {formatDeadlineID(task.deadline)}
                </span>
                <Badge
                  variant="outline"
                  className={`text-[10px] ${
                    deadlineInfo.urgency === "overdue"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : deadlineInfo.urgency === "today"
                      ? "border-amber-200 bg-amber-50 text-amber-700"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  {deadlineInfo.label}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-row items-center justify-between sm:justify-between gap-2 pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              onDelete(task);
            }}
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="mr-1.5 h-4 w-4" />
            Hapus
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Tutup
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onEdit(task);
              }}
              className="bg-sky-600 hover:bg-sky-700 text-white"
            >
              <Pencil className="mr-1.5 h-3.5 w-3.5" />
              Edit Task
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}