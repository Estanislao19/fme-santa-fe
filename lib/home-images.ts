import "server-only";
import {cache} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {publicClient} from "./content";
import {homeImageColumns} from "./admin/home-image-schema";
import type {HomeImage} from "@/data/home-images";
export async function readHomeImages(client:SupabaseClient){
  const {data,error}=await client.from("fme_home_images").select(homeImageColumns).order("slot");
  if(error){if(error.code==="PGRST205"||error.code==="42P01")return {ready:false,images:[] as HomeImage[]};throw new Error("No se pudieron leer las imágenes del inicio.");}
  return {ready:true,images:data as HomeImage[]};
}
export const getHomeImages=cache(async()=>{const client=publicClient();return client?readHomeImages(client):{ready:false,images:[] as HomeImage[]};});
export async function homeImageReferences(client:SupabaseClient){return (await readHomeImages(client)).images.map(r=>r.image_url).filter(Boolean);}
