# 01 — Template SQL Supabase (SQL Editor)

## A. Tabel Cepat (Tanpa RLS — Cocok untuk Demo Singkat)

```sql
create table if not exists public.nama_tabel (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.nama_tabel disable row level security;
grant all on table public.nama_tabel to anon, authenticated;
```

---

## B. Tabel Terisolasi Per Akun (Dengan RLS `auth.uid()`)

```sql
create table if not exists public.nama_tabel (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.nama_tabel enable row level security;
grant all on table public.nama_tabel to authenticated;

create policy "User dapat melihat data sendiri"
  on public.nama_tabel for select
  using (auth.uid() = user_id);

create policy "User dapat menambah data sendiri"
  on public.nama_tabel for insert
  with check (auth.uid() = user_id);

create policy "User dapat mengubah data sendiri"
  on public.nama_tabel for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "User dapat menghapus data sendiri"
  on public.nama_tabel for delete
  using (auth.uid() = user_id);
```
