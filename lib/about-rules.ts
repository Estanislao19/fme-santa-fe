export function confirmedText(value?:string){return !!value?.trim()&&!/\[\s*(?:DATO A CONFIRMAR|DEMO\s*\/\s*REEMPLAZAR)\s*\]/i.test(value);}
export function validMapUrl(value:string){
  if(!value)return true;
  try{
    const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password||u.hash||u.port||u.searchParams.has("key"))return false;
    if(u.hostname==="www.google.com"&&u.pathname==="/maps/embed")return !!(u.searchParams.get("pb")||u.searchParams.get("q"));
    if(u.hostname==="maps.google.com"&&u.pathname==="/maps")return u.searchParams.get("output")==="embed"&&!!u.searchParams.get("q");
    return u.hostname==="www.openstreetmap.org"&&u.pathname==="/export/embed.html"&&!!u.searchParams.get("bbox");
  }catch{return false;}
}
