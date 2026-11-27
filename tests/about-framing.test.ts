import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {aboutDefaults} from "../data/about";
import {team} from "../data/team";
import {aboutSchema} from "../lib/admin/about-schema";
import {confirmedText,validMapUrl} from "../lib/about-rules";
import {imageFrameSchema,imageFramesSchema,frameFor,imageFrameStyle} from "../lib/image-framing";
import {orderedSupporters} from "../lib/supporters";
import {validateRecord} from "../lib/admin/validation";

test("Encuadres: posición y zoom limitados, logos completos, originales intactos",()=>{
  const original={"https://example.invalid/foto.webp":{fit:"cover" as const,x:20,y:10,zoom:1.25}};
  const before=JSON.stringify(original);
  assert.equal(frameFor({},"logo").fit,"contain");assert.equal(frameFor({},"foto").fit,"contain");
  assert.deepEqual(imageFrameStyle(frameFor(original,"https://example.invalid/foto.webp")),{objectFit:"cover",objectPosition:"20% 10%",transform:"scale(1.25)",transformOrigin:"20% 10%"});
  assert.equal(JSON.stringify(original),before);
  for(const patch of [{x:-1},{x:101},{y:101},{zoom:0.9},{zoom:2.1},{fit:"fill"},{extra:true}])assert.equal(imageFrameSchema.safeParse({...original["https://example.invalid/foto.webp"],...patch}).success,false);
  assert.equal(imageFramesSchema.safeParse({"javascript:alert(1)":original["https://example.invalid/foto.webp"]}).success,false);
});

test("Colaboradores publicados: DEMO no es un filtro oculto, destacan y conservan orden",()=>{
  const records=[{name:"Pablo Farías",order:1,demo:true,kind:"Persona"},{name:"Ejemplo",order:20,demo:true,kind:"Empresa"},{name:"Destacada",order:99,featured:true,demo:false,kind:"Institución"}];
  const before=JSON.stringify(records);const sorted=orderedSupporters(records);
  assert.deepEqual(sorted.map(r=>r.name),["Destacada","Pablo Farías","Ejemplo"]);assert.equal(sorted[1].demo,true);assert.equal(JSON.stringify(records),before);
});

test("Nosotras: campos vacíos, mapas seguros y publicación del equipo con datos confirmados",()=>{
  assert.ok(aboutSchema.safeParse(aboutDefaults).success);assert.equal(aboutDefaults.address,"");assert.equal(aboutDefaults.map_url,"");
  assert.equal(confirmedText("[DATO A CONFIRMAR]"),false);assert.equal(confirmedText(""),false);assert.equal(confirmedText("Dato confirmado"),true);
  for(const url of ["https://www.google.com/maps/embed?pb=prueba-local","https://maps.google.com/maps?q=prueba&output=embed","https://www.openstreetmap.org/export/embed.html?bbox=0,0,1,1",""])assert.equal(validMapUrl(url),true);
  for(const url of ["javascript:alert(1)","//evil.invalid/map","https://www.google.com.evil.invalid/maps/embed?pb=x","https://www.google.com/maps/embed/v1/place?key=secreto","https://evil.invalid/embed","https://user:pass@www.google.com/maps/embed?pb=x","<iframe src='https://www.google.com/maps/embed?pb=x'></iframe>"]){assert.equal(validMapUrl(url),false);assert.equal(aboutSchema.safeParse({...aboutDefaults,map_url:url}).success,false);}
  assert.equal(aboutSchema.safeParse({...aboutDefaults,email:"incorrecto"}).success,false);
  const record={kind:"team",slug:"integrante-local",state:"draft",active:false,featured:false,sort_order:0,revision:1,data:{name:"[DATO A CONFIRMAR]",role:"Función",description:"",image:""}};
  assert.ok(validateRecord(record));assert.throws(()=>validateRecord({...record,state:"published",active:true}));
  assert.equal(validateRecord({...record,state:"published",active:true,data:{...record.data,name:"Persona de prueba local"}}).data.name,"Persona de prueba local");
});

