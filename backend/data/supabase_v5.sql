-- MANGROVE GUARDIAN V5: PHÒNG CHƠI CHUNG
-- Chạy trong Supabase > SQL Editor. Dùng Publishable key (không dùng secret).
-- Không lưu địa chỉ, email hoặc thông tin nhận dạng: chỉ nickname, UUID game và kết quả.
-- Mỗi người chơi tạo 1 hàng lúc trồng và 1 hàng lúc kết thúc.
create table if not exists public.mg_activity (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event_code text not null check (event_code ~ '^[A-Z0-9]{4,16}$'),
  player_id uuid not null,
  stage text not null check (stage in ('plant','finish')),
  nickname text not null check (char_length(nickname) between 1 and 28),
  site text not null check (site in ('estuary','sheltered','exposed')),
  species text not null check (species in ('ban','trang','su')),
  plant_date date not null,
  health integer not null check (health between 0 and 100),
  score integer not null check (score between 0 and 100),
  correct integer not null check (correct between 0 and 5),
  total integer not null check (total between 0 and 5),
  survived boolean,
  constraint mg_activity_once unique (event_code,player_id,stage),
  constraint mg_activity_stage_consistent check (
    (stage='plant' and total=0 and survived is null)
    or (stage='finish' and total between 1 and 5 and survived is not null)
  )
);
create index if not exists mg_activity_by_room on public.mg_activity(event_code,created_at desc);
alter table public.mg_activity enable row level security;
drop policy if exists mg_activity_read on public.mg_activity;
drop policy if exists mg_activity_insert on public.mg_activity;
create policy mg_activity_read on public.mg_activity for select to anon using (true);
create policy mg_activity_insert on public.mg_activity for insert to anon with check (true);
grant usage on schema public to anon;
grant select,insert on public.mg_activity to anon;
revoke update,delete on public.mg_activity from anon;
-- Ghi chú: đây là chế độ hội thảo công khai, người biết API có thể gửi dữ liệu rác.
-- Không dùng bảng này cho dữ liệu cá nhân hoặc kết quả nghiên cứu chính thức.
-- Khi đưa vào vận hành rộng: dùng Auth / Edge Functions / rate limiting / moderation.
