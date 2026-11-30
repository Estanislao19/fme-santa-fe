import { z } from "zod";
import { collectionKinds, collections, type ContentKind } from "./collections";
import {validInstant} from "@/lib/display-rules";
import {imageFramesSchema} from "@/lib/image-framing";
import {confirmedText} from "@/lib/about-rules";
import {normalizeInstagram} from "@/lib/instagram";

export function safeLink(value: string, media = false) {
  if (!value) return true;
  if (media && /^\/(images|media)\/[a-zA-Z0-9/_ .-]+$/.test(value) && !value.includes("..")) return true;
  try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password; } catch { return false; }
}
const text = z.string().max(12000, "El texto es demasiado largo.");
const link = z.string().max(2000).refine(v => safeLink(v), "Usá una dirección HTTPS completa.");
const image = z.string().max(2000).refine(v => safeLink(v, true), "La ruta de la imagen no es válida.");
export function payloadSchema(kind: ContentKind) {
  const fields = Object.values(collections).find(c => c.kind === kind)!.fields;
  const shape: Record<string, z.ZodType> = { demo: z.boolean().default(false) };
  for (const f of fields) {
    shape[f.key] = f.type === "checkbox" ? z.boolean().default(false)
      : f.type === "datetime" ? z.string().refine(v=>!v||validInstant(v),"Ingresá una fecha y hora válidas.").default("")
      : f.type === "gallery" ? z.array(image).max(20).default([])
      : f.type === "lines" ? z.array(z.string().max(500)).max(40).default([])
      : f.type === "image" ? image.default("")
      : f.type === "url" ? link.default("")
      : f.options ? z.enum(f.options as [string, ...string[]])
      : f.required ? z.string().trim().min(1, "Completá este campo.").max(f.key === "description" ? 1200 : 200)
      : text.default("");
  }
  // Campos numéricos legados: conservar montos existentes sin inventar recaudación.
  if (kind === "projects") { shape.target = z.number().nonnegative().optional(); shape.raised = z.number().nonnegative().optional(); }
  if(["alliances","collaborators","team","trainings"].includes(kind))shape.imageFrames=imageFramesSchema;
  if(kind==="collaborators"){
    shape.instagram=z.string().max(2000).transform(v=>normalizeInstagram(v)).refine(v=>v!==null,"Ingresá la URL HTTPS del perfil de Instagram, por ejemplo https://www.instagram.com/usuario/.").default("");
    shape.mediaPresentation=z.enum(["Automática","Retrato","Logo"]).default("Automática");
  }
  return z.object(shape).strict().superRefine((data, ctx) => {
    if (kind === "trainings" && data.video && !data.image) ctx.addIssue({code:"custom",path:["image"],message:"Agregá una imagen principal para usar como poster del video."});
    if(kind==="trainings"&&data.endsAt&&(!data.startsAt||Date.parse(String(data.endsAt))<Date.parse(String(data.startsAt))))ctx.addIssue({code:"custom",path:["endsAt"],message:"La finalización requiere un inicio y no puede ser anterior."});
  });
}
export const envelopeSchema = z.object({
  id: z.uuid().optional(), kind: z.enum(collectionKinds),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usá letras minúsculas, números y guiones.").max(100),
  active: z.boolean(), featured: z.boolean(), sort_order: z.number().int().min(0).max(100000),
  state: z.enum(["draft", "published", "archived"]), revision: z.number().int().min(1),
  data: z.record(z.string(), z.unknown()),
}).strict();
export function validateRecord(input: unknown) {
  const envelope = envelopeSchema.parse(input);
  const data=payloadSchema(envelope.kind).parse(envelope.data);
  if(envelope.kind==="team"&&envelope.state==="published"&&envelope.active&&(!confirmedText(String(data.name))||!confirmedText(String(data.role))))throw new Error("Completá el nombre y la función confirmados antes de publicar al integrante.");
  return { ...envelope, data };
}
