// NextURL normaliza las direcciones loopback a localhost. Conservar la
// comparación exacta en producción; en loopback comprobar también Host real.
export function sameUploadOrigin(origin:string|null,targetOrigin:string,host:string|null){
  if(!origin)return false;
  if(origin===targetOrigin)return true;
  try{
    const source=new URL(origin);const target=new URL(targetOrigin);
    return origin===source.origin&&target.hostname==="localhost"&&
      ["127.0.0.1","[::1]"].includes(source.hostname)&&
      source.protocol===target.protocol&&source.port===target.port&&
      host?.toLowerCase()===source.host.toLowerCase();
  }catch{return false;}
}
