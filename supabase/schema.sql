-- Run Social — Supabase schema
-- วิธีใช้: เปิด Supabase Dashboard → SQL Editor → วางทั้งไฟล์นี้แล้วกด Run

-- 1) โปรไฟล์ผู้ใช้ (สร้างอัตโนมัติเมื่อสมัครสมาชิก)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  is_banned boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2) โพสต์
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  image_url text,
  created_at timestamptz not null default now()
);

-- 3) คอมเมนต์
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);

-- 4) ไลก์ (คนละ 1 ไลก์ต่อโพสต์)
create table public.likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 5) การติดตาม
create table public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- สร้างโปรไฟล์อัตโนมัติเมื่อมีผู้ใช้สมัครใหม่
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- เช็คว่าเป็น admin หรือไม่ (ใช้ใน policy)
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = ''
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- เปิด Row Level Security ทุกตาราง
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.follows enable row level security;

-- profiles: ทุกคนอ่านได้ / เจ้าของหรือ admin แก้ได้
create policy "profiles readable" on public.profiles
  for select using (true);
create policy "profiles self update" on public.profiles
  for update using (id = auth.uid() or public.is_admin());

-- posts: ทุกคนอ่านได้ / คนที่ login และไม่ถูกแบนโพสต์ได้ / เจ้าของหรือ admin ลบได้
create policy "posts readable" on public.posts
  for select using (true);
create policy "posts insert own" on public.posts
  for insert with check (
    author_id = auth.uid()
    and not exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.is_banned
    )
  );
create policy "posts delete own or admin" on public.posts
  for delete using (author_id = auth.uid() or public.is_admin());

-- comments
create policy "comments readable" on public.comments
  for select using (true);
create policy "comments insert own" on public.comments
  for insert with check (author_id = auth.uid());
create policy "comments delete own or admin" on public.comments
  for delete using (author_id = auth.uid() or public.is_admin());

-- likes
create policy "likes readable" on public.likes
  for select using (true);
create policy "likes insert own" on public.likes
  for insert with check (user_id = auth.uid());
create policy "likes delete own" on public.likes
  for delete using (user_id = auth.uid());

-- follows
create policy "follows readable" on public.follows
  for select using (true);
create policy "follows insert own" on public.follows
  for insert with check (follower_id = auth.uid());
create policy "follows delete own" on public.follows
  for delete using (follower_id = auth.uid());

-- เปิด Realtime ให้ตาราง posts (ฟีดอัปเดตสด)
alter publication supabase_realtime add table public.posts;

-- ตั้งตัวเองเป็น admin หลังสมัครสมาชิกแล้ว (แก้อีเมลเป็นของคุณ):
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'you@email.com');
