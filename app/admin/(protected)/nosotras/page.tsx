import Link from "next/link";
import {requireAdmin} from "@/lib/admin/auth";
import {readAbout} from "@/lib/about";
import AboutEditor from "@/components/admin/AboutEditor";
export default async function Page(){
  const {client}=await requireAdmin();const about=await readAbout(client);
  return <><h1>Nosotras y sede</h1><p>Administrá la presentación, historia, fotografías y sede. <Link href="/admin/equipo">Equipo</Link> tiene su propio listado. Misión, visión y valores permanecen en <Link href="/admin/configuracion">Configuración</Link>.</p>{about.ready?<AboutEditor initial={about.data} revision={about.revision}/>:<p role="alert">Para habilitar esta sección, ejecutá primero la migración pendiente 202611260005_categories_visibility.sql y después 202611260006_about_framing.sql, una sola vez cada una. No repetir las anteriores ni ejecutar resets.</p>}</>;
}
