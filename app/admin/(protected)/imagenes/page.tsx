import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { adminRecords } from "@/lib/admin/data";
import MediaLibrary from "@/components/admin/MediaLibrary";
import {benefitImageReferences} from "@/lib/benefits";
import {homeImageReferences} from "@/lib/home-images";
import {mediaFiles} from "@/lib/admin/media-files";
import {aboutImageReferences} from "@/lib/about";
export default async function Page() {
  const {client}=await requireAdmin();const records=await adminRecords();const references=JSON.stringify([...records.map(r=>r.data),...await benefitImageReferences(client),...await homeImageReferences(client),...await aboutImageReferences(client)]);
  const files=(await mediaFiles(client)).map(file=>({...file,referenced:references.includes(file.url)}));
  return <><Link className="admin-link" href="/admin/configuracion">Volver a configuración</Link><h1>Biblioteca de imágenes</h1><MediaLibrary files={files}/></>;
}
