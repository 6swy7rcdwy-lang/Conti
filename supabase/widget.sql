-- Conti, widget per iPhone: da eseguire una volta in Supabase → SQL Editor → New query → Run
-- Si può rieseguire senza perdere niente.
-- Il server vede solo dati cifrati: la chiave sta nell'app e nello script del widget.

-- 1) Riepilogo per il widget: una riga per persona. "tok" è l'impronta (SHA-256) del codice dello script, non il codice.
create table if not exists public.widget (
  user_id uuid primary key references auth.users (id) on delete cascade,
  tok text not null unique,
  data text check (length(data) < 8000),
  updated_at timestamptz not null default now()
);
-- 2) Spese scritte dal widget, in attesa che l'app le prenda
create table if not exists public.widget_in (
  id uuid primary key,
  user_id uuid not null references public.widget (user_id) on delete cascade,
  data text not null check (length(data) < 4000),
  created_at timestamptz not null default now()
);
create index if not exists widget_in_user on public.widget_in (user_id);

-- Ognuno vede e cambia solo le sue righe; senza accesso le tabelle non si leggono
alter table public.widget enable row level security;
alter table public.widget_in enable row level security;
revoke all on public.widget, public.widget_in from anon;
grant select, insert, update, delete on public.widget to authenticated;
grant select, delete on public.widget_in to authenticated;
drop policy if exists "widget: solo il tuo" on public.widget;
create policy "widget: solo il tuo" on public.widget for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "widget_in: solo le tue" on public.widget_in;
create policy "widget_in: solo le tue" on public.widget_in for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 3) Le due sole cose che lo script può fare con il suo codice: leggere il riepilogo e aggiungere una spesa
create or replace function public.widget_leggi(t text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('data', w.data, 'in', coalesce(
    (select json_agg(json_build_object('id', i.id, 'data', i.data)) from public.widget_in i where i.user_id = w.user_id), '[]'::json))
  from public.widget w where w.tok = encode(sha256(convert_to(t, 'UTF8')), 'hex')
$$;
create or replace function public.widget_scrivi(t text, i uuid, d text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  select w.user_id into u from public.widget w where w.tok = encode(sha256(convert_to(t, 'UTF8')), 'hex');
  if u is null then return false; end if;
  if (select count(*) from public.widget_in x where x.user_id = u) >= 300 then raise exception 'troppe spese in attesa'; end if;
  insert into public.widget_in (id, user_id, data) values (i, u, d) on conflict (id) do nothing;
  return true;
end $$;
revoke execute on function public.widget_leggi(text), public.widget_scrivi(text, uuid, text) from public;
grant execute on function public.widget_leggi(text), public.widget_scrivi(text, uuid, text) to anon, authenticated;
