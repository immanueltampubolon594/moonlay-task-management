"use client";

import {
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  Clock,
  Layers,
} from "lucide-react";

import type { TaskStats } from "@/types";

interface TaskStatsCardsProps {
  stats: TaskStats | null;
  isLoading: boolean;
}

export function TaskStatsCards({ stats, isLoading }: TaskStatsCardsProps) {
  const cards = [
    {
      label: "Total Tugas",
      value: stats?.total ?? 0,
      icon: Layers,
      accent: "from-sky-500 to-blue-600",
      iconColor: "text-sky-600",
      bgIcon: "bg-sky-50 border-sky-100",
    },
    {
      label: "Todo (Belum Mulai)",
      value: stats?.todo ?? 0,
      icon: CircleDot,
      accent: "from-slate-400 to-slate-500",
      iconColor: "text-slate-600",
      bgIcon: "bg-slate-100 border-slate-200",
    },
    {
      label: "Sedang Dikerjakan",
      value: stats?.in_progress ?? 0,
      icon: Clock,
      accent: "from-amber-400 to-orange-500",
      iconColor: "text-amber-600",
      bgIcon: "bg-amber-50 border-amber-100",
    },
    {
      label: "Selesai (Done)",
      value: stats?.done ?? 0,
      icon: CheckCircle2,
      accent: "from-emerald-400 to-teal-500",
      iconColor: "text-emerald-600",
      bgIcon: "bg-emerald-50 border-emerald-100",
    },
    {
      label: "Melewati Deadline",
      value: stats?.overdue ?? 0,
      icon: AlertTriangle,
      accent: "from-rose-500 to-red-600",
      iconColor: "text-rose-600",
      bgIcon: "bg-rose-50 border-rose-100",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm hover:shadow-md transition-all duration-200"
          >
            {/* Garis aksen warna di atas kartu */}
            <div
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`}
            />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                {isLoading ? (
                  <div className="mt-2 h-7 w-12 animate-pulse rounded bg-slate-200" />
                ) : (
                  <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                    {item.value}
                  </p>
                )}
              </div>

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.bgIcon} ${item.iconColor} shadow-2xs group-hover:scale-105 transition-transform`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}