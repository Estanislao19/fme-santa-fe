import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {homeImageSources,homeImageSlots} from "../data/home-images";
import {media} from "../data/media";
import {homeImageSchema} from "../lib/admin/home-image-schema";
const image="https://example.supabase.co/storage/v1/object/public/fme-media/11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222.webp";

test("Imágenes del inicio: respaldos, galería y reemplazos independientes sin tocar socias",()=>{
  assert.equal(homeImageSlots.length,24);
  const originals=JSON.stringify(media);
  const defaults=homeImageSources([]);
  assert.equal(defaults.length,8);assert.equal(defaults[0].image_url,media.videos.hero.poster);
  const replacement={slot:"hero",image_url:image,alt:"Encuentro de FME",revision:2};
  const sources=homeImageSources([replacement]);
  assert.deepEqual(sources[0].replacement,replacement);assert.equal(sources[1].replacement,undefined);
  assert.equal(JSON.stringify(media),originals);
  const training={title:"Actividad",image:"/images/actividad.webp",gallery:["/images/uno.webp","/images/dos.webp"]};
  const withTraining=homeImageSources([],training,{name:"Alianza",image:"/images/alianza.webp"});
  assert.equal(withTraining.filter(s=>s.slot.startsWith("activity-")).length,2);
  assert.equal(withTraining.find(s=>s.slot==="training")?.image_url,training.image);
  assert.equal(withTraining.find(s=>s.slot==="alliance")?.image_url,"/images/alianza.webp");
  assert.ok(!sources.some(s=>s.slot.includes("member")));
});

test("Imágenes del inicio: validación de espacios, URLs, accesibilidad y revisión",()=>{
  const input={slot:"hero",image_url:image,alt:"Encuentro",revision:1};
  assert.ok(homeImageSchema.safeParse(input).success);
  assert.ok(homeImageSchema.safeParse({...input,image_url:"",alt:""}).success);
  for(const patch of [{slot:"socias"},{slot:"activity-21"},{alt:""},{revision:0},{image_url:"javascript:alert(1)"},{image_url:"https://example.com/photo.webp"},{image_url:"",alt:"Descripción sin foto"},{extra:true}])assert.equal(homeImageSchema.safeParse({...input,...patch}).success,false);
});

test("Migración 004: aditiva, RLS, edición concurrente, restauración y administrador revocado",async()=>{
  const db=new PGlite();
  try{
    await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
    create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security;
    grant usage on schema storage to anon,authenticated;grant all on storage.objects to authenticated;
    insert into auth.users values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');`);
    for(const path of ["supabase/migrations/202610230001_fme_cms.sql","supabase/seed.sql","supabase/migrations/202610230002_institutional.sql","supabase/migrations/202610290003_benefits.sql"])await db.exec(readFileSync(path,"utf8"));
    await db.exec(`insert into fme_admins(user_id) values('11111111-1111-4111-8111-111111111111');`);
    const tables=["fme_content","fme_admins","fme_categories","fme_institutional","fme_values","fme_benefits","fme_benefit_categories"];
    const before=await Promise.all(tables.map(t=>db.query(`select * from ${t} order by 1`)));
    await db.exec(readFileSync("supabase/migrations/202611200004_home_images.sql","utf8"));
    for(let i=0;i<tables.length;i++)assert.deepEqual((await db.query(`select * from ${tables[i]} order by 1`)).rows,before[i].rows);
    await db.exec(`set role anon;`);
    assert.equal((await db.query(`select * from fme_home_images`)).rows.length,24);
    await assert.rejects(db.exec(`update fme_home_images set alt='No permitido'`));
    await db.exec(`reset role;set role authenticated;select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);`);
    assert.equal((await db.query(`update fme_home_images set image_url=$1,alt='No permitido' where slot='hero' returning slot`,[image])).rows.length,0);
    await db.exec(`select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);`);
    const edited=await db.query<{revision:number}>(`update fme_home_images set image_url=$1,alt='Encuentro de FME' where slot='hero' and revision=1 returning revision`,[image]);
    assert.equal(edited.rows[0].revision,2);
    assert.equal((await db.query(`update fme_home_images set alt='Edición obsoleta' where slot='hero' and revision=1 returning slot`)).rows.length,0);
    assert.equal((await db.query<{image_url:string}>(`select image_url from fme_home_images where slot='introduction'`)).rows[0].image_url,"");
    await assert.rejects(db.exec(`update fme_home_images set alt='' where slot='hero'`));
    await assert.rejects(db.exec(`delete from fme_home_images where slot='hero'`));
    await assert.rejects(db.exec(`insert into fme_home_images(slot) values('invalid')`));
    await db.exec(`reset role;set role anon;`);
    assert.equal((await db.query<{image_url:string}>(`select image_url from fme_home_images where slot='hero'`)).rows[0].image_url,image);
    await db.exec(`reset role;set role authenticated;select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);update fme_home_images set image_url='',alt='' where slot='hero';`);
    assert.equal((await db.query<{revision:number}>(`select revision from fme_home_images where slot='hero'`)).rows[0].revision,3);
    await db.exec(`reset role;delete from fme_admins;set role authenticated;`);
    assert.equal((await db.query(`update fme_home_images set image_url=$1,alt='Revocado' where slot='hero' returning slot`,[image])).rows.length,0);
  }finally{await db.close();}
});
