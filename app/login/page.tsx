"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!hasSupabaseEnv()) {
      router.push("/feed");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else router.push("/feed");
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username } },
      });
      if (error) setError(error.message);
      else router.push("/feed");
    }
    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm font-medium text-bg">
            R
          </span>
          <span className="font-medium text-ink">Run Social</span>
        </Link>

        <div className="rounded-xl border border-line bg-card p-6">
          <div className="mb-5 flex rounded-lg bg-card-2 p-1 text-sm">
            <button
              onClick={() => setMode("login")}
              className={`flex-1 rounded-md py-1.5 ${mode === "login" ? "bg-accent font-medium text-bg" : "text-mute"}`}
            >
              เข้าสู่ระบบ
            </button>
            <button
              onClick={() => setMode("signup")}
              className={`flex-1 rounded-md py-1.5 ${mode === "signup" ? "bg-accent font-medium text-bg" : "text-mute"}`}
            >
              สมัครสมาชิก
            </button>
          </div>

          <form onSubmit={submit} className="space-y-3">
            {mode === "signup" && (
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ชื่อผู้ใช้"
                required
                className="w-full rounded-lg border border-line-2 bg-card-2 px-3 py-2.5 text-sm text-ink outline-none placeholder:text-mute-2 focus:border-accent"
              />
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@email.com"
              required
              className="w-full rounded-lg border border-line-2 bg-card-2 px-3 py-2.5 text-sm text-ink outline-none placeholder:text-mute-2 focus:border-accent"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="รหัสผ่าน"
              required
              minLength={6}
              className="w-full rounded-lg border border-line-2 bg-card-2 px-3 py-2.5 text-sm text-ink outline-none placeholder:text-mute-2 focus:border-accent"
            />
            {error && <p className="text-xs text-bad">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-accent py-2.5 text-sm font-medium text-bg hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "กำลังดำเนินการ..." : mode === "login" ? "เข้าสู่ระบบ" : "สร้างบัญชี"}
            </button>
          </form>

          {!hasSupabaseEnv() && (
            <p className="mt-4 text-center text-xs text-mute-2">
              ยังไม่ได้ตั้งค่า Supabase — กดปุ่มเพื่อเข้าชมฟีดแบบเดโม
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
