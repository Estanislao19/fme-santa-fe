import Link from "next/link";
import {getAdminCategories} from "@/lib/admin/member-categories";
import MemberCategoriesEditor from "@/components/admin/MemberCategoriesEditor";
export default async function Page(){
  const {ready,categories}=await getAdminCategories();
  return <><h1>Rubros de socias</h1><p>Creá, renombrá y ordená los rubros. Desactivarlos retira el filtro público y conserva las socias y sus asociaciones. Un número menor se muestra primero.</p><Link className="admin-link" href="/admin/socias">Volver a socias</Link>{ready?<MemberCategoriesEditor categories={categories}/>:<p role="alert">Aplicá una sola vez 202611260005_categories_visibility.sql para habilitar esta gestión. No repitas migraciones anteriores ni resetees la base.</p>}</>;
}
