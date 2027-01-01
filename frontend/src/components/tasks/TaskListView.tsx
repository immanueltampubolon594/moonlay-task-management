"use client";

import { Calendar, Eye, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatDeadlineID,
  getDeadlineInfo,
  getInitials,
} from "@/lib/task-helpers";
import type { Task, TaskStatus } from "@/types";

interface TaskListViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}

export function TaskListView({
  tasks,
  onSelectTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
}: TaskListViewProps) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-white p-12 text-center">
        <p className="text-sm font-medium text-slate-600">
          Tidak ada task yang cocok dengan kriteria pencarian atau filter.
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Coba ubah filter atau buat task baru menggunakan tombol di atas.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="border-b border-slate-100 bg-slate-50/60 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <tr>
              <th scope="col" className="px-5 py-3">
                Judul &amp; Deskripsi
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3">
                Assignee
              </th>
              <th scope="col" className="px-4 py-3">
                Deadline
              </th>
              <th scope="col" className="px-5 py-3 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const deadlineInfo = getDeadlineInfo(task.deadline, task.status);

              return (
                <tr
                  key={task.id}
                  className="hover:bg-slate-50/60 transition-colors"
                >
                  {/* Judul & Deskripsi */}
                  <td className="px-5 py-3.5 max-w-sm sm:max-w-md">
                    <button
                      type="button"
                      onClick={() => onSelectTask(task)}
                      className="text-left font-medium text-slate-900 hover:text-sky-600 transition-colors line-clamp-1"
                    >
                      {task.title}
                    </button>
                    {task.description && (
                      <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">
                        {task.description}
                      </p>
                    )}
                  </td>

                  {/* Status Dropdown Minimalis & Fungsional */}
                  <td className="px-4 py-3.5">
                    <Select
                      value={task.status}
                      onValueChange={(val) =>
                        onStatusChange(task, val as TaskStatus)
                      }
                    >
                      <SelectTrigger
                        className={`h-8 w-[130px] text-xs font-medium rounded-md border ${
                          task.status === "Done"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : task.status === "In Progress"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Todo">
                          <span className="flex items-center gap-1.5 text-slate-600 text-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                            Todo
                          </span>
                        </SelectItem>
                        <SelectItem value="In Progress">
                          <span className="flex items-center gap-1.5 text-amber-700 text-xs font-medium">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            In Progress
                          </span>
                        </SelectItem>
                        <SelectItem value="Done">
                          <span className="flex items-center gap-1.5 text-emerald-700 text-xs font-medium">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Done
                          </span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </td>

                  {/* Assignee Minimalis (Avatar Monokrom Bersih) */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[11px] font-medium text-white">
                        {getInitials(task.assignee.name)}
                      </div>
                      <div className="leading-tight">
                        <p className="text-xs font-medium text-slate-900">
                          {task.assignee.name}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate max-w-[120px]">
                          {task.assignee.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Deadline & Badge Urgensi Lembut */}
                  <td className="px-4 py-3.5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{formatDeadlineID(task.deadline)}</span>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-medium border px-1.5 py-0.5 rounded ${
                          deadlineInfo.urgency === "overdue"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : deadlineInfo.urgency === "today"
                            ? "border-amber-200 bg-amber-50 text-amber-700"
                            : deadlineInfo.urgency === "soon"
                            ? "border-sky-200 bg-sky-50 text-sky-700"
                            : deadlineInfo.urgency === "done"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-50 text-slate-500"
                        }`}
                      >
                        {deadlineInfo.label}
                      </Badge>
                    </div>
                  </td>

                  {/* Aksi Monokrom Rapi */}
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onSelectTask(task)}
                        title="Lihat Detail"
                        className="h-7 w-7 p-0 text-slate-400 hover:text-slate-800 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditTask(task)}
                        title="Edit Task"
                        className="h-7 w-7 p-0 text-slate-400 hover:text-slate-800 hover:bg-slate-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteTask(task)}
                        title="Hapus Task"
                        className="h-7 w-7 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}