test("Migración 006: conserva registros, importa equipo como borradores y protege Nosotras con RLS",async()=>{
  const db=new PGlite();
  try{
    await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
    create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security;
    grant usage on schema storage to anon,authenticated;grant all on storage.objects to authenticated;
    insert into auth.users values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');`);
    for(const file of ["supabase/migrations/202610230001_fme_cms.sql","supabase/seed.sql","supabase/migrations/202610230002_institutional.sql","supabase/migrations/202610290003_benefits.sql","supabase/migrations/202611200004_home_images.sql","supabase/migrations/202611260005_categories_visibility.sql"])await db.exec(readFileSync(file,"utf8"));
    await db.exec(`insert into fme_admins(user_id) values('11111111-1111-4111-8111-111111111111');`);
    const tables=["fme_content","fme_categories","fme_admins","fme_institutional","fme_values","fme_benefits","fme_benefit_categories","fme_home_images","fme_display_settings","storage.objects"];
    const before=await Promise.all(tables.map(t=>db.query(`select * from ${t} order by 1`)));
    await db.exec(readFileSync("supabase/migrations/202611260006_about_framing.sql","utf8"));
    for(let i=0;i<tables.length;i++)assert.deepEqual((await db.query(`select * from ${tables[i]} ${tables[i]==="fme_content"?"where kind<>'team'":""} order by 1`)).rows,before[i].rows,`${tables[i]} permanece intacta`);
    assert.deepEqual((await db.query(`select data->>'role' role,data->>'name' name,state,active from fme_content where kind='team' order by sort_order`)).rows,team.map(p=>({role:p.role,name:p.name,state:"draft",active:false})));
    await db.exec(`set role anon;`);
    assert.equal((await db.query(`select * from fme_content where kind='team'`)).rows.length,0);
    await assert.rejects(db.exec(`update fme_about set data='{}'`));
    await db.exec(`reset role;set role authenticated;select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);`);
    assert.equal((await db.query(`update fme_about set data='{}' returning id`)).rows.length,0);
    assert.equal((await db.query(`update fme_content set active=true where kind='team' returning id`)).rows.length,0);
    await db.exec(`select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);`);
    const content={...aboutDefaults,headquarters_visible:false,map_visible:false,additional:"Prueba local",intro_image:"https://example.invalid/institucional.webp"};
    assert.equal((await db.query<{revision:number}>(`update fme_about set data=$1 where id=1 and revision=1 returning revision`,[content])).rows[0].revision,2);
    assert.equal((await db.query(`update fme_about set data=$1 where id=1 and revision=1 returning id`,[aboutDefaults])).rows.length,0);
    const draft=(await db.query<{id:string}>(`select id from fme_content where kind='team' order by sort_order limit 1`)).rows[0];
    const frames={"https://example.invalid/persona.webp":{fit:"contain",x:50,y:30,zoom:1}};
    await db.query(`update fme_content set data=data||$1::jsonb,state='published',active=true,sort_order=3 where id=$2`,[{name:"Persona de prueba local",role:"Función de prueba",image:"https://example.invalid/persona.webp",imageFrames:frames},draft.id]);
    await db.exec(`reset role;set role anon;`);
    assert.equal((await db.query(`select * from fme_content where kind='team'`)).rows.length,1);
    assert.equal((await db.query<{data:typeof content}>(`select data from fme_about`)).rows[0].data.intro_image,content.intro_image);
    await db.exec(`reset role;set role authenticated;select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);`);
    await db.query(`update fme_content set active=false where id=$1`,[draft.id]);
    assert.deepEqual((await db.query<{data:{imageFrames:unknown}}>(`select data from fme_content where id=$1`,[draft.id])).rows[0].data.imageFrames,frames);
    const created=await db.query<{id:string}>(`insert into fme_content(kind,slug,data,state,active) values('team','nueva-persona-local','{"name":"Prueba","role":"Prueba"}','draft',false) returning id`);
    assert.equal(created.rows.length,1);
    await assert.rejects(db.exec(`delete from fme_about`));
    await db.exec(`reset role;delete from fme_admins;set role authenticated;`);
    assert.equal((await db.query(`update fme_about set data='{}' returning id`)).rows.length,0);
  }finally{await db.close();}
});
