"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LayoutList,
  Loader2,
  Sparkles,
  UserCheck,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const loginSchema = z.object({
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z
    .string()
    .min(6, "Password minimal 6 karakter")
    .max(100, "Password maksimal 100 karakter"),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

const DEMO_ACCOUNTS = [
  { name: "Andi Pratama", email: "andi@moonlay.com", password: "password123" },
  { name: "Budi Santoso", email: "budi@moonlay.com", password: "password123" },
];

export default function LoginPage() {
  const { login, register: registerUser, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [demoLoadingEmail, setDemoLoadingEmail] = useState<string | null>(null);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isLoading, router]);

  async function onLoginSubmit(values: LoginFormValues) {
    setAuthError(null);
    try {
      const user = await login(values);
      toast.success(`Selamat datang kembali, ${user.name}!`);
      router.replace("/dashboard");
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Gagal login. Silakan coba lagi.";
      setAuthError(message);
    }
  }

  async function onRegisterSubmit(values: RegisterFormValues) {
    setAuthError(null);
    try {
      await registerUser(values);
      const user = await login({
        email: values.email,
        password: values.password,
      });
      toast.success(`Akun berhasil dibuat! Selamat datang, ${user.name}.`);
      router.replace("/dashboard");
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Gagal mendaftarkan akun.";
      setAuthError(message);
    }
  }

  async function handleDemoLogin(email: string, password: string) {
    setAuthError(null);
    setDemoLoadingEmail(email);
    loginForm.setValue("email", email);
    loginForm.setValue("password", password);
    try {
      const user = await login({ email, password });
      toast.success(`Masuk sebagai ${user.name}`);
      router.replace("/dashboard");
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Gagal login dengan akun demo.";
      setAuthError(message);
    } finally {
      setDemoLoadingEmail(null);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/40 to-indigo-50/50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Panel Kiri: Branding & Info Fitur */}
        <div className="space-y-6 p-2 md:p-4">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Moonlay Technologies Technical Test
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-sm">
                <LayoutList className="h-5 w-5" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Moonlay TaskFlow
              </h1>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              Kelola tugas tim secara terstruktur dengan papan kerja modern,
              pelacakan deadline otomatis, dan asisten AI berbasis data
              PostgreSQL.
            </p>
          </div>

          <div className="space-y-2.5 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Manajemen Task CRUD & Kanban / List View</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Penugasan Assignee & Filter Multi-Kriteria</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>AI Chatbot Terintegrasi (Google Gemini)</span>
            </div>
          </div>

          {/* Kartu 1-Klik Akun Demo */}
          <div className="rounded-xl border border-slate-200 bg-white/80 backdrop-blur p-4 space-y-3 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <UserCheck className="h-4 w-4 text-sky-600" />
              1-Klik Masuk Akun Demo (Reviewer)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={demoLoadingEmail !== null}
                  onClick={() => handleDemoLogin(acc.email, acc.password)}
                  className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-sky-400 hover:bg-sky-50/60 transition-colors disabled:opacity-50"
                >
                  <div className="text-xs font-semibold text-slate-900 flex items-center justify-between">
                    <span>{acc.name}</span>
                    {demoLoadingEmail === acc.email && (
                      <Loader2 className="h-3 w-3 animate-spin text-sky-600" />
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {acc.email}
                  </div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              Password default seluruh akun demo: <code className="font-mono text-slate-600">password123</code>
            </p>
          </div>
        </div>

        {/* Panel Kanan: Form Login / Register */}
        <Card className="border-slate-200 shadow-lg bg-white">
          <CardHeader className="space-y-3">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setAuthError(null);
                }}
                className={`py-1.5 text-sm font-medium rounded-md transition-all ${
                  mode === "login"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setAuthError(null);
                }}
                className={`py-1.5 text-sm font-medium rounded-md transition-all ${
                  mode === "register"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Daftar Akun
              </button>
            </div>

            <div>
              <CardTitle className="text-xl">
                {mode === "login" ? "Masuk ke Workspace" : "Buat Akun Baru"}
              </CardTitle>
              <CardDescription>
                {mode === "login"
                  ? "Masukkan email dan password Anda untuk mengakses dashboard."
                  : "Daftarkan akun baru agar dapat masuk ke papan kerja tim."}
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            {authError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {authError}
              </div>
            )}

            {mode === "login" ? (
              <form
                onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="andi@moonlay.com"
                    {...loginForm.register("email")}
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-xs text-red-600">
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Masukkan password"
                      className="pr-10"
                      {...loginForm.register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="text-xs text-red-600">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-sky-600 hover:bg-sky-700 text-white"
                  disabled={loginForm.formState.isSubmitting}
                >
                  {loginForm.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    "Masuk"
                  )}
                </Button>
              </form>
            ) : (
              <form
                onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="register-name">Nama Lengkap</Label>
                  <Input
                    id="register-name"
                    type="text"
                    placeholder="Contoh: Immanuel Tampubolon"
                    {...registerForm.register("name")}
                  />
                  {registerForm.formState.errors.name && (
                    <p className="text-xs text-red-600">
                      {registerForm.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="register-email">Email</Label>
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="nama@moonlay.com"
                    {...registerForm.register("email")}
                  />
                  {registerForm.formState.errors.email && (
                    <p className="text-xs text-red-600">
                      {registerForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="register-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="register-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Minimal 6 karakter"
                      className="pr-10"
                      {...registerForm.register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {registerForm.formState.errors.password && (
                    <p className="text-xs text-red-600">
                      {registerForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-sky-600 hover:bg-sky-700 text-white"
                  disabled={registerForm.formState.isSubmitting}
                >
                  {registerForm.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Mendaftarkan...
                    </>
                  ) : (
                    "Daftar & Masuk"
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}