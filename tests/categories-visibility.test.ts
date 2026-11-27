import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {categorySchema,displaySettingsSchema} from "../lib/admin/display-schema";
import {payloadSchema} from "../lib/admin/validation";
import {defaultDisplaySettings,showMemberGallery,isUpcomingTraining,isExpiredTraining,nextTraining,trainingWindow,toLocalDateTime,fromLocalDateTime} from "../lib/display-rules";
import {trainings} from "../data/trainings";

test("Galerías: ocultas por defecto, doble permiso y sin vacíos ni cambios de fotos",()=>{
  const member={showGallery:true,gallery:["https://example.invalid/producto.webp"]};
  const before=JSON.stringify(member);
  assert.equal(showMemberGallery(defaultDisplaySettings,member),false);
  const enabled={...defaultDisplaySettings,show_member_galleries:true};
  assert.equal(showMemberGallery(enabled,member),true);
  assert.equal(showMemberGallery(enabled,{...member,showGallery:false}),false);
  assert.equal(showMemberGallery(enabled,{gallery:member.gallery}),false);
  assert.equal(showMemberGallery(enabled,{showGallery:true,gallery:[]}),false);
  assert.equal(JSON.stringify(member),before);
});

test("Agenda: vigencia, cierre, fechas ambiguas, fin explícito y zona horaria de Santa Fe",()=>{
  const now=Date.parse("2026-11-26T12:00:00-03:00");
  const training={...trainings[0],demo:false,date:"27/11/2026",time:"10:30"};
  assert.equal(isUpcomingTraining(training,now),true);
  assert.equal(isUpcomingTraining({...training,date:"25/11/2026"},now),false);
  assert.equal(isExpiredTraining({...training,date:"25/11/2026"},now),true);
  assert.equal(isUpcomingTraining({...training,status:"past"},now),false);
  for(const date of ["[DATO A CONFIRMAR]","31/02/2026","2026-02-30","27 de noviembre",""]){assert.equal(isUpcomingTraining({...training,date},now),false);}
  assert.equal(isUpcomingTraining({...training,date:"2026-11-26",time:"11:00"},now),false);
  assert.equal(isUpcomingTraining({...training,date:"2026-11-26",time:"[DATO A CONFIRMAR]"},now),true);
  const explicit={...training,startsAt:"2026-11-26T11:00:00-03:00",endsAt:"2026-11-26T13:00:00-03:00"};
  assert.equal(isUpcomingTraining(explicit,now),true);
  assert.equal(isUpcomingTraining(explicit,Date.parse(explicit.endsAt)),false);
  assert.equal(trainingWindow({...explicit,endsAt:"2026-11-26T10:00:00-03:00"}),null);
  assert.equal(trainingWindow({...explicit,startsAt:"fecha inválida"}),null);
  const earlier={...training,slug:"primera",date:"26/11/2026",time:"14:00"};
  assert.equal(nextTraining([training,earlier],now)?.slug,"primera");
  assert.equal(nextTraining([{...training,featured:true},earlier],now)?.slug,training.slug);
  assert.equal(nextTraining([{...training,date:"25/11/2026"}],now),undefined);
  assert.equal(toLocalDateTime("2026-11-27T13:30:00Z"),"2026-11-27T10:30");
  assert.equal(fromLocalDateTime("2026-11-27T10:30"),"2026-11-27T10:30:00-03:00");
});

test("Visibilidad y rubros: validaciones estrictas y nuevos campos opcionales compatibles",()=>{
  assert.equal(categorySchema.safeParse({name:"Rubro",sort_order:0,active:true,revision:1}).success,true);
  assert.equal(categorySchema.safeParse({name:"",sort_order:-1,active:true,revision:1}).success,false);
  assert.equal(displaySettingsSchema.safeParse({...defaultDisplaySettings,show_member_galleries:"true"}).success,false);
  const {slug,...document}=trainings[0];
  const data=payloadSchema("trainings").parse(document);
  assert.equal(data.startsAt,"");
  assert.equal(payloadSchema("trainings").safeParse({...document,startsAt:"2026-11-27T10:00:00-03:00",endsAt:"2026-11-26T10:00:00-03:00"}).success,false);
});

