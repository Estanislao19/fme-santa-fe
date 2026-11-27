import { notFound } from "next/navigation";
import { collections, type ContentRecord } from "@/lib/admin/collections";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminCategories } from "@/lib/admin/member-categories";
import RecordEditor from "@/components/admin/RecordEditor";
import {readAbout} from "@/lib/about";
export default async function Page({ params }: { params: Promise<{collection:string;id:string}> }) {
  const { collection,id }=await params;
  if(!Object.hasOwn(collections,collection))notFound();
  const { client }=await requireAdmin();let record:ContentRecord|null=null;
  if(collections[collection].kind==="team"&&!(await readAbout(client)).ready)return <><h1>Equipo</h1><p role="alert">Aplicá primero la migración pendiente 005 y luego 202611260006_about_framing.sql para administrar integrantes.</p></>;
  if(id!=="nuevo") {
    if(!/^[0-9a-f-]{36}$/.test(id))notFound();
    const {data,error}=await client.from("fme_content").select("*").eq("kind",collections[collection].kind).eq("id",id).maybeSingle();
    if(error)throw new Error("No se pudo abrir el contenido.");if(!data)notFound();record=data as ContentRecord;
  }
  return <RecordEditor collection={collection} initial={record} categories={collection==="socias"?(await getAdminCategories()).categories.map(c=>c.name):[]}/>;
}
