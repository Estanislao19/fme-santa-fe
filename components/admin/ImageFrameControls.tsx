"use client";
import {frameFor,imageFrameStyle,type ImageFrames} from "@/lib/image-framing";
export default function ImageFrameControls({images,frames,onChange,disabled=false}:{images:{url:string;label:string;logo?:boolean}[];frames:ImageFrames;onChange:(frames:ImageFrames)=>void;disabled?:boolean}){
  return <fieldset className="admin-framing" disabled={disabled}><legend>Encuadre de imágenes</legend><p>Los ajustes se publican al guardar la ficha. «Imagen completa» evita recortes; «Rellenar» conserva el contenedor y permite elegir el punto de atención. No se modifica el archivo original.</p>
    {images.map(({url,label})=>{const frame=frameFor(frames,url);const update=(patch:Partial<typeof frame>)=>onChange({...frames,[url]:{...frame,...patch}});return <div key={`${label}-${url}`} className="admin-frame-item"><h3>{label}</h3>
      <div className="admin-frame-previews">{["Horizontal","Cuadrado","Vertical"].map((name,i)=><figure key={name}><div style={{aspectRatio:["1.6","1","0.8"][i],overflow:"hidden",position:"relative",background:"#e8ece6"}}><img src={url} alt={`Vista previa ${name.toLowerCase()} · ${label}`} style={{width:"100%",height:"100%",position:"absolute",inset:0,...imageFrameStyle(frame)}} loading="lazy"/></div><figcaption>{name}</figcaption></figure>)}</div>
      <label>Cómo mostrar la imagen<select value={frame.fit} onChange={e=>update({fit:e.target.value as "cover"|"contain"})}><option value="contain">Imagen completa</option><option value="cover">Rellenar contenedor</option></select></label>
      <label>Posición horizontal · {frame.x}%<input type="range" min={0} max={100} value={frame.x} onChange={e=>update({x:Number(e.target.value)})}/></label>
      <label>Posición vertical · {frame.y}%<input type="range" min={0} max={100} value={frame.y} onChange={e=>update({y:Number(e.target.value)})}/></label>
      <label>Zoom · {frame.zoom.toFixed(2)}×<input type="range" min={1} max={2} step={0.05} value={frame.zoom} onChange={e=>update({zoom:Number(e.target.value)})}/></label>
      <button type="button" onClick={()=>{const next={...frames};delete next[url];onChange(next);}}>Restaurar encuadre original</button><small>Para ver la imagen completa sin recortes, usar Imagen completa con zoom 1×. Revisá las tres proporciones antes de guardar.</small>
    </div>;})}
  </fieldset>;
}
