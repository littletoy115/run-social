# Run Social

Social sharing app แบบ Facebook — Landing page + Feed + Backoffice ในโปรเจกต์เดียว
สร้างด้วย Next.js 15, Tailwind CSS v4 และ Supabase (ธีม dark mode)

## โครงสร้างหน้า

| เส้นทาง | หน้า |
| --- | --- |
| `/` | Landing page |
| `/login` | เข้าสู่ระบบ / สมัครสมาชิก |
| `/feed` | ฟีดโซเชียล (โพสต์, ไลก์, realtime) |
| `/admin` | หลังบ้านสำหรับ admin |

> ยังไม่ตั้งค่า Supabase ก็รันได้เลย — ทุกหน้าจะทำงานใน **โหมดเดโม** ด้วยข้อมูลจำลอง

## เริ่มใช้งาน

```bash
npm install
npm run dev
```

เปิด http://localhost:3000

## ต่อ Supabase (ข้อมูลจริง)

1. สร้างโปรเจกต์ฟรีที่ https://supabase.com
2. ไปที่ **SQL Editor** → วางเนื้อหาไฟล์ `supabase/schema.sql` → Run
3. คัดลอก `Project URL` และ `anon key` จาก Settings → API
4. สร้างไฟล์ `.env.local` (ดูตัวอย่างใน `.env.local.example`):

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

5. รีสตาร์ท `npm run dev` แล้วสมัครสมาชิกผ่านหน้า `/login`
6. ตั้งตัวเองเป็น admin: รัน SQL ด้านล่างใน SQL Editor (แก้อีเมลเป็นของคุณ)

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@email.com');
```

## Deploy ฟรีบน Vercel

1. push โค้ดขึ้น GitHub repo นี้
2. ไปที่ https://vercel.com → **Import Project** → เลือก repo
3. ใส่ Environment Variables 2 ตัว (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. กด Deploy — หลังจากนี้ทุกครั้งที่ `git push` เว็บจะอัปเดตอัตโนมัติ
