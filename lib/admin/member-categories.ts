import "server-only";
import {requireAdmin} from "./auth";
import {adminRecords} from "./data";
import type {MemberCategory} from "./display-schema";
export async function getAdminCategories(){
  const {client}=await requireAdmin();const categories:MemberCategory[]=[];let ready=true;
  for(let from=0;;from+=500){
    const {data,error}=await client.from("fme_categories").select("*").order("sort_order").order("name").range(from,from+499);
    if(error)throw new Error("No se pudieron leer los rubros.");
    for(const row of data){ready&&=typeof row.active==="boolean"&&typeof row.revision==="number";categories.push({...row,active:row.active??true,revision:row.revision??1,members:0} as MemberCategory);}
    if(data.length<500)break;
  }
  const members=await adminRecords("members");
  for(const category of categories)category.members=members.filter(m=>m.data.category===category.name).length;
  return {ready,categories};
}
