"use server";
import {revalidatePath} from "next/cache";
import {requireAdmin} from "@/lib/admin/auth";
import {homeImageSchema,homeImageColumns} from "@/lib/admin/home-image-schema";
import {supabaseConfig} from "@/lib/supabase/config";
import {mediaFiles} from "@/lib/admin/media-files";
import type {HomeImage} from "@/data/home-images";

export async function saveHomeImage(input:unknown):Promise<{error?:string;record?:HomeImage}>{
  const {client}=await requireAdmin({writable:true});
  const parsed=homeImageSchema.safeParse(input);
  if(!parsed.success)return {error:parsed.error.issues.map(i=>i.message).join(" · ")};
  const {slot,revision,...values}=parsed.data;
  const prefix=`${supabaseConfig()!.url.replace(/\/$/,"")}/storage/v1/object/public/fme-media/`;
  if(values.image_url){
    if(!values.image_url.startsWith(prefix))return {error:"Seleccioná una imagen de la biblioteca de FME o subí una nueva."};
    const path=values.image_url.slice(prefix.length);
    if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/.test(path))return {error:"La ruta de la imagen no es válida."};
    const {data,error}=await client.storage.from("fme-media").list(path.split("/")[0],{search:path.split("/")[1],limit:2});
    if(error||!data.some(file=>file.name===path.split("/")[1]))return {error:"La imagen ya no está en la biblioteca. Volvé a seleccionarla."};
  }
  try{
    const {data,error}=await client.from("fme_home_images").update(values).eq("slot",slot).eq("revision",revision).select(homeImageColumns).maybeSingle();
    if(error)return {error:"No se pudo guardar. Comprobá que ejecutaste la migración de imágenes del inicio."};
    if(!data)return {error:"Esta imagen cambió en otra sesión. Recargá antes de guardar."};
    revalidatePath("/");revalidatePath("/admin/imagenes-inicio");revalidatePath("/admin/imagenes");
    return {record:data as HomeImage};
  }catch{return {error:"No se pudo conectar. Tu edición se conserva; intentá guardar nuevamente."};}
}
export async function selectHomeMedia():Promise<{files?:{name:string;url:string}[];error?:string}>{
  const {client}=await requireAdmin({writable:true});
  try{return {files:await mediaFiles(client)};}catch{return {error:"No se pudo abrir la biblioteca. Intentá nuevamente."};}
}
