export function orderedSupporters<T extends {featured?:boolean;order?:number;name:string}>(records:T[]):T[]{
  return [...records].sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)||(a.order||0)-(b.order||0)||a.name.localeCompare(b.name,"es"));
}
