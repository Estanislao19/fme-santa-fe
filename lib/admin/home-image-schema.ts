import {z} from "zod";
import {homeImageSlots} from "@/data/home-images";
export const homeImageSchema=z.object({
  slot:z.string().refine(v=>homeImageSlots.includes(v),"El espacio de la Home no es válido."),
  image_url:z.string().trim().max(2000).refine(value=>{
    if(!value)return true;
    try{const url=new URL(value);return url.protocol==="https:"&&!url.username&&!url.password&&!url.search&&!url.hash&&/^\/storage\/v1\/object\/public\/fme-media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/.test(url.pathname);}catch{return false;}
  },"Seleccioná una imagen válida de Supabase Storage."),
  alt:z.string().trim().max(500),
  revision:z.number().int().min(1),
}).strict().superRefine((v,ctx)=>{
  if(v.image_url&&!v.alt)ctx.addIssue({code:"custom",path:["alt"],message:"Describí la fotografía para lectores de pantalla."});
  if(!v.image_url&&v.alt)ctx.addIssue({code:"custom",path:["alt"],message:"Para restaurar el respaldo, quitá también el texto alternativo."});
});
export const homeImageColumns="slot,image_url,alt,revision";
