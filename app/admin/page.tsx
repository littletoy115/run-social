"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/client";

type Stats = { users: number; postsToday: number; reports: number };
type Row = { id: string; username: string; status: "ปกติ" | "ถูกระงับ"; posts: number };

const demoStats: Stats = { users: 12480, postsToday: 1036, reports: 3 };
const demoRows: Row[] = [
  { id: "1", username: "พลอย ใจดี", status: "ปกติ", posts: 248 },
  { id: "2", username: "สมชาย สแปมเมอร์", status: "ถูกระงับ", posts: 1204 },
  { id: "3", username: "กช เทคดี", status: "ปกติ", posts: 96 },
];

export default function AdminPage() {
  const demo = !hasSupabaseEnv();
  const [stats, setStats] = useState<Stats>(demo ? demoStats : { users: 0, postsToday: 0, reports: 0 });
  const [rows, setRows] = useState<Row[]>(demo ? demoRows : []);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (demo) return;
    const supabase = createClient();
    async function load() {
      const { data: me } = await supabase.auth.getUser();
      if (!me.user) {
        setDenied(true);
        return;
      }
      const { data: myProfile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", me.user.id)
        .single();
      if (myProfile?.role !== "admin") {
        setDenied(true);
        return;
      }
      const [{ count: users }, { data: profiles }] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("profiles").select("id, username, is_banned, posts(count)").limit(20),
      ]);
      setStats((s) => ({ ...s, users: users ?? 0 }));
      if (profiles) {
        setRows(
          profiles.map((p) => {
            const postRow = Array.isArray(p.posts) ? p.posts[0] : p.posts;
            return {
              id: p.id as string,
              username: (p.username as string) ?? "ผู้ใช้",
              status: p.is_banned ? "ถูกระงับ" : "ปกติ",
              posts: (postRow as { count?: number } | null)?.count ?? 0,
            };
          })
        );
      }
    }
    load();
  }, [demo]);

  async function toggleBan(row: Row) {
    setRows((r) =>
      r.map((x) =>
        x.id === row.id ? { ...x, status: x.status === "ปกติ" ? "ถูกระงับ" : "ปกติ" } : x
      )
    );
    if (!demo) {
      const supabase = createClient();
      await supabase
        .from("profiles")
        .update({ is_banned: row.status === "ปกติ" })
        .eq("id", row.id);
    }
  }

  if (denied) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-ink">หน้านี้สำหรับผู้ดูแลระบบเท่านั้น</p>
        <Link href="/feed" className="text-sm text-accent-soft">กลับไปที่ฟีด</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16">
      <header className="mb-6 flex items-center justify-between border-b border-line py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-xs font-medium text-bg">
            R
          </span>
          <span className="text-sm font-medium text-ink">หลังบ้าน Run Social</span>
        </div>
        <Link href="/feed" className="text-sm text-mute hover:text-ink-2">← กลับไปที่ฟีด</Link>
      </header>

      {demo && (
        <p className="mb-4 rounded-lg border border-line-2 bg-card-2 px-3 py-2 text-xs text-accent-soft">
          โหมดเดโม — ข้อมูลจำลอง ตั้งค่า Supabase เพื่อใช้งานจริง
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-card p-4">
          <p className="text-[11px] text-mute">ผู้ใช้ทั้งหมด</p>
          <p className="mt-1 text-xl font-medium text-ink">{stats.users.toLocaleString()}</p>
        </div>
        <div className="rounded-xl bg-card p-4">
          <p className="text-[11px] text-mute">โพสต์วันนี้</p>
          <p className="mt-1 text-xl font-medium text-ink">{stats.postsToday.toLocaleString()}</p>
        </div>
        <div className="rounded-xl bg-card p-4">
          <p className="text-[11px] text-mute">รอตรวจสอบ</p>
          <p className="mt-1 text-xl font-medium text-bad">{stats.reports}</p>
        </div>
      </div>

      <p className="mb-2 text-sm font-medium text-ink-2">จัดการผู้ใช้</p>
      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs text-mute">
              <th className="px-4 py-2.5 font-normal">ผู้ใช้</th>
              <th className="px-2 py-2.5 font-normal">สถานะ</th>
              <th className="px-2 py-2.5 font-normal">โพสต์</th>
              <th className="px-4 py-2.5 text-right font-normal">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line/60 last:border-0">
                <td className="px-4 py-2.5 text-ink">{row.username}</td>
                <td className="px-2 py-2.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] ${
                      row.status === "ปกติ"
                        ? "bg-good/15 text-good"
                        : "bg-bad/15 text-bad"
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="px-2 py-2.5 text-ink-2">{row.posts.toLocaleString()}</td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    onClick={() => toggleBan(row)}
                    className="text-xs text-mute hover:text-ink-2"
                  >
                    {row.status === "ปกติ" ? "ระงับ" : "ปลดระงับ"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
