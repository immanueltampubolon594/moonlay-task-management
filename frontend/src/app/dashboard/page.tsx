"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api";
import { Navbar } from "@/components/layout/Navbar";
import { ChatbotDrawer } from "@/components/chatbot/ChatbotDrawer";
import { DeleteConfirmDialog } from "@/components/tasks/DeleteConfirmDialog";
import { TaskDetailModal } from "@/components/tasks/TaskDetailModal";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { TaskKanbanView } from "@/components/tasks/TaskKanbanView";
import { TaskListView } from "@/components/tasks/TaskListView";
import { TaskStatsCards } from "@/components/tasks/TaskStatsCards";
import { taskService } from "@/services/taskService";
import { userService } from "@/services/userService";
import type {
  Task,
  TaskCreatePayload,
  TaskFilterParams,
  TaskStats,
  TaskStatus,
  User,
} from "@/types";

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: isAuthLoading, logout } = useAuth();
  const router = useRouter();
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Data states
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);

  // UI & Loading states
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [filters, setFilters] = useState<TaskFilterParams>({
    status: "ALL",
    assignee_id: "ALL",
    deadline: "",
    search: "",
  });

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Proteksi rute: jika belum login, kembalikan ke /login
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthLoading, isAuthenticated, router]);

  // Load daftar user untuk assignee dropdown
  useEffect(() => {
    if (isAuthenticated) {
      userService
        .getUsers()
        .then(setUsers)
        .catch((err) => {
          console.error("Gagal memuat daftar user:", err);
        });
    }
  }, [isAuthenticated]);

  // Load tasks & stats berdasarkan filter
  const loadDashboardData = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [fetchedTasks, fetchedStats] = await Promise.all([
        taskService.getTasks(filters),
        taskService.getStats(),
      ]);
      setTasks(fetchedTasks);
      setStats(fetchedStats);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Gagal memuat data task.";
      toast.error(message);
    } finally {
      setIsLoadingData(false);
    }
  }, [isAuthenticated, filters]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Handlers CRUD
  async function handleSubmitTask(
    payload: TaskCreatePayload,
    editingTaskId?: number
  ) {
    try {
      if (editingTaskId) {
        await taskService.updateTask(editingTaskId, payload);
        toast.success("Task berhasil diperbarui!");
      } else {
        await taskService.createTask(payload);
        toast.success("Task baru berhasil dibuat!");
      }
      setIsFormOpen(false);
      setEditingTask(null);
      await loadDashboardData();
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Gagal menyimpan task.";
      toast.error(message);
    }
  }

  async function handleStatusChange(task: Task, nextStatus: TaskStatus) {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
    try {
      await taskService.updateTaskStatus(task.id, nextStatus);
      toast.success(`Status task diubah ke "${nextStatus}"`);
      const updatedStats = await taskService.getStats();
      setStats(updatedStats);
    } catch (err) {
      toast.error("Gagal memperbarui status task.");
      loadDashboardData();
    }
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await taskService.deleteTask(taskToDelete.id);
      toast.success("Task berhasil dihapus.");
      setTaskToDelete(null);
      await loadDashboardData();
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Gagal menghapus task.";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  }

  function handleResetFilters() {
    setFilters({
      status: "ALL",
      assignee_id: "ALL",
      deadline: "",
      search: "",
    });
  }

  function handleOpenCreate() {
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(task: Task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  if (isAuthLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-50/50 to-slate-100/60 flex flex-col">
      <Navbar
        user={user}
        onLogout={logout}
        onOpenChat={() => setIsChatOpen(true)}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Header Sapaan Pengguna & Status Workspace */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Workspace Overview
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Pantau progres pekerjaan tim dan evaluasi deadline tugas secara terpusat.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-medium self-start sm:self-auto bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-3xs">
            Zona Waktu: <span className="font-semibold text-slate-800">WIB (Asia/Jakarta)</span>
          </div>
        </div>

        {/* 5 KPI Metric Cards */}
        <TaskStatsCards stats={stats} isLoading={isLoadingData} />

        {/* Toolbar Filter & View Mode Toggle */}
        <TaskFilters
          filters={filters}
          users={users}
          viewMode={viewMode}
          onFilterChange={setFilters}
          onResetFilters={handleResetFilters}
          onViewModeChange={setViewMode}
          onCreateClick={handleOpenCreate}
        />

        {/* Task View Area (List Table atau Kanban Board) */}
        {isLoadingData ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-xs">
            <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
          </div>
        ) : viewMode === "list" ? (
          <TaskListView
            tasks={tasks}
            onSelectTask={setSelectedTask}
            onEditTask={handleOpenEdit}
            onDeleteTask={setTaskToDelete}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <TaskKanbanView
            tasks={tasks}
            onSelectTask={setSelectedTask}
            onEditTask={handleOpenEdit}
            onDeleteTask={setTaskToDelete}
            onStatusChange={handleStatusChange}
          />
        )}
      </main>

      {/* Modal Form Tambah / Edit Task */}
      <TaskFormModal
        open={isFormOpen}
        task={editingTask}
        users={users}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setEditingTask(null);
        }}
        onSubmitTask={handleSubmitTask}
      />

      {/* Modal Detail Informasi Task */}
      <TaskDetailModal
        task={selectedTask}
        onOpenChange={(open) => {
          if (!open) setSelectedTask(null);
        }}
        onEdit={handleOpenEdit}
        onDelete={setTaskToDelete}
      />

      {/* Dialog Konfirmasi Hapus Task */}
      <DeleteConfirmDialog
        task={taskToDelete}
        isDeleting={isDeleting}
        onOpenChange={(open) => {
          if (!open) setTaskToDelete(null);
        }}
        onConfirmDelete={handleConfirmDelete}
      />

      {/* AI Chatbot Assistant Drawer */}
      <ChatbotDrawer
        open={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />
    </div>
  );
}