"use client";
import Link from "next/link";
import {useState,useTransition} from "react";
import {saveAbout} from "@/app/admin/about-actions";
import type {AboutContent} from "@/lib/admin/about-schema";
import {validMapUrl} from "@/lib/about-rules";
import MediaInput from "./MediaInput";
import ImageFrameControls from "./ImageFrameControls";
export default function AboutEditor({initial,revision:initialRevision}:{initial:AboutContent;revision:number}){
  const [data,setData]=useState(initial);const [revision,setRevision]=useState(initialRevision);const [pending,start]=useTransition();const [uploads,setUploads]=useState(0);const [message,setMessage]=useState("");const [error,setError]=useState("");
  function field<K extends keyof AboutContent>(key:K,value:AboutContent[K]){setData(previous=>({...previous,[key]:value}));setMessage("");}
  const textField=(key:keyof AboutContent,label:string,multiline=false)=> <label key={key}>{label}{multiline?<textarea rows={4} maxLength={16000} value={String(data[key])} onChange={e=>field(key,e.target.value as never)}/>:<input maxLength={key==="map_url"?6000:key==="hours"?3000:500} value={String(data[key])} onChange={e=>field(key,e.target.value as never)}/>}</label>;
  const check=(key:"history_visible"|"headquarters_visible"|"map_visible",label:string)=><label className="admin-check"><input type="checkbox" checked={data[key]} onChange={e=>field(key,e.target.checked)}/>{label}</label>;
  return <form className="admin-form" onSubmit={event=>{event.preventDefault();setError("");setMessage("");start(async()=>{try{const result=await saveAbout({data,revision});if(result.error)setError(result.error);else{setRevision(result.revision!);setMessage(result.message||"");}}catch{setError("No se pudo conectar. Tu edición se conserva; intentá guardar nuevamente.");}});}}>
    <fieldset disabled={pending}><legend>Presentación de Nosotras</legend><div className="admin-editor-fields">{textField("title","Título principal")}{textField("introduction","Introducción",true)}{textField("intro_title","Título de presentación")}{textField("intro_lead","Bajada",true)}{textField("intro_body","Texto de presentación",true)}</div>
      <MediaInput label="Fotografía institucional" value={data.intro_image} onChange={value=>field("intro_image",String(value))} onBusy={delta=>setUploads(n=>n+delta)}/>{textField("intro_alt","Descripción de la fotografía")}
    </fieldset>
    <fieldset disabled={pending}><legend>Historia</legend>{check("history_visible","Mostrar historia")}{textField("history_intro","Introducción a la historia",true)}
      {data.history.map((item,i)=><div className="admin-history-row" key={i}><h3>Hito {i+1}</h3>{(["title","date","description"] as const).map(key=><label key={key}>{({title:"Título",date:"Fecha o período",description:"Relato"})[key]}{key==="description"?<textarea value={item[key]} rows={3} maxLength={16000} onChange={e=>field("history",data.history.map((row,n)=>n===i?{...row,[key]:e.target.value}:row))}/>:<input value={item[key]} maxLength={500} onChange={e=>field("history",data.history.map((row,n)=>n===i?{...row,[key]:e.target.value}:row))}/>}</label>)}
      <label className="admin-check"><input type="checkbox" checked={item.active} onChange={e=>field("history",data.history.map((row,n)=>n===i?{...row,active:e.target.checked}:row))}/>Mostrar este hito</label><button type="button" disabled={i===0} onClick={()=>{const next=[...data.history];[next[i-1],next[i]]=[next[i],next[i-1]];field("history",next);}}>Subir en el orden</button><button type="button" disabled={i===data.history.length-1} onClick={()=>{const next=[...data.history];[next[i+1],next[i]]=[next[i],next[i+1]];field("history",next);}}>Bajar en el orden</button></div>)}
      <button type="button" disabled={data.history.length>=40} onClick={()=>field("history",[...data.history,{title:"",date:"",description:"",active:false}])}>Agregar hito</button>
    </fieldset>
    <fieldset disabled={pending}><legend>Equipo e institución</legend>{textField("team_title","Título del equipo")}{textField("team_intro","Texto introductorio del equipo",true)}<p><Link className="admin-link" href="/admin/equipo">Administrar integrantes del equipo</Link></p><p>Misión, visión y valores siguen disponibles en <Link href="/admin/configuracion">Configuración → Contenido institucional</Link>.</p></fieldset>
    <fieldset disabled={pending}><legend>Nuestra sede</legend>{check("headquarters_visible","Mostrar sección de sede")}<div className="admin-editor-fields">{textField("headquarters_name","Nombre de la sede")}{textField("address","Dirección completa")}{textField("locality","Localidad")}{textField("province","Provincia")}{textField("hours","Horarios de atención")}{textField("email","Email")}{textField("whatsapp","WhatsApp · código de país y área")}{textField("additional","Información adicional",true)}</div><p>Dejá vacíos los datos que no estén confirmados. No hace falta escribir [DATO A CONFIRMAR]. Estos datos se aplican a Nosotras; no cambian el header ni el footer.</p>
      <MediaInput label="Fotografía de la sede (opcional)" value={data.headquarters_image} onChange={value=>field("headquarters_image",String(value))} onBusy={delta=>setUploads(n=>n+delta)}/>
      {check("map_visible","Mostrar mapa")}{textField("map_url","URL de inserción del mapa")}
      <p>Google Maps: Compartir → Insertar un mapa. Copiá solo la URL del atributo src, sin el código iframe. También se admite la URL de inserción de OpenStreetMap. No se requieren claves nuevas.</p>
      {data.map_url&&(!validMapUrl(data.map_url)?<p role="alert">La URL no es un mapa de inserción permitido.</p>:<iframe className="headquarters-map" title="Vista previa del mapa de sede" src={data.map_url} loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" referrerPolicy="no-referrer"/>)}
    </fieldset>
    <fieldset disabled={pending}><ImageFrameControls images={[{url:data.intro_image,label:"Fotografía institucional"},{url:data.headquarters_image,label:"Fotografía de sede"}].filter(i=>i.url)} frames={data.imageFrames} onChange={value=>field("imageFrames",value)}/></fieldset>
    {error&&<p role="alert" className="admin-error">{error}</p>}{message&&<p role="status" className="admin-success">{message}</p>}
    <button className="button" disabled={pending||uploads>0}>{pending?"Guardando…":uploads?"Esperá a que terminen las imágenes":"Guardar Nosotras y sede"}</button>
  </form>;
}
