"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/client";

type Post = {
  id: string;
  author: string;
  content: string;
  created_at: string;
  likes: number;
  liked: boolean;
};

const demoPosts: Post[] = [
  {
    id: "1",
    author: "พลอย ใจดี",
    content: "วันนี้ไปคาเฟ่ใหม่แถวอารีย์มา บรรยากาศดีมาก ใครชอบกาแฟดริปต้องลอง ☕",
    created_at: new Date(Date.now() - 2 * 3600e3).toISOString(),
    likes: 128,
    liked: false,
  },
  {
    id: "2",
    author: "กช เทคดี",
    content:
      "แชร์ tips: ใช้ Supabase Realtime ทำ notification ง่ายกว่าที่คิดมาก เดี๋ยวเขียน blog ละเอียดให้อ่านกัน 🔥",
    created_at: new Date(Date.now() - 5 * 3600e3).toISOString(),
    likes: 96,
    liked: true,
  },
];

function timeAgo(iso: string) {
  const h = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 3600e3));
  return h < 24 ? `${h} ชั่วโมงที่แล้ว` : `${Math.round(h / 24)} วันที่แล้ว`;
}

function initials(name: string) {
  return name.trim().slice(0, 2);
}

export default function FeedPage() {
  const demo = !hasSupabaseEnv();
  const [posts, setPosts] = useState<Post[]>(demo ? demoPosts : []);
  const [draft, setDraft] = useState("");
  const [me, setMe] = useState<string>("ฉัน");

  useEffect(() => {
    if (demo) return;
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      const name =
        (data.user?.user_metadata?.username as string) ??
        data.user?.email?.split("@")[0];
      if (name) setMe(name);
    });

    async function load() {
      const { data } = await supabase
        .from("posts")
        .select("id, content, created_at, profiles(username), likes(count)")
        .order("created_at", { ascending: false })
        .limit(30);
      if (data) {
        setPosts(
          data.map((p) => {
            const profile = Array.isArray(p.profiles) ? p.profiles[0] : p.profiles;
            const likeRow = Array.isArray(p.likes) ? p.likes[0] : p.likes;
            return {
              id: p.id as string,
              author: (profile as { username?: string } | null)?.username ?? "ผู้ใช้",
              content: p.content as string,
              created_at: p.created_at as string,
              likes: (likeRow as { count?: number } | null)?.count ?? 0,
              liked: false,
            };
          })
        );
      }
    }
    load();

    const channel = supabase
      .channel("posts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "posts" }, load)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [demo]);

  async function publish() {
    const content = draft.trim();
    if (!content) return;
    setDraft("");
    if (demo) {
      setPosts((p) => [
        {
          id: crypto.randomUUID(),
          author: me,
          content,
          created_at: new Date().toISOString(),
          likes: 0,
          liked: false,
        },
        ...p,
      ]);
      return;
    }
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.from("posts").insert({ content, author_id: data.user.id });
  }

  function toggleLike(id: string) {
    setPosts((p) =>
      p.map((post) =>
        post.id === id
          ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) }
          : post
      )
    );
  }

  return (
    <main className="mx-auto max-w-xl px-4 pb-16">
      <header className="sticky top-0 z-10 -mx-4 mb-4 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-3 backdrop-blur">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-xs font-medium text-bg">
            R
          </span>
          <span className="text-sm font-medium text-ink">Run Social</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-mute">
          <Link href="/admin" className="hover:text-ink-2">หลังบ้าน</Link>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-good text-[11px] font-medium text-bg">
            {initials(me)}
          </span>
        </nav>
      </header>

      {demo && (
        <p className="mb-4 rounded-lg border border-line-2 bg-card-2 px-3 py-2 text-xs text-accent-soft">
          โหมดเดโม — ตั้งค่า Supabase ใน .env.local เพื่อใช้ข้อมูลจริง (ดู README)
        </p>
      )}

      <div className="mb-4 flex items-center gap-3 rounded-xl border border-line bg-card p-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-good text-xs font-medium text-bg">
          {initials(me)}
        </span>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && publish()}
          placeholder="คุณกำลังคิดอะไรอยู่..."
          className="flex-1 rounded-full bg-card-2 px-4 py-2 text-sm text-ink outline-none placeholder:text-mute-2"
        />
        <button
          onClick={publish}
          className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-bg hover:opacity-90"
        >
          โพสต์
        </button>
      </div>

      <div className="space-y-3">
        {posts.map((post) => (
          <article key={post.id} className="rounded-xl border border-line bg-card p-4">
            <div className="mb-2 flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-medium text-bg">
                {initials(post.author)}
              </span>
              <div>
                <p className="text-[13px] font-medium text-ink">{post.author}</p>
                <p className="text-[11px] text-mute-2">{timeAgo(post.created_at)}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-ink-2">{post.content}</p>
            <div className="mt-3 flex gap-5 border-t border-line pt-2.5 text-xs">
              <button
                onClick={() => toggleLike(post.id)}
                className={post.liked ? "text-accent-soft" : "text-mute hover:text-ink-2"}
              >
                ♥ {post.likes}
              </button>
              <button className="text-mute hover:text-ink-2">ความคิดเห็น</button>
              <button className="text-mute hover:text-ink-2">แชร์</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
