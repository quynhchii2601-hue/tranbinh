begin;

create extension if not exists pgcrypto with schema extensions;
create schema if not exists mg_private;
revoke all on schema mg_private from public, anon, authenticated;

create table if not exists mg_private.rooms (
  code text primary key check (code ~ '^[A-Z0-9]{4,16}$'),
  created_at timestamptz not null default now()
);

create table if not exists mg_private.room_access (
  id integer primary key check (id = 1),
  pin_hash text not null,
  window_start timestamptz not null default now(),
  attempts integer not null default 0
);
revoke all on all tables in schema mg_private from public, anon, authenticated;

-- Import room codes that were already in use before registration was added.
lock table public.mg_activity in share row exclusive mode;
insert into mg_private.rooms (code)
select distinct event_code from public.mg_activity
union select 'HP2026'
on conflict do nothing;

alter table public.mg_activity
  add constraint mg_activity_registered_room
  foreign key (event_code) references mg_private.rooms(code);

-- Remove the old overload so requests with only p_pin resolve to the default.
drop function if exists public.mg_create_room(text);
drop function if exists public.mg_create_room(text, text);
create or replace function public.mg_create_room(p_pin text, p_code text default null, p_verify_only boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  access_row mg_private.room_access%rowtype;
  current_time_value timestamptz := clock_timestamp();
  requested_code text := nullif(btrim(p_code), '');
  room_code text;
begin
  if p_pin is null or p_pin !~ '^[0-9]{6}$' then
    return jsonb_build_object('status', 'invalid');
  end if;

  select * into access_row from mg_private.room_access where id = 1 for update;
  if not found then
    return jsonb_build_object('status', 'unavailable');
  end if;
  if access_row.window_start + interval '1 minute' <= current_time_value then
    access_row.window_start := current_time_value;
    access_row.attempts := 0;
  end if;
  if access_row.attempts >= 10 then
    return jsonb_build_object('status', 'limited');
  end if;
  update mg_private.room_access
    set window_start = access_row.window_start, attempts = access_row.attempts + 1
    where id = 1;

  if extensions.crypt(p_pin, access_row.pin_hash) <> access_row.pin_hash then
    return jsonb_build_object('status', 'invalid');
  end if;
  if p_verify_only then
    return jsonb_build_object('status', 'verified');
  end if;

  if requested_code is not null then
    if requested_code !~ '^[A-Za-z0-9]{4,16}$' then
      return jsonb_build_object('status', 'invalid_code');
    end if;
    room_code := upper(requested_code);
    insert into mg_private.rooms(code) values (room_code) on conflict do nothing;
    if not found then
      return jsonb_build_object('status', 'code_taken');
    end if;
    return jsonb_build_object('status', 'created', 'code', room_code);
  end if;

  loop
    room_code := 'HP' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    insert into mg_private.rooms(code) values (room_code) on conflict do nothing;
    exit when found;
  end loop;
  return jsonb_build_object('status', 'created', 'code', room_code);
end;
$$;

revoke all on function public.mg_create_room(text, text, boolean) from public, anon, authenticated;
grant execute on function public.mg_create_room(text, text, boolean) to anon;
notify pgrst, 'reload schema';

commit;
