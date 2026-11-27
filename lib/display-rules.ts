import type {Training} from "@/types";
export const defaultDisplaySettings={show_member_galleries:false,show_upcoming_training:true,revision:1};
export type DisplaySettings=typeof defaultDisplaySettings;
export function showMemberGallery(settings:DisplaySettings,member:{showGallery?:boolean;gallery:string[]}){
  return settings.show_member_galleries&&member.showGallery===true&&member.gallery.length>0;
}
export function validInstant(value:string){
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)&&Number.isFinite(Date.parse(value))&&validDay(value.slice(0,10));
}
function validDay(value:string){const d=new Date(`${value}T12:00:00Z`);return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}
// No Date.parse de fechas editoriales ambiguas; solo ISO o día/mes/año.
export function trainingWindow(training:Pick<Training,"date"|"time"|"startsAt"|"endsAt">){
  let start:number;
  if(training.startsAt){if(!validInstant(training.startsAt))return null;start=Date.parse(training.startsAt);}
  else{
    const raw=training.date.trim();const local=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(raw);
    const day=local?`${local[3]}-${local[2].padStart(2,"0")}-${local[1].padStart(2,"0")}`:raw;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!validDay(day))return null;
    const time=/^([01]?\d|2[0-3]):([0-5]\d)(?:\s*(?:h|hs))?$/i.exec(training.time.trim());
    start=Date.parse(`${day}T${time?`${time[1].padStart(2,"0")}:${time[2]}`:"23:59:59"}-03:00`);
  }
  if(training.endsAt&&(!validInstant(training.endsAt)||Date.parse(training.endsAt)<start))return null;
  return {start,end:training.endsAt?Date.parse(training.endsAt):start};
}
export function isUpcomingTraining(training:Training,now=Date.now()){
  const window=trainingWindow(training);return training.status==="upcoming"&&!!window&&window.end>now;
}
export function isExpiredTraining(training:Training,now=Date.now()){
  const window=trainingWindow(training);return training.status==="past"||!!window&&window.end<=now;
}
export function nextTraining(trainings:Training[],now=Date.now()){
  const upcoming=trainings.filter(t=>isUpcomingTraining(t,now)).sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)||trainingWindow(a)!.start-trainingWindow(b)!.start);
  return upcoming[0];
}
export function toLocalDateTime(value:string){
  if(!value||!validInstant(value))return "";
  return new Date(Date.parse(value)-3*60*60*1000).toISOString().slice(0,16);
}
export function fromLocalDateTime(value:string){return value?`${value}:00-03:00`:"";}
