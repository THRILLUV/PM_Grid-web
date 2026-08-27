-- PM Grid: profiles, boards, members, invite links.
-- Canvas editor is not hosted here; boards.canvas holds metadata only.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text,
  role text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_nickname_len check (nickname is null or char_length(nickname) between 1 and 20),
  constraint profiles_role_ok check (
    role is null
    or role in ('account', 'ai', 'billing', 'ops', 'growth')
  )
);

create table public.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('personal', 'team')),
  canvas jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint boards_title_len check (char_length(title) between 1 and 80)
);

create table public.board_members (
  board_id uuid not null references public.boards (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  permission text not null default 'edit' check (permission in ('owner', 'edit')),
  created_at timestamptz not null default now(),
  primary key (board_id, user_id)
);

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint invites_token_len check (char_length(token) between 16 and 128)
);

create index boards_owner_id_idx on public.boards (owner_id);
create index boards_updated_at_idx on public.boards (updated_at desc);
create index board_members_user_id_idx on public.board_members (user_id);
create index invites_board_id_idx on public.invites (board_id);
create index invites_expires_at_idx on public.invites (expires_at);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger boards_set_updated_at
  before update on public.boards
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.add_owner_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.board_members (board_id, user_id, permission)
  values (new.id, new.owner_id, 'owner')
  on conflict do nothing;
  return new;
end;
$$;

create trigger boards_add_owner_member
  after insert on public.boards
  for each row execute function public.add_owner_member();

create or replace function public.is_board_member(p_board_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.board_members
    where board_id = p_board_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_board_owner(p_board_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.boards
    where id = p_board_id
      and owner_id = auth.uid()
  );
$$;

create or replace function public.can_read_profile(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_user_id = auth.uid()
    or exists (
      select 1
      from public.board_members mine
      join public.board_members theirs on mine.board_id = theirs.board_id
      where mine.user_id = auth.uid()
        and theirs.user_id = p_user_id
    );
$$;

create or replace function public.create_board_invite(p_board_id uuid, p_days integer)
returns table (token text, expires_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_token text;
  v_exp timestamptz;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if p_days not in (7, 14) then
    raise exception 'invite_days_invalid';
  end if;
  if not exists (
    select 1
    from public.boards
    where id = p_board_id
      and owner_id = auth.uid()
      and kind = 'team'
  ) then
    raise exception 'not_team_owner';
  end if;

  v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  v_exp := now() + make_interval(days => p_days);

  insert into public.invites (board_id, token, expires_at, created_by)
  values (p_board_id, v_token, v_exp, auth.uid());

  return query select v_token, v_exp;
end;
$$;

create or replace function public.preview_board_invite(p_token text)
returns table (board_id uuid, board_title text, expires_at timestamptz, expired boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return query
  select
    b.id,
    b.title,
    i.expires_at,
    (i.expires_at <= now()) as expired
  from public.invites i
  join public.boards b on b.id = i.board_id
  where i.token = p_token
    and b.kind = 'team';
end;
$$;

create or replace function public.join_board_invite(p_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite public.invites%rowtype;
  v_kind text;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  insert into public.profiles (id, email)
  values (auth.uid(), auth.jwt() ->> 'email')
  on conflict (id) do nothing;

  select * into v_invite
  from public.invites
  where token = p_token;

  if not found then
    raise exception 'invite_not_found';
  end if;
  if v_invite.expires_at <= now() then
    raise exception 'invite_expired';
  end if;

  select kind into v_kind from public.boards where id = v_invite.board_id;
  if v_kind is distinct from 'team' then
    raise exception 'invite_not_team';
  end if;

  insert into public.board_members (board_id, user_id, permission)
  values (v_invite.board_id, auth.uid(), 'edit')
  on conflict (board_id, user_id) do nothing;

  return v_invite.board_id;
end;
$$;

create or replace function public.kick_board_member(p_board_id uuid, p_member_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner uuid;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  select owner_id into v_owner from public.boards where id = p_board_id;
  if v_owner is null then
    raise exception 'board_not_found';
  end if;
  if v_owner <> auth.uid() then
    raise exception 'not_board_owner';
  end if;
  if p_member_id = v_owner then
    raise exception 'cannot_kick_owner';
  end if;

  delete from public.board_members
  where board_id = p_board_id
    and user_id = p_member_id;
end;
$$;

alter table public.profiles enable row level security;
alter table public.boards enable row level security;
alter table public.board_members enable row level security;
alter table public.invites enable row level security;

create policy profiles_select on public.profiles
  for select to authenticated
  using (public.can_read_profile(id));

create policy profiles_insert on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

create policy profiles_update on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy profiles_delete on public.profiles
  for delete to authenticated
  using (id = auth.uid());

create policy boards_select on public.boards
  for select to authenticated
  using (public.is_board_member(id));

create policy boards_insert on public.boards
  for insert to authenticated
  with check (owner_id = auth.uid());

create policy boards_update on public.boards
  for update to authenticated
  using (public.is_board_owner(id))
  with check (owner_id = auth.uid());

create policy boards_delete on public.boards
  for delete to authenticated
  using (public.is_board_owner(id));

create policy board_members_select on public.board_members
  for select to authenticated
  using (public.is_board_member(board_id));

create policy board_members_delete on public.board_members
  for delete to authenticated
  using (
    public.is_board_owner(board_id)
    and user_id <> auth.uid()
    and not exists (
      select 1 from public.boards
      where id = board_id and owner_id = board_members.user_id
    )
  );

create policy invites_select on public.invites
  for select to authenticated
  using (public.is_board_owner(board_id));

create policy invites_delete on public.invites
  for delete to authenticated
  using (public.is_board_owner(board_id));

revoke all on function public.create_board_invite(uuid, integer) from public, anon;
revoke all on function public.preview_board_invite(text) from public;
revoke all on function public.join_board_invite(text) from public, anon;
revoke all on function public.kick_board_member(uuid, uuid) from public, anon;
revoke all on function public.is_board_member(uuid) from public, anon;
revoke all on function public.is_board_owner(uuid) from public, anon;
revoke all on function public.can_read_profile(uuid) from public, anon;

grant execute on function public.create_board_invite(uuid, integer) to authenticated;
grant execute on function public.preview_board_invite(text) to anon, authenticated;
grant execute on function public.join_board_invite(text) to authenticated;
grant execute on function public.kick_board_member(uuid, uuid) to authenticated;
grant execute on function public.is_board_member(uuid) to authenticated;
grant execute on function public.is_board_owner(uuid) to authenticated;
grant execute on function public.can_read_profile(uuid) to authenticated;
