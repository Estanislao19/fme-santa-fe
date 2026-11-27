import { requireAdmin } from "@/lib/admin/auth";
import {readDisplaySettings} from "@/lib/display-settings";
import DisplaySettingsEditor from "@/components/admin/DisplaySettingsEditor";
import Link from "next/link";
import { getInstitutionalAdmin } from "@/lib/institutional";
import InstitutionalEditor from "@/components/admin/InstitutionalEditor";
export default async function Page(){const {client}=await requireAdmin();const [visibility,institutional]=await Promise.all([readDisplaySettings(client),getInstitutionalAdmin()]);return <><h1>Configuración</h1><DisplaySettingsEditor initial={visibility.settings} ready={visibility.ready}/><InstitutionalEditor initial={institutional.content} initialValues={institutional.values}/><h2>Rubros del directorio</h2><p>Administrá nombres, orden y visibilidad de los rubros sin perder las asociaciones con socias.</p><p><Link className="admin-link" href="/admin/rubros">Gestionar rubros de socias</Link></p><p><Link className="admin-link" href="/admin/imagenes">Gestionar la biblioteca de imágenes</Link></p><div className="admin-notice"><h2>Acceso y publicación</h2><p>Las cuentas administradoras se autorizan desde Supabase por una persona responsable. Este panel no puede otorgarse permisos a sí mismo.</p><p>Para habilitar nuevas cuentas o cambiar configuración de deploy, consultá SUPABASE-NETLIFY.md. Para el uso diario, consultá ADMINISTRADOR.md.</p><p>Los formularios públicos conservan su estado actual: no envían ni guardan datos.</p></div></>;}

