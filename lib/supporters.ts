export function orderedSupporters<T extends {featured?:boolean;order?:number;name:string}>(records:T[]):T[]{
  return [...records].sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)||(a.order||0)-(b.order||0)||a.name.localeCompare(b.name,"es"));
}

export function supporterPhoto(record:{image?:string;logo?:string;kind?:string;mediaPresentation?:string}):string|undefined {
  if(record.mediaPresentation==="Logo")return undefined;
  if(record.image)return record.image;
  // Older records may have a portrait uploaded in the Logo field. Keep its URL
  // and saved framing unchanged; an explicit admin choice always takes priority.
  const person=record.mediaPresentation==="Retrato"||/\b(persona|diputad[oa]|senador[a]?|profesional)\b/i.test(record.kind||"");
  return person?record.logo:undefined;
}
