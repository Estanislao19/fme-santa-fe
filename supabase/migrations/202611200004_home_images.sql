-- Incremental e independiente. Ejecutar una sola vez, después de las migraciones existentes.
-- No altera ni reemplaza contenido, socias, convenios o archivos de Storage.
begin;
create table public.fme_home_images (
  slot text primary key check(slot in ('hero','introduction','training','alliance') or slot ~ '^activity-([1-9]|1[0-9]|20)$'),
  image_url text not null default '' check(length(image_url)<=2000 and (image_url='' or image_url ~ '^https://[^/]+/storage/v1/object/public/fme-media/[0-9a-f-]{36}/[0-9a-f-]{36}\.webp$')),
  alt text not null default '' check(length(alt)<=500),
  revision integer not null default 1 check(revision>=1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check((image_url='' and alt='') or (image_url<>'' and length(trim(alt))>0))
);
alter table public.fme_home_images enable row level security;
revoke all on public.fme_home_images from public,anon,authenticated;
grant select on public.fme_home_images to anon,authenticated;
grant update on public.fme_home_images to authenticated;
create policy "home images readable" on public.fme_home_images for select to anon,authenticated using(true);
create policy "admins update home images" on public.fme_home_images for update to authenticated using((select public.is_fme_admin())) with check((select public.is_fme_admin()));
create function public.fme_home_image_revision() returns trigger language plpgsql set search_path='' as $$
begin
  new.slot := old.slot;
  new.created_at := old.created_at;
  new.updated_at := now();
  new.revision := old.revision+1;
  return new;
end;
$$;
create trigger fme_home_images_touch before update on public.fme_home_images for each row execute function public.fme_home_image_revision();
revoke all on function public.fme_home_image_revision() from public,anon,authenticated;
-- Vacío significa «usar respaldo», sin copiar ni sobrescribir las imágenes actuales.
insert into public.fme_home_images(slot) values('hero'),('introduction'),('training'),('alliance');
insert into public.fme_home_images(slot) select 'activity-'||n from generate_series(1,20) n;
commit;
