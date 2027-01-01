"use client";

import { Kanban, List, Plus, RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TaskFilterParams, TaskStatus, User } from "@/types";

interface TaskFiltersProps {
  filters: TaskFilterParams;
  users: User[];
  viewMode: "list" | "kanban";
  onFilterChange: (next: TaskFilterParams) => void;
  onResetFilters: () => void;
  onViewModeChange: (mode: "list" | "kanban") => void;
  onCreateClick: () => void;
}

export function TaskFilters({
  filters,
  users,
  viewMode,
  onFilterChange,
  onResetFilters,
  onViewModeChange,
  onCreateClick,
}: TaskFiltersProps) {
  const hasActiveFilter =
    Boolean(filters.search?.trim()) ||
    (filters.status && filters.status !== "ALL") ||
    (filters.assignee_id && filters.assignee_id !== "ALL") ||
    Boolean(filters.deadline);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search & Filters */}
        <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Pencarian */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="text"
              placeholder="Cari judul atau deskripsi..."
              value={filters.search ?? ""}
              onChange={(e) =>
                onFilterChange({ ...filters, search: e.target.value })
              }
              className="pl-9"
            />
          </div>

          {/* Filter Status */}
          <Select
            value={filters.status ?? "ALL"}
            onValueChange={(val) =>
              onFilterChange({
                ...filters,
                status: val as TaskStatus | "ALL",
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Status</SelectItem>
              <SelectItem value="Todo">Todo</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Done">Done</SelectItem>
            </SelectContent>
          </Select>

          {/* Filter Assignee */}
          <Select
            value={
              filters.assignee_id && filters.assignee_id !== "ALL"
                ? String(filters.assignee_id)
                : "ALL"
            }
            onValueChange={(val) =>
              onFilterChange({
                ...filters,
                assignee_id: val === "ALL" ? "ALL" : Number(val),
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Semua Assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Assignee</SelectItem>
              {users.map((u) => (
                <SelectItem key={u.id} value={String(u.id)}>
                  {u.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Filter Deadline */}
          <Input
            type="date"
            value={filters.deadline ?? ""}
            onChange={(e) =>
              onFilterChange({ ...filters, deadline: e.target.value })
            }
            aria-label="Filter berdasarkan deadline"
          />
        </div>

        {/* Tombol View Toggle & Tambah Task */}
        <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-end">
          {hasActiveFilter && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="text-slate-600"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Reset
            </Button>
          )}

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => onViewModeChange("list")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "list"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "kanban"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Kanban
            </button>
          </div>

          <Button
            type="button"
            onClick={onCreateClick}
            className="bg-sky-600 hover:bg-sky-700 text-white"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Task Baru
          </Button>
        </div>
      </div>
    </div>
  );
}