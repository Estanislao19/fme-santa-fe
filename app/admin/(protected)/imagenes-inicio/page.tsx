import Link from "next/link";
import {requireAdmin} from "@/lib/admin/auth";
import {readHomeImages} from "@/lib/home-images";
import {getPublicContent} from "@/lib/content";
import {homeImageSources} from "@/data/home-images";
import HomeImagesEditor from "@/components/admin/HomeImagesEditor";
export default async function Page(){
  const {client}=await requireAdmin();
  const [{ready,images},trainings,alliances,collaborators]=await Promise.all([readHomeImages(client),getPublicContent("trainings"),getPublicContent("alliances"),getPublicContent("collaborators")]);
  const training=trainings.find(t=>t.status==="upcoming"&&t.featured)||trainings.find(t=>t.status==="upcoming");
  const alliance=alliances.find(t=>t.featured)||collaborators.find(t=>t.featured&&!t.demo)||alliances[0]||collaborators.find(t=>!t.demo);
  return <><h1>Imágenes del inicio</h1><p>Subí una fotografía o elegí una de la biblioteca y guardá cada espacio por separado. Los cambios se ven en la página de inicio sin nuevos deploys.</p><p>Las fotos de socias se administran en <Link href="/admin/socias">Socias</Link>. Los videos originales y las fichas de capacitaciones y alianzas se conservan. Si no hay una capacitación o alianza publicada, sus espacios se mostrarán cuando exista contenido disponible.</p><Link href="/" target="_blank" className="admin-link">Ver página de inicio</Link>
  {ready?<HomeImagesEditor sources={homeImageSources(images,training,alliance)} images={images}/>:<p role="alert">Ejecutá una sola vez la nueva migración <code>202611200004_home_images.sql</code> en el SQL Editor de Supabase. No repitas migraciones anteriores ni resetees la base. La Home conserva sus imágenes actuales mientras tanto.</p>}</>;
}
