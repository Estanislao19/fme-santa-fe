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


-- Contenido actual conservado. No sobrescribe ediciones previas.
insert into public.fme_about(id,data) values(1,'{"title":"Un lugar para encontrarnos. Una red para crecer.","introduction":"Somos Fundación Mujeres Emprendedoras, una comunidad de Santa Fe que acompaña y visibiliza a mujeres y sus emprendimientos.","intro_title":"Una comunidad de emprendedoras en Santa Fe.","intro_lead":"Buscamos crear espacios de formación, encuentro y colaboración para las mujeres emprendedoras de Santa Fe.","intro_body":"Cada emprendimiento tiene una historia propia. En FME queremos que esas historias tengan un lugar donde darse a conocer, conectar con otras experiencias y encontrar oportunidades.","intro_image":"/media/demo/comunidad/encuentro-demo.webp","intro_alt":"Las mujeres que hacen FME","history_visible":false,"history_intro":"La historia institucional está en preparación. Los hitos y las fechas se incorporarán con información confirmada por la Fundación.","history":[{"title":"El inicio","date":"","description":"","active":false},{"title":"Los primeros encuentros","date":"","description":"","active":false},{"title":"El crecimiento de la comunidad","date":"","description":"","active":false},{"title":"Los proyectos compartidos","date":"","description":"","active":false},{"title":"FME hoy","date":"","description":"","active":false}],"team_title":"Nuestro equipo","team_intro":"","headquarters_visible":true,"headquarters_name":"Nuestra sede","address":"","locality":"","province":"","hours":"","email":"","whatsapp":"","additional":"","map_visible":false,"map_url":"","headquarters_image":"","imageFrames":{}}'::jsonb) on conflict(id) do nothing;
insert into public.fme_content(id,kind,slug,data,active,state,sort_order) values('f6e00000-0000-4000-8000-000000000001','team','presidenta','{"role":"Presidenta","name":"[DATO A CONFIRMAR]","description":"Información del equipo pendiente de confirmación.","image":"","demo":true,"imageFrames":{}}'::jsonb,false,'draft',0) on conflict(kind,slug) do nothing;
insert into public.fme_content(id,kind,slug,data,active,state,sort_order) values('f6e00000-0000-4000-8000-000000000002','team','secretaria','{"role":"Secretaria","name":"[DATO A CONFIRMAR]","description":"Información del equipo pendiente de confirmación.","image":"","demo":true,"imageFrames":{}}'::jsonb,false,'draft',1) on conflict(kind,slug) do nothing;
insert into public.fme_content(id,kind,slug,data,active,state,sort_order) values('f6e00000-0000-4000-8000-000000000003','team','comision-de-eventos','{"role":"Comisión de Eventos","name":"[DATO A CONFIRMAR]","description":"Información del equipo pendiente de confirmación.","image":"","demo":true,"imageFrames":{}}'::jsonb,false,'draft',2) on conflict(kind,slug) do nothing;
insert into public.fme_content(id,kind,slug,data,active,state,sort_order) values('f6e00000-0000-4000-8000-000000000004','team','comunicacion','{"role":"Comunicación","name":"[DATO A CONFIRMAR]","description":"Información del equipo pendiente de confirmación.","image":"","demo":true,"imageFrames":{}}'::jsonb,false,'draft',3) on conflict(kind,slug) do nothing;
insert into public.fme_content(id,kind,slug,data,active,state,sort_order) values('f6e00000-0000-4000-8000-000000000005','team','administracion','{"role":"Administración","name":"[DATO A CONFIRMAR]","description":"Información del equipo pendiente de confirmación.","image":"","demo":true,"imageFrames":{}}'::jsonb,false,'draft',4) on conflict(kind,slug) do nothing;
insert into public.fme_content(id,kind,slug,data,active,state,sort_order) values('f6e00000-0000-4000-8000-000000000006','team','voluntarias','{"role":"Voluntarias","name":"[DATO A CONFIRMAR]","description":"Información del equipo pendiente de confirmación.","image":"","demo":true,"imageFrames":{}}'::jsonb,false,'draft',5) on conflict(kind,slug) do nothing;
commit;
