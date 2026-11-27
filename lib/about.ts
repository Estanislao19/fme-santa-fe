import "server-only";
import {cache} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {publicClient} from "./content";
import {aboutDefaults} from "@/data/about";
import {aboutSchema} from "./admin/about-schema";
export async function readAbout(client:SupabaseClient){
  const {data,error}=await client.from("fme_about").select("data,revision").eq("id",1).maybeSingle();
  if(error){if(error.code==="PGRST205"||error.code==="42P01")return {ready:false,data:aboutSchema.parse(aboutDefaults),revision:1};throw new Error("No se pudo leer la página Nosotras.");}
  return {ready:!!data,data:aboutSchema.parse(data?.data||aboutDefaults),revision:Number(data?.revision||1)};
}
export const getAbout=cache(async()=>{const client=publicClient();return client?readAbout(client):{ready:false,data:aboutSchema.parse(aboutDefaults),revision:1};});
export async function aboutImageReferences(client:SupabaseClient){
  const {data}=await readAbout(client);return [data.intro_image,data.headquarters_image,...Object.keys(data.imageFrames)].filter(Boolean);
}
