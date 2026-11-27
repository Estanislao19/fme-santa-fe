import {readFileSync,writeFileSync} from "node:fs";
import {aboutDefaults} from "../data/about";
import {team} from "../data/team";
import {slugify} from "../lib/admin/collections";
const sql=(value:string)=>`'${value.replaceAll("'","''")}'`;
const lines=[readFileSync("supabase/about-schema.sql","utf8"),"\n-- Contenido actual conservado. No sobrescribe ediciones previas.",`insert into public.fme_about(id,data) values(1,${sql(JSON.stringify(aboutDefaults))}::jsonb) on conflict(id) do nothing;`];
team.forEach((person,i)=>{
  const data={...person,image:person.image||"",demo:true,imageFrames:{}};
  lines.push(`insert into public.fme_content(id,kind,slug,data,active,state,sort_order) values('f6e00000-0000-4000-8000-${String(i+1).padStart(12,"0")}','team',${sql(slugify(person.role))},${sql(JSON.stringify(data))}::jsonb,false,'draft',${i}) on conflict(kind,slug) do nothing;`);
});
lines.push("commit;\n");
writeFileSync("supabase/migrations/202611260006_about_framing.sql",lines.join("\n"));
console.log("Generada migración 006 local. No se ejecutó SQL.");
