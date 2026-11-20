"use client";
import {useState,useTransition} from "react";
import type {HomeImage,HomeImageSource} from "@/data/home-images";
import MediaInput from "./MediaInput";
import {saveHomeImage,selectHomeMedia} from "@/app/admin/home-image-actions";

function ImageEditor({source,record}:{source:HomeImageSource;record:HomeImage}){
  const [saved,setSaved]=useState(record);
  const [url,setUrl]=useState(record.image_url);
  const [alt,setAlt]=useState(record.alt);
  const [busy,setBusy]=useState(0);
  const [pending,start]=useTransition();
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [files,setFiles]=useState<{name:string;url:string}[]|null>(null);
  const [page,setPage]=useState(0);
  const [loading,setLoading]=useState(false);
  async function library(){setLoading(true);setError("");try{const result=await selectHomeMedia();if(result.error)setError(result.error);else {setFiles(result.files||[]);setPage(0);}}catch{setError("No se pudo abrir la biblioteca.");}finally{setLoading(false);}}
  return <form className="admin-home-image" onSubmit={event=>{
    event.preventDefault();setError("");setMessage("");start(async()=>{
      try{const result=await saveHomeImage({...saved,image_url:url,alt});if(result.error)setError(result.error);else if(result.record){setSaved(result.record);setMessage(url?"Imagen del inicio guardada correctamente.":"Respaldo original restaurado correctamente.");}}
      catch{setError("No se pudo guardar. Tu edición se conserva; intentá nuevamente.");}
    });
  }}>
    <h2>{source.title}</h2><p>{source.note}</p>
    <p><small>{saved.image_url?"Imagen personalizada guardada":"Actualmente se utiliza el respaldo original"}</small></p>
    {!url&&<img className="admin-home-preview" src={source.image_url} alt={source.alt} width={320} height={220} loading="lazy"/>}
    <fieldset disabled={pending}>
      <MediaInput label="Fotografía para este espacio" value={url} onBusy={delta=>setBusy(n=>n+delta)} onChange={value=>{setUrl(String(value));setMessage("");if(!value)setAlt("");}}/>
      <button type="button" disabled={!!busy||loading} onClick={()=>void library()}>{loading?"Abriendo biblioteca…":"Seleccionar de la biblioteca"}</button>
      {files&&<div className="admin-home-picker" aria-label={`Biblioteca para ${source.title}`}>
        <p>Elegí una fotografía existente. No se modifica la ficha donde ya se utiliza.</p>
        <div className="admin-home-picker-grid">{files.slice(page*12,page*12+12).map(file=><button type="button" key={file.url} disabled={!!busy} onClick={()=>{setUrl(file.url);setFiles(null);setMessage("");}} aria-label={`Seleccionar ${file.name}`}><img src={file.url} alt="Fotografía de la biblioteca" width={140} height={100} loading="lazy"/><small>{file.name}</small></button>)}</div>
        {!files.length&&<p>No hay imágenes guardadas. Podés subir una nueva.</p>}
        {files.length>12&&<div className="actions"><button type="button" disabled={!page} onClick={()=>setPage(n=>n-1)}>Anterior</button><span>{page+1} / {Math.ceil(files.length/12)}</span><button type="button" disabled={(page+1)*12>=files.length} onClick={()=>setPage(n=>n+1)}>Siguiente</button></div>}
        <button type="button" onClick={()=>setFiles(null)}>Cerrar biblioteca</button>
      </div>}
      <label htmlFor={`alt-${source.slot}`}>Descripción de la fotografía (texto alternativo)</label>
      <input id={`alt-${source.slot}`} value={alt} maxLength={500} required={!!url} disabled={!url} onChange={event=>setAlt(event.target.value)}/>
      <p><small>Describí lo que se ve en el material oficial. La etiqueta DEMO desaparece solo en este espacio al guardar una fotografía propia.</small></p>
      <div className="actions"><button type="submit" disabled={!!busy}>{pending?"Guardando…":"Guardar esta imagen"}</button><button type="button" disabled={!!busy} onClick={()=>{setUrl("");setAlt("");setMessage("Respaldo seleccionado. Guardá esta imagen para publicarlo.");}}>Usar respaldo original</button></div>
    </fieldset>
    {message&&<p role="status">{message}</p>}{error&&<p role="alert" className="admin-error">{error}</p>}
  </form>;
}
export default function HomeImagesEditor({sources,images}:{sources:HomeImageSource[];images:HomeImage[]}){
  return <div>{sources.map(source=>{const record=images.find(r=>r.slot===source.slot);return record?<ImageEditor key={source.slot} source={source} record={record}/>:<p key={source.slot}>Falta configurar {source.title}. Comprobá la migración de imágenes del inicio.</p>;})}</div>;
}
