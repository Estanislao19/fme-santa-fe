import {media, isDemoMedia} from "./media";

export const homeImageSlots = ["hero", "introduction", "training", "alliance", ...Array.from({length:20}, (_,i)=>`activity-${i+1}`)] as [string, ...string[]];
export type HomeImage = {slot:string; image_url:string; alt:string; revision:number};
export type HomeImageSource = {slot:string; title:string; note:string; image_url:string; alt:string; replacement?:HomeImage};

// Respaldo editorial: no se escriben ni alteran fotografías de las fichas originales.
export function homeImageSources(records:HomeImage[], training?:{image?:string;gallery:string[];title:string}, alliance?:{image?:string;gallery?:string[];logo?:string;name:string}) {
  const gallery=training?.gallery.length?training.gallery:media.activities;
  const count=Math.max(gallery.length,...records.filter(r=>r.image_url&&r.slot.startsWith("activity-")).map(r=>Number(r.slot.split("-")[1])));
  const definitions=[
    {slot:"hero",title:"Presentación · portada principal",note:"Una fotografía reemplaza visualmente el video principal, sin borrarlo.",image_url:media.videos.hero.poster,alt:media.videos.hero.label},
    {slot:"introduction",title:"Quiénes somos · fotografía institucional",note:"Junto a «Detrás de cada idea, hay una mujer».",image_url:media.introduction,alt:"Encuentros de nuestra comunidad"},
    {slot:"training",title:"Formación y comunidad · imagen principal",note:"Reemplaza visualmente la foto o video de la capacitación destacada solo en la Home.",image_url:training?.image||media.videos.activity.poster,alt:training?.title||"Formación y comunidad"},
    {slot:"alliance",title:"Alianzas · fotografía destacada",note:"Solo cambia la imagen de inicio; conserva la ficha de la alianza.",image_url:alliance?.image||alliance?.gallery?.[0]||alliance?.logo||media.alliance,alt:alliance?`Colaboración con ${alliance.name}`:"Alianzas de FME"},
    ...Array.from({length:Math.min(count,20)},(_,i)=>({slot:`activity-${i+1}`,title:`Formación y comunidad · galería ${i+1}`,note:"Fotografía del carrusel de actividades en el bloque de formación.",image_url:gallery[i]||media.activities[i%media.activities.length],alt:training?.title||"Actividades de la comunidad"})),
  ];
  return definitions.map(d=>({...d,alt:isDemoMedia(d.image_url)?"DEMO: fotografía ilustrativa. No representa personas ni actividades de FME.":d.alt,replacement:records.find(r=>r.slot===d.slot&&r.image_url)}));
}