test("Migración 005: preservación, rubros con asociaciones, permisos, orden y visibilidad",async()=>{
  const db=new PGlite();
  try{
    await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
    create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security;
    grant usage on schema storage to anon,authenticated;grant all on storage.objects to authenticated;
    insert into auth.users values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');`);
    for(const file of ["supabase/migrations/202610230001_fme_cms.sql","supabase/seed.sql","supabase/migrations/202610230002_institutional.sql","supabase/migrations/202610290003_benefits.sql","supabase/migrations/202611200004_home_images.sql"])await db.exec(readFileSync(file,"utf8"));
    await db.exec(`insert into fme_admins(user_id) values('11111111-1111-4111-8111-111111111111');`);
    const tables=["fme_content","fme_admins","fme_institutional","fme_values","fme_benefits","fme_benefit_categories","fme_home_images","storage.objects"];
    const before=await Promise.all(tables.map(t=>db.query(`select * from ${t} order by 1`)));
    const categoriesBefore=await db.query(`select id,name,sort_order from fme_categories order by id`);
    await db.exec(readFileSync("supabase/migrations/202611260005_categories_visibility.sql","utf8"));
    for(let i=0;i<tables.length;i++)assert.deepEqual((await db.query(`select * from ${tables[i]} order by 1`)).rows,before[i].rows,`${tables[i]} intacta`);
    assert.deepEqual((await db.query(`select id,name,sort_order from fme_categories order by id`)).rows,categoriesBefore.rows);
    await db.exec(`set role anon;`);
    assert.deepEqual((await db.query(`select show_member_galleries,show_upcoming_training from fme_display_settings`)).rows,[{show_member_galleries:false,show_upcoming_training:true}]);
    await assert.rejects(db.exec(`update fme_display_settings set show_member_galleries=true`));
    await db.exec(`reset role;set role authenticated;select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);`);
    assert.equal((await db.query(`update fme_display_settings set show_member_galleries=true returning id`)).rows.length,0);
    assert.equal((await db.query(`update fme_categories set active=false returning id`)).rows.length,0);
    await assert.rejects(db.exec(`insert into fme_categories(name) values('No autorizado')`));
    await db.exec(`select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);`);
    const category=(await db.query<{id:string}>(`insert into fme_categories(name,sort_order) values('Prueba',999) returning id`)).rows[0];
    const member=(await db.query<{id:string}>(`insert into fme_content(kind,slug,state,active,data) values('members','prueba-galeria','archived',false,'{"name":"Prueba","category":"Prueba","gallery":["https://example.invalid/producto.webp"],"image":"https://example.invalid/principal.webp"}') returning id`)).rows[0];
    await assert.rejects(db.query(`delete from fme_categories where id=$1`,[category.id]),"Ni una socia archivada permite borrar su rubro");
    const renamed=await db.query<{revision:number}>(`update fme_categories set name='Prueba renombrada',active=false,sort_order=1 where id=$1 and revision=1 returning revision`,[category.id]);
    assert.equal(renamed.rows[0].revision,2);
    assert.equal((await db.query(`update fme_categories set name='Obsoleto' where id=$1 and revision=1 returning id`,[category.id])).rows.length,0);
    const record=(await db.query<{data:{category:string;gallery:string[];image:string};revision:number}>(`select data,revision from fme_content where id=$1`,[member.id])).rows[0];
    assert.equal(record.data.category,"Prueba renombrada");assert.equal(record.revision,2);
    assert.deepEqual(record.data.gallery,["https://example.invalid/producto.webp"]);assert.equal(record.data.image,"https://example.invalid/principal.webp");
    await db.query(`update fme_content set data=jsonb_set(data,'{showGallery}','true') where id=$1`,[member.id]);
    await db.exec(`update fme_display_settings set show_member_galleries=true,show_upcoming_training=false where revision=1;`);
    assert.equal((await db.query(`update fme_display_settings set show_upcoming_training=true where revision=1 returning id`)).rows.length,0);
    await db.exec(`reset role;set role anon;select set_config('request.jwt.claim.sub','',false);`);
    assert.equal((await db.query(`select * from fme_categories where id=$1`,[category.id])).rows.length,0);
    assert.deepEqual((await db.query(`select show_member_galleries,show_upcoming_training,revision from fme_display_settings`)).rows,[{show_member_galleries:true,show_upcoming_training:false,revision:2}]);
    await db.exec(`reset role;set role authenticated;select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);`);
    await db.query(`update fme_categories set active=true where id=$1`,[category.id]);
    assert.equal((await db.query(`select name from fme_categories order by sort_order,name`)).rows.some((r:any)=>r.name==="Prueba renombrada"),true);
    await db.exec(`insert into fme_categories(name) values('Sin socias');delete from fme_categories where name='Sin socias';`);
    await assert.rejects(db.exec(`insert into fme_content(kind,slug,data) values('members','sin-rubro','{"category":"No existe"}')`));
    await db.exec(`reset role;set role anon;`);
    assert.equal((await db.query(`select * from fme_categories where id=$1`,[category.id])).rows.length,1);
    await db.exec(`reset role;delete from fme_admins;set role authenticated;select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);`);
    assert.equal((await db.query(`update fme_display_settings set show_member_galleries=false returning id`)).rows.length,0);
  }finally{await db.close();}
});
