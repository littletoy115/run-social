import Link from "next/link";

const features = [
  {
    title: "ฟีดแบบเรียลไทม์",
    desc: "โพสต์ใหม่เด้งทันที ไม่ต้องรีเฟรช ด้วย Supabase Realtime",
    color: "text-accent-soft",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
  {
    title: "ติดตามเพื่อน",
    desc: "Follow คนที่สนใจ สร้างชุมชนของคุณเอง",
    color: "text-good",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    title: "ความเป็นส่วนตัว",
    desc: "คุมได้ว่าใครเห็นโพสต์ของคุณ ด้วย Row Level Security",
    color: "text-bad",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
];

export default function Landing() {
  return (
    <main>
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-sm font-medium text-bg">
            R
          </span>
          <span className="font-medium text-ink">Run Social</span>
        </div>
        <nav className="flex items-center gap-5 text-sm">
          <a href="#features" className="text-mute hover:text-ink-2">ฟีเจอร์</a>
          <Link href="/login" className="text-mute hover:text-ink-2">เข้าสู่ระบบ</Link>
          <Link
            href="/login"
            className="rounded-lg bg-accent px-4 py-2 font-medium text-bg hover:opacity-90"
          >
            สมัครฟรี
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-3xl px-6 pb-12 pt-20 text-center">
        <span className="inline-block rounded-full border border-line-2 bg-card-2 px-3 py-1 text-xs text-accent-soft">
          เปิดตัวเวอร์ชันใหม่
        </span>
        <h1 className="mx-auto mt-5 max-w-xl text-4xl font-medium leading-tight text-ink sm:text-5xl">
          แชร์ทุกเรื่องราว
          <br />
          กับคนที่ใช่ ในที่เดียว
        </h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-mute">
          โพสต์ พูดคุย และติดตามสิ่งที่คุณสนใจ
          ชุมชนที่ออกแบบมาให้เรียบง่ายและเป็นส่วนตัว
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/login"
            className="rounded-xl bg-accent px-6 py-3 text-sm font-medium text-bg hover:opacity-90"
          >
            เริ่มใช้งานฟรี
          </Link>
          <Link
            href="/feed"
            className="rounded-xl border border-line-2 px-6 py-3 text-sm text-ink-2 hover:bg-card"
          >
            ดูตัวอย่างฟีด
          </Link>
        </div>
      </section>

      <section id="features" className="mx-auto grid max-w-4xl gap-4 px-6 pb-24 sm:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="rounded-xl border border-line bg-card p-5">
            <div className={f.color}>{f.icon}</div>
            <p className="mt-3 text-sm font-medium text-ink">{f.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-mute">{f.desc}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-line py-8 text-center text-xs text-mute-2">
        © {new Date().getFullYear()} Run Social
      </footer>
    </main>
  );
}
