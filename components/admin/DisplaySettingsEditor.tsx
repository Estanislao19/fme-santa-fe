"use client";
import {useState,useTransition} from "react";
import {saveDisplaySettings} from "@/app/admin/display-actions";
import type {DisplaySettings} from "@/lib/display-rules";
export default function DisplaySettingsEditor({initial,ready}:{initial:DisplaySettings;ready:boolean}){
  const [settings,setSettings]=useState(initial);const [pending,start]=useTransition();const [message,setMessage]=useState("");const [error,setError]=useState("");
  return <section><h2>Visibilidad en la web</h2>{!ready?<p role="alert">Aplicá la nueva migración 202611260005_categories_visibility.sql para habilitar estos controles. No repitas las migraciones anteriores.</p>:<form className="admin-form" onSubmit={event=>{event.preventDefault();setError("");setMessage("");start(async()=>{try{const result=await saveDisplaySettings(settings);if(result.error)setError(result.error);else {setSettings(s=>({...s,revision:result.revision!}));setMessage(result.message||"");}}catch{setError("No pudimos conectar. Tu edición se conserva; intentá nuevamente.");}});}}>
    <fieldset disabled={pending}><legend>Socias y capacitaciones</legend>
      <label className="admin-check"><input type="checkbox" checked={settings.show_member_galleries} onChange={e=>setSettings({...settings,show_member_galleries:e.target.checked})}/>Permitir galerías secundarias de socias</label><p>Control general. Cada socia necesita además tener activada «Mostrar imágenes secundarias» en su ficha. Las fotografías principales no cambian.</p>
      <label className="admin-check"><input type="checkbox" checked={settings.show_upcoming_training} onChange={e=>setSettings({...settings,show_upcoming_training:e.target.checked})}/>Mostrar próxima capacitación</label><p>Se muestra únicamente si hay una actividad publicada, activa y con fecha vigente. Al desactivarlo se ocultan la propuesta de Home, la agenda de próximas actividades y los accesos de inscripción. El historial permanece disponible.</p>
      <button className="button" type="submit">{pending?"Guardando…":"Guardar visibilidad"}</button>
    </fieldset>{message&&<p role="status">{message}</p>}{error&&<p role="alert" className="admin-error">{error}</p>}
  </form>}</section>;
}
