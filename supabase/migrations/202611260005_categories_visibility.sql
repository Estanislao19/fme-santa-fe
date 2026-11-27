-- Ejecutar una sola vez. Incremental: no borra ni reemplaza datos existentes.
begin;
alter table public.fme_categories add column active boolean not null default true;
alter table public.fme_categories add column revision integer not null default 1 check(revision>=1);
drop policy "public categories" on public.fme_categories;
create policy "active categories public" on public.fme_categories for select to anon,authenticated using(active);
-- La política administrativa existente sigue permitiendo ver y gestionar todos los rubros.
create function public.fme_category_before_write() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if TG_OP='DELETE' then
    if exists(select 1 from public.fme_content where kind='members' and data->>'category'=old.name) then
      raise exception 'El rubro tiene socias asociadas. Desactivalo para ocultarlo.' using errcode='23503';
    end if;
    return old;
  end if;
  new.id := old.id;
  new.revision := old.revision+1;
  return new;
end;
$$;
create trigger fme_category_version before update or delete on public.fme_categories for each row execute function public.fme_category_before_write();
create function public.fme_category_rename() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.name<>old.name then
    update public.fme_content set data=jsonb_set(data,'{category}',to_jsonb(new.name)) where kind='members' and data->>'category'=old.name;
  end if;
  return new;
end;
$$;
create trigger fme_category_rename after update of name on public.fme_categories for each row execute function public.fme_category_rename();
-- Evita carreras entre asignar una socia y borrar/renombrar su rubro.
-- Conserva registros históricos ajenos a categorías actuales si no cambia su asociación.
create function public.fme_member_category_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.kind<>'members' then return new; end if;
  if TG_OP='UPDATE' and new.data->>'category' is not distinct from old.data->>'category' then return new; end if;
  perform id from public.fme_categories where name=new.data->>'category' for share;
  if not found then raise exception 'Seleccioná un rubro existente.' using errcode='23503'; end if;
  return new;
end;
$$;
create trigger fme_member_category_guard before insert or update of data on public.fme_content for each row execute function public.fme_member_category_guard();
revoke all on function public.fme_category_before_write(),public.fme_category_rename(),public.fme_member_category_guard() from public,anon,authenticated;

create table public.fme_display_settings (
  id boolean primary key default true check(id),
  show_member_galleries boolean not null default false,
  show_upcoming_training boolean not null default true,
  revision integer not null default 1 check(revision>=1),
  updated_at timestamptz not null default now()
);
insert into public.fme_display_settings(id) values(true);
alter table public.fme_display_settings enable row level security;
revoke all on public.fme_display_settings from public,anon,authenticated;
grant select on public.fme_display_settings to anon,authenticated;
grant update on public.fme_display_settings to authenticated;
create policy "display settings readable" on public.fme_display_settings for select to anon,authenticated using(true);
create policy "admins update display settings" on public.fme_display_settings for update to authenticated using((select public.is_fme_admin())) with check((select public.is_fme_admin()));
create function public.fme_display_settings_revision() returns trigger language plpgsql set search_path='' as $$
begin
  new.id := old.id;
  new.revision := old.revision+1;
  new.updated_at := now();
  return new;
end;
$$;
create trigger fme_display_settings_touch before update on public.fme_display_settings for each row execute function public.fme_display_settings_revision();
revoke all on function public.fme_display_settings_revision() from public,anon,authenticated;
commit;
