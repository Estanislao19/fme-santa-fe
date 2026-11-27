"use server";
import {z} from "zod";
import {revalidatePath} from "next/cache";
import {requireAdmin} from "@/lib/admin/auth";
import {categorySchema,displaySettingsSchema} from "@/lib/admin/display-schema";
export async function saveMemberCategory(input:unknown){
  const {client}=await requireAdmin({writable:true});
  const parsed=categorySchema.safeParse(input);if(!parsed.success)return {error:"Revisá nombre, orden y estado del rubro."};
  const {id,revision,...values}=parsed.data;
  const query=id?client.from("fme_categories").update(values).eq("id",id).eq("revision",revision):client.from("fme_categories").insert(values);
  const {data,error}=await query.select("id").maybeSingle();
  if(error||!data)return {error:error?.code==="23505"?"Ya existe un rubro con ese nombre.":"No se pudo guardar o el rubro cambió en otra sesión. Recargá y volvé a intentar."};
  revalidatePath("/","layout");return {message:"Rubro guardado correctamente."};
}
export async function deleteMemberCategory(input:unknown){
  const {client}=await requireAdmin({writable:true});
  const parsed=z.object({id:z.uuid(),revision:z.number().int().min(1),confirmation:z.string().min(1)}).strict().safeParse(input);
  if(!parsed.success)return {error:"Confirmación inválida."};
  const {data,error}=await client.from("fme_categories").delete().eq("id",parsed.data.id).eq("revision",parsed.data.revision).eq("name",parsed.data.confirmation).select("id").maybeSingle();
  if(error?.code==="23503")return {error:"El rubro tiene socias asociadas. Podés desactivarlo sin perder información."};
  if(error||!data)return {error:"No se eliminó. Revisá el nombre de confirmación o recargá el listado."};
  revalidatePath("/","layout");return {message:"Rubro eliminado correctamente."};
}
export async function saveDisplaySettings(input:unknown){
  const {client}=await requireAdmin({writable:true});
  const parsed=displaySettingsSchema.safeParse(input);if(!parsed.success)return {error:"Configuración inválida."};
  const {revision,...values}=parsed.data;
  const {data,error}=await client.from("fme_display_settings").update(values).eq("id",true).eq("revision",revision).select("revision").maybeSingle();
  if(error||!data)return {error:"No se pudo guardar o la configuración cambió en otra sesión. Recargá antes de guardar."};
  revalidatePath("/","layout");return {revision:data.revision as number,message:"Visibilidad guardada correctamente."};
}
