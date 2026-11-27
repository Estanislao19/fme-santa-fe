import {z} from "zod";
import {safeLink} from "./validation";
import {imageFramesSchema} from "@/lib/image-framing";
import {validMapUrl} from "@/lib/about-rules";
const short=z.string().trim().max(500);
const text=z.string().trim().max(16000);
const image=z.string().max(2000).refine(v=>safeLink(v,true),"La imagen no tiene una ruta válida.");
export const aboutSchema=z.object({
  title:short.min(1,"Completá el título de Nosotras."),introduction:text,intro_title:short,intro_lead:text,intro_body:text,intro_image:image,intro_alt:short,
  history_visible:z.boolean(),history_intro:text,history:z.array(z.object({title:short,date:short,description:text,active:z.boolean()}).strict()).max(40),team_title:short,team_intro:text,
  headquarters_visible:z.boolean(),headquarters_name:short,address:short,locality:short,province:short,hours:z.string().trim().max(3000),
  email:z.string().trim().max(320).refine(v=>!v||z.email().safeParse(v).success,"Revisá el email o dejalo vacío."),
  whatsapp:z.string().trim().refine(v=>!v||(/^\+?[\d ()-]{6,40}$/.test(v)&&v.replace(/\D/g,"").length>=6),"Ingresá un teléfono con código de país y área."),
  additional:text,map_visible:z.boolean(),map_url:z.string().trim().max(6000).refine(validMapUrl,"Usá una URL de inserción de Google Maps u OpenStreetMap, sin código HTML ni claves API."),headquarters_image:image,imageFrames:imageFramesSchema,
}).strict().superRefine((v,ctx)=>{if(v.intro_image&&!v.intro_alt)ctx.addIssue({code:"custom",path:["intro_alt"],message:"Describí la fotografía institucional."});});
export type AboutContent=z.infer<typeof aboutSchema>;
export const aboutInputSchema=z.object({data:aboutSchema,revision:z.number().int().min(1)}).strict();
