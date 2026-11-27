import type {CSSProperties} from "react";
import {z} from "zod";
export const imageFrameSchema=z.object({fit:z.enum(["cover","contain"]),x:z.number().min(0).max(100),y:z.number().min(0).max(100),zoom:z.number().min(1).max(2)}).strict();
export const imageFramesSchema=z.record(z.string().max(2000).refine(value=>{
  if(/^\/(images|media)\/[a-zA-Z0-9/_ .-]+$/.test(value)&&!value.includes(".."))return true;
  try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return false;}
}),imageFrameSchema).refine(v=>Object.keys(v).length<=60,"Se permiten hasta 60 encuadres por ficha.").default({});
export type ImageFrame=z.infer<typeof imageFrameSchema>;
export type ImageFrames=Record<string,ImageFrame>;
export function frameFor(frames:ImageFrames|undefined,url:string):ImageFrame{
  const parsed=imageFrameSchema.safeParse(frames?.[url]);
  return parsed.success?parsed.data:{fit:"contain",x:50,y:50,zoom:1};
}
export function imageFrameStyle(frame?:ImageFrame):CSSProperties{
  if(!frame)return {};
  return {objectFit:frame.fit,objectPosition:`${frame.x}% ${frame.y}%`,transform:`scale(${frame.zoom})`,transformOrigin:`${frame.x}% ${frame.y}%`};
}
