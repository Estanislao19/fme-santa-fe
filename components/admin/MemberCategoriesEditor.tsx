"use client";
import {useRef,useState,useTransition} from "react";
import {useRouter} from "next/navigation";
import {deleteMemberCategory,saveMemberCategory} from "@/app/admin/display-actions";
import type {MemberCategory} from "@/lib/admin/display-schema";
function CategoryRow({category,onSaved}:{category?:MemberCategory;onSaved:(message:string)=>void}){
  const router=useRouter();const [name,setName]=useState(category?.name||"");const [order,setOrder]=useState(category?.sort_order||0);const [active,setActive]=useState(category?.active??true);
  const [message,setMessage]=useState("");const [error,setError]=useState("");const [pending,start]=useTransition();const dialog=useRef<HTMLDialogElement>(null);const [confirmation,setConfirmation]=useState("");
  return <article className="admin-category-editor"><form className="admin-form" onSubmit={e=>{e.preventDefault();setError("");setMessage("");start(async()=>{try{const result=await saveMemberCategory({id:category?.id,name,sort_order:order,active,revision:category?.revision||1});if(result.error)setError(result.error);else{onSaved(result.message||"");if(!category){setName("");setOrder(0);setActive(true);}router.refresh();}}catch{setError("No se pudo conectar. Tu edición se conserva.");}});}}>
    <fieldset disabled={pending}><legend>{category?category.name:"Crear rubro"}</legend><label>Nombre del rubro<input value={name} required maxLength={100} onChange={e=>setName(e.target.value)}/></label><label>Orden<input type="number" min={0} max={100000} step={1} value={order} onChange={e=>setOrder(Number(e.target.value))}/></label><label className="admin-check"><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)}/>Rubro visible en los filtros públicos</label>
    {category&&<p>{category.members} {category.members===1?"socia asociada":"socias asociadas"}, incluidos borradores, inactivas y archivadas. Al renombrar se conservan las asociaciones.</p>}
    <button className="button" type="submit">{pending?"Guardando…":category?"Guardar rubro":"Crear rubro"}</button>
    {category&&<button type="button" className="admin-danger-button" disabled={category.members>0} onClick={()=>{setError("");setConfirmation("");dialog.current?.showModal();}}>Eliminar definitivamente</button>}
    {category&&category.members>0&&<p>Este rubro no se puede borrar. Podés ocultarlo desactivando su visibilidad.</p>}
    </fieldset></form>{message&&<p role="status">{message}</p>}{error&&<p role="alert" className="admin-error">{error}</p>}
    {category&&<dialog ref={dialog} aria-labelledby={`delete-category-${category.id}`}><h2 id={`delete-category-${category.id}`}>¿Eliminar este rubro definitivamente?</h2><p>Solo se puede eliminar si no tiene socias asociadas. Escribí <strong>{category.name}</strong> para confirmar. Esta acción no se puede deshacer.</p><label>Nombre exacto<input value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></label><div className="admin-row-actions"><button disabled={pending} onClick={()=>dialog.current?.close()}>Cancelar</button><button disabled={pending||confirmation!==category.name} onClick={()=>start(async()=>{try{const result=await deleteMemberCategory({id:category.id,revision:category.revision,confirmation});if(result.error){setError(result.error);dialog.current?.close();}else{onSaved(result.message||"");dialog.current?.close();router.refresh();}}catch{setError("No se pudo eliminar. Intentá nuevamente.");dialog.current?.close();}})}>Confirmar eliminación</button></div></dialog>}
  </article>;
}
export default function MemberCategoriesEditor({categories}:{categories:MemberCategory[]}){
  const [message,setMessage]=useState("");
  return <><p role="status">{message}</p><CategoryRow onSaved={setMessage}/>{categories.map(category=><CategoryRow key={`${category.id}-${category.revision}`} category={category} onSaved={setMessage}/>)}</>;
}
