-- =====================================================================
-- encontrAI — schema inicial
-- Cole este arquivo inteiro no SQL Editor do Supabase e clique em "Run".
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Perfis (criados automaticamente quando alguém se cadastra)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- ---------------------------------------------------------------------
-- Points (praias, bares, quiosques, baladas...)
-- ---------------------------------------------------------------------
create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  category text not null check (category in ('praia','bar','quiosque','balada','restaurante','passeio','cultura')),
  city text not null check (city in ('santos','sao-vicente','praia-grande','guaruja')),
  vibes text[] not null default '{}' check (vibes <@ array['familia','universitario','jovem']::text[]),
  description text check (char_length(description) <= 600),
  address text check (char_length(address) <= 200),
  lat double precision not null check (lat between -24.25 and -23.75),
  lng double precision not null check (lng between -46.75 and -46.0),
  image_url text check (char_length(image_url) <= 500),
  instagram text check (char_length(instagram) <= 60),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists places_status_city_idx on public.places (status, city);

-- ---------------------------------------------------------------------
-- Eventos
-- ---------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 90),
  description text check (char_length(description) <= 1500),
  category text not null check (category in ('festa','show','esporte','familia','gastronomia','cultura','reveillon')),
  city text not null check (city in ('santos','sao-vicente','praia-grande','guaruja')),
  vibes text[] not null default '{}' check (vibes <@ array['familia','universitario','jovem']::text[]),
  place_id uuid references public.places(id) on delete set null,
  venue_name text check (char_length(venue_name) <= 80),
  address text check (char_length(address) <= 200),
  lat double precision not null check (lat between -24.25 and -23.75),
  lng double precision not null check (lng between -46.75 and -46.0),
  starts_at timestamptz not null,
  ends_at timestamptz,
  price text check (char_length(price) <= 60),
  link text check (char_length(link) <= 300),
  image_url text check (char_length(image_url) <= 500),
  going_count integer not null default 0,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_by uuid references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at)
);
create index if not exists events_status_ends_idx on public.events (status, ends_at);
create index if not exists events_place_idx on public.events (place_id);

-- Regras aplicadas em todo cadastro feito por usuário comum:
-- entra sempre como "pending", com limite diário anti-spam.
create or replace function public.guard_user_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_count int;
begin
  if coalesce(auth.role(), '') = 'authenticated' then
    new.created_by := auth.uid();
    if not public.is_admin() then
      new.status := 'pending';
      if tg_table_name = 'events' then
        select count(*) into v_count from public.events
          where created_by = auth.uid() and created_at > now() - interval '24 hours';
        if v_count >= 10 then
          raise exception 'Limite de 10 eventos por dia atingido.';
        end if;
      else
        select count(*) into v_count from public.places
          where created_by = auth.uid() and created_at > now() - interval '24 hours';
        if v_count >= 20 then
          raise exception 'Limite de 20 sugestões por dia atingido.';
        end if;
      end if;
    end if;
  end if;
  if tg_table_name = 'events' then
    new.going_count := 0;
  end if;
  return new;
end $$;

-- Se o evento não tiver horário de fim, assume 6 horas de duração.
create or replace function public.events_default_end()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.ends_at is null then
    new.ends_at := new.starts_at + interval '6 hours';
  end if;
  return new;
end $$;

drop trigger if exists places_guard on public.places;
create trigger places_guard before insert on public.places
  for each row execute function public.guard_user_insert();

drop trigger if exists events_guard on public.events;
create trigger events_guard before insert on public.events
  for each row execute function public.guard_user_insert();

drop trigger if exists events_end on public.events;
create trigger events_end before insert or update on public.events
  for each row execute function public.events_default_end();

