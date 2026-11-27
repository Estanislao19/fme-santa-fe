"use server";
import {revalidatePath} from "next/cache";
import {requireAdmin} from "@/lib/admin/auth";
import {aboutInputSchema} from "@/lib/admin/about-schema";
export async function saveAbout(input:unknown){
  const {client}=await requireAdmin({writable:true});
  const parsed=aboutInputSchema.safeParse(input);
  if(!parsed.success)return {error:parsed.error.issues.map(i=>`${i.path.join(".")}: ${i.message}`).join(" · ")};
  const {data,revision}=parsed.data;
  const {data:saved,error}=await client.from("fme_about").update({data}).eq("id",1).eq("revision",revision).select("revision").maybeSingle();
  if(error||!saved)return {error:"No se pudo guardar o la página cambió en otra sesión. Comprobá la migración 006 y recargá antes de guardar."};
  revalidatePath("/nosotras");revalidatePath("/admin/nosotras");revalidatePath("/admin/imagenes");
  return {revision:saved.revision as number,message:"Nosotras y sede guardadas correctamente."};
}
