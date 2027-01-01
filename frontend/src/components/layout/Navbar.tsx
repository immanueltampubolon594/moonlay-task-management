"use client";

import { Bot, LayoutList, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/task-helpers";
import type { User } from "@/types";

interface NavbarProps {
  user: User;
  onLogout: () => void;
  onOpenChat: () => void;
}

export function Navbar({ user, onLogout, onOpenChat }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600 text-white shadow-xs">
            <LayoutList className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">
                Moonlay TaskFlow
              </span>
              <span className="hidden sm:inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 border border-sky-200">
                Workspace
              </span>
            </div>
            <p className="hidden sm:block text-xs text-slate-500">
              Task Management &amp; AI Assistant
            </p>
          </div>
        </div>

        {/* Actions & User Profile */}
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenChat}
            className="border-sky-200 bg-sky-50/70 text-sky-700 hover:bg-sky-100 hover:text-sky-800"
          >
            <Bot className="mr-1.5 h-4 w-4" />
            <span>Tanya AI</span>
          </Button>

          <div className="hidden md:flex items-center gap-2.5 border-l border-slate-200 pl-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
              {getInitials(user.name)}
            </div>
            <div className="leading-tight">
              <p className="text-sm font-medium text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="text-slate-600 hover:text-red-600 hover:bg-red-50"
            title="Keluar"
          >
            <LogOut className="h-4 w-4 sm:mr-1.5" />
            <span className="hidden sm:inline">Keluar</span>
          </Button>
        </div>
      </div>
    </header>
  );
}