-- ---------------------------------------------------------------------
-- "Eu vou" (confirmações de presença)
-- ---------------------------------------------------------------------
create table if not exists public.event_attendees (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index if not exists event_attendees_user_idx on public.event_attendees (user_id);

create or replace function public.sync_going_count()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_event uuid := coalesce(new.event_id, old.event_id);
begin
  update public.events
    set going_count = (select count(*) from public.event_attendees where event_id = v_event)
    where id = v_event;
  return null;
end $$;

drop trigger if exists attendees_count on public.event_attendees;
create trigger attendees_count after insert or delete on public.event_attendees
  for each row execute function public.sync_going_count();

-- ---------------------------------------------------------------------
-- "Como tá?" — votos de lotação em tempo real
-- A tabela é privada: só o servidor (chave secreta) grava, via função.
-- ---------------------------------------------------------------------
create table if not exists public.status_votes (
  id bigint generated always as identity primary key,
  target_type text not null check (target_type in ('place','event')),
  target_id uuid not null,
  level smallint not null check (level between 1 and 3),
  voter text not null,
  ip_hash text,
  user_id uuid references auth.users(id) on delete set null,
  source text not null default 'web',
  created_at timestamptz not null default now()
);
create index if not exists status_votes_recent_idx on public.status_votes (created_at desc);
create index if not exists status_votes_target_idx on public.status_votes (target_type, target_id, created_at desc);
create index if not exists status_votes_ip_idx on public.status_votes (ip_hash, created_at desc);

create or replace function public.cast_status_vote(
  p_type text, p_target uuid, p_level int, p_voter text,
  p_ip_hash text default null, p_user uuid default null, p_source text default 'web'
)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_id bigint;
  v_recent int;
  v_starts timestamptz;
  v_ends timestamptz;
begin
  if p_level is null or p_level not between 1 and 3 or p_voter is null then
    return 'invalid';
  end if;

  if p_type = 'place' then
    perform 1 from public.places where id = p_target and status = 'approved';
    if not found then return 'not_found'; end if;
  elsif p_type = 'event' then
    select starts_at, ends_at into v_starts, v_ends
      from public.events where id = p_target and status = 'approved';
    if not found then return 'not_found'; end if;
    -- só dá pra avisar como tá perto do horário do evento
    if now() < v_starts - interval '2 hours' or now() > v_ends + interval '2 hours' then
      return 'not_live';
    end if;
  else
    return 'invalid';
  end if;

  -- anti-robô: limite generoso por IP (operadoras compartilham IP entre muita gente)
  if p_ip_hash is not null then
    select count(*) into v_recent from public.status_votes
      where ip_hash = p_ip_hash and created_at > now() - interval '1 hour';
    if v_recent >= 150 then return 'rate_limited'; end if;
  end if;

  -- mesma pessoa no mesmo lugar em 30 min: atualiza o voto em vez de somar
  select id into v_id from public.status_votes
    where target_type = p_type and target_id = p_target and voter = p_voter
      and created_at > now() - interval '30 minutes'
    order by created_at desc limit 1;

  if v_id is not null then
    update public.status_votes set level = p_level, created_at = now() where id = v_id;
  else
    insert into public.status_votes (target_type, target_id, level, voter, ip_hash, user_id, source)
    values (p_type, p_target, p_level, p_voter, p_ip_hash, p_user, coalesce(p_source, 'web'));
  end if;
  return 'ok';
end $$;

-- Lotação atual: média das últimas 2h, votos recentes pesam mais.
create or replace function public.live_status()
returns table (target_type text, target_id uuid, level numeric, votes int, last_vote timestamptz)
language sql stable security definer set search_path = '' as $$
  select v.target_type, v.target_id,
         round((sum(v.level * v.w) / sum(v.w))::numeric, 2) as level,
         count(*)::int as votes,
         max(v.created_at) as last_vote
  from (
    select sv.*, greatest(0.05::numeric, 1 - extract(epoch from (now() - sv.created_at))::numeric / 7200) as w
    from public.status_votes sv
    where sv.created_at > now() - interval '2 hours'
  ) v
  group by v.target_type, v.target_id;
$$;

-- ---------------------------------------------------------------------
-- Permissões (RLS)
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.places enable row level security;
alter table public.events enable row level security;
alter table public.event_attendees enable row level security;
alter table public.status_votes enable row level security;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists places_read on public.places;
create policy places_read on public.places for select
  using (status = 'approved' or created_by = auth.uid() or public.is_admin());
drop policy if exists places_insert on public.places;
create policy places_insert on public.places for insert to authenticated
  with check (created_by = auth.uid());
drop policy if exists places_update on public.places;
create policy places_update on public.places for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists places_delete on public.places;
create policy places_delete on public.places for delete to authenticated
  using (public.is_admin());

drop policy if exists events_read on public.events;
create policy events_read on public.events for select
  using (status = 'approved' or created_by = auth.uid() or public.is_admin());
drop policy if exists events_insert on public.events;
create policy events_insert on public.events for insert to authenticated
  with check (created_by = auth.uid());
drop policy if exists events_update on public.events;
create policy events_update on public.events for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists events_delete on public.events;
create policy events_delete on public.events for delete to authenticated
  using (created_by = auth.uid() or public.is_admin());

drop policy if exists attendees_read on public.event_attendees;
create policy attendees_read on public.event_attendees for select to authenticated
  using (user_id = auth.uid());
drop policy if exists attendees_insert on public.event_attendees;
create policy attendees_insert on public.event_attendees for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.events e where e.id = event_id and e.status = 'approved')
  );
drop policy if exists attendees_delete on public.event_attendees;
create policy attendees_delete on public.event_attendees for delete to authenticated
  using (user_id = auth.uid());

-- Grants explícitos (projetos novos do Supabase não expõem tabelas automaticamente)
grant usage on schema public to anon, authenticated;
grant select on public.places, public.events to anon, authenticated;
grant insert, update, delete on public.places, public.events to authenticated;
grant select, insert, delete on public.event_attendees to authenticated;
grant select on public.profiles to authenticated;
revoke all on public.status_votes from anon, authenticated;
grant all on public.profiles, public.places, public.events, public.event_attendees, public.status_votes to service_role;
grant usage, select on all sequences in schema public to service_role;

revoke execute on function public.cast_status_vote(text, uuid, int, text, text, uuid, text) from public, anon, authenticated;
grant execute on function public.cast_status_vote(text, uuid, int, text, text, uuid, text) to service_role;
grant execute on function public.live_status() to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- Fotos de capa (Storage)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists covers_upload_own on storage.objects;
create policy covers_upload_own on storage.objects for insert to authenticated
  with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);
