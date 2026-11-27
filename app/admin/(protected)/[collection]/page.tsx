import { notFound } from "next/navigation";
import { collections } from "@/lib/admin/collections";
import { adminRecords } from "@/lib/admin/data";
import RecordList from "@/components/admin/RecordList";
import {requireAdmin} from "@/lib/admin/auth";
import {readAbout} from "@/lib/about";
export default async function Page({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  if (!Object.hasOwn(collections, collection)) notFound();
  const c = collections[collection]; const records = await adminRecords(c.kind);
  if(c.kind==="team"){const {client}=await requireAdmin();if(!(await readAbout(client)).ready)return <><h1>Equipo</h1><p role="alert">Aplicá primero la migración pendiente 005 y luego 202611260006_about_framing.sql para habilitar la gestión del equipo. No repitas migraciones anteriores.</p></>;}
  return <RecordList initial={records} collection={collection} title={c.title} />;
}
