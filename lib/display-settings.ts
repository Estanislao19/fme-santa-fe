import "server-only";
import {cache} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {publicClient} from "./content";
import {defaultDisplaySettings,type DisplaySettings} from "./display-rules";
export async function readDisplaySettings(client:SupabaseClient){
  const {data,error}=await client.from("fme_display_settings").select("show_member_galleries,show_upcoming_training,revision").eq("id",true).maybeSingle();
  if(error){if(error.code==="42P01"||error.code==="PGRST205")return {ready:false,settings:defaultDisplaySettings};throw new Error("No se pudo leer la configuración de visibilidad.");}
  return {ready:!!data,settings:data as DisplaySettings||defaultDisplaySettings};
}
export const getDisplaySettings=cache(async()=>{const client=publicClient();return client?readDisplaySettings(client):{ready:false,settings:defaultDisplaySettings};});
