-- Fuente para 006. Ejecutar únicamente la migración completa generada, después de 005.
begin;
alter table public.fme_content drop constraint fme_content_kind_check;
alter table public.fme_content add constraint fme_content_kind_check check(kind in ('members','trainings','alliances','collaborators','projects','team'));
create table public.fme_about (
  id integer primary key check(id=1),
  data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<=200000),
  revision integer not null default 1 check(revision>=1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.fme_about enable row level security;
revoke all on public.fme_about from public,anon,authenticated;
grant select on public.fme_about to anon,authenticated;
grant update on public.fme_about to authenticated;
create policy "about readable" on public.fme_about for select to anon,authenticated using(true);
create policy "admins update about" on public.fme_about for update to authenticated using((select public.is_fme_admin())) with check((select public.is_fme_admin()));
create function public.fme_about_revision() returns trigger language plpgsql set search_path='' as $$
begin
  new.id := old.id;
  new.revision := old.revision+1;
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end;
$$;
create trigger fme_about_touch before update on public.fme_about for each row execute function public.fme_about_revision();
revoke all on function public.fme_about_revision() from public,anon,authenticated;
