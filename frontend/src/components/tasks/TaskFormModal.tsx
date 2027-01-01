"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getJakartaTodayISO } from "@/lib/task-helpers";
import type { Task, TaskCreatePayload, TaskStatus, User } from "@/types";

const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul task wajib diisi")
    .max(200, "Judul maksimal 200 karakter"),
  description: z.string().max(5000, "Deskripsi maksimal 5000 karakter").optional(),
  status: z.enum(["Todo", "In Progress", "Done"]),
  deadline: z.string().min(1, "Deadline wajib dipilih"),
  assignee_id: z.string().min(1, "Assignee wajib dipilih"),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

interface TaskFormModalProps {
  open: boolean;
  task: Task | null;
  users: User[];
  onOpenChange: (open: boolean) => void;
  onSubmitTask: (payload: TaskCreatePayload, editingTaskId?: number) => Promise<void>;
}

export function TaskFormModal({
  open,
  task,
  users,
  onOpenChange,
  onSubmitTask,
}: TaskFormModalProps) {
  const isEditing = Boolean(task);

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "Todo",
      deadline: getJakartaTodayISO(),
      assignee_id: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (task) {
        form.reset({
          title: task.title,
          description: task.description ?? "",
          status: task.status,
          deadline: task.deadline,
          assignee_id: String(task.assignee_id),
        });
      } else {
        form.reset({
          title: "",
          description: "",
          status: "Todo",
          deadline: getJakartaTodayISO(),
          assignee_id: users[0] ? String(users[0].id) : "",
        });
      }
    }
  }, [open, task, users, form]);

  async function handleFormSubmit(values: TaskFormValues) {
    const payload: TaskCreatePayload = {
      title: values.title.trim(),
      description: values.description?.trim() ? values.description.trim() : null,
      status: values.status as TaskStatus,
      deadline: values.deadline,
      assignee_id: Number(values.assignee_id),
    };
    await onSubmitTask(payload, task?.id);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-white">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Task" : "Buat Task Baru"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Perbarui detail tugas, status, deadline, atau penanggung jawab."
              : "Isi detail tugas baru dan pilih anggota tim sebagai assignee."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(handleFormSubmit)}
          className="space-y-4"
        >
          {/* Judul */}
          <div className="space-y-1.5">
            <Label htmlFor="task-title">
              Judul Task <span className="text-red-500">*</span>
            </Label>
            <Input
              id="task-title"
              placeholder="Contoh: Integrasi Payment Gateway"
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-red-600">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          {/* Deskripsi */}
          <div className="space-y-1.5">
            <Label htmlFor="task-description">Deskripsi</Label>
            <Textarea
              id="task-description"
              rows={3}
              placeholder="Tuliskan detail pekerjaan atau catatan tambahan..."
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-red-600">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          {/* Status & Deadline */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>
                Status <span className="text-red-500">*</span>
              </Label>
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Todo">Todo</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Done">Done</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-deadline">
                Deadline <span className="text-red-500">*</span>
              </Label>
              <Input
                id="task-deadline"
                type="date"
                {...form.register("deadline")}
              />
              {form.formState.errors.deadline && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.deadline.message}
                </p>
              )}
            </div>
          </div>

          {/* Assignee Dropdown (dari API /users) */}
          <div className="space-y-1.5">
            <Label>
              Assignee (Penanggung Jawab) <span className="text-red-500">*</span>
            </Label>
            <Controller
              control={form.control}
              name="assignee_id"
              render={({ field }) => (
                <Select
                  value={field.value || undefined}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih penanggung jawab task" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.name} ({u.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {form.formState.errors.assignee_id && (
              <p className="text-xs text-red-600">
                {form.formState.errors.assignee_id.message}
              </p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={form.formState.isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              className="bg-sky-600 hover:bg-sky-700 text-white"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : isEditing ? (
                "Simpan Perubahan"
              ) : (
                "Buat Task"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}