import {PageHero,PhotoPlaceholder,SectionHeading,DemoLabel} from "@/components/ui";
import {getInstitutional} from "@/lib/institutional";
import {getPublicContent} from "@/lib/content";
import {getAbout} from "@/lib/about";
import {confirmedText,validMapUrl} from "@/lib/about-rules";
import {frameFor} from "@/lib/image-framing";
import {pageMetadata} from "@/utils/metadata";
import {whatsappLink} from "@/utils/links";
export const metadata=pageMetadata("Nosotras","Conocé a Fundación Mujeres Emprendedoras, su comunidad y su equipo en Santa Fe.","/nosotras");
export const dynamic="force-dynamic";
export default async function Page(){
  const [{content,values},{data:about},people]=await Promise.all([getInstitutional(),getAbout(),getPublicContent("team")]);
  const team=people.filter(p=>confirmedText(p.name)&&confirmedText(p.role));
  const history=about.history.filter(h=>h.active&&confirmedText(h.title)&&(confirmedText(h.date)||confirmedText(h.description)));
  const showMap=about.map_visible&&!!about.map_url&&validMapUrl(about.map_url);
  const showIntro=!!about.intro_image||[about.intro_title,about.intro_lead,about.intro_body].some(confirmedText);
  const showHeadquarters=about.headquarters_visible&&([about.address,about.locality,about.province,about.hours,about.email,about.whatsapp,about.additional,about.headquarters_image].some(confirmedText)||showMap);
  return <><PageHero title={about.title} description={confirmedText(about.introduction)?about.introduction:""}/><div className="container about-content">
    {showIntro&&<section className={`section${about.intro_image?" intro-grid":""}`}>
      {about.intro_image&&<PhotoPlaceholder image={about.intro_image} label={about.intro_alt} variant="sand" frame={frameFor(about.imageFrames,about.intro_image)}/>}
      <div>{confirmedText(about.intro_title)&&<h2>{about.intro_title}</h2>}{confirmedText(about.intro_lead)&&<p className="lede institutional-text">{about.intro_lead}</p>}{confirmedText(about.intro_body)&&<p className="institutional-text">{about.intro_body}</p>}</div>
    </section>}
    {about.history_visible&&(history.length>0||confirmedText(about.history_intro))&&<section className="section"><SectionHeading title="Nuestra historia" description={confirmedText(about.history_intro)?about.history_intro:undefined}/>{history.length>0&&<ol className="timeline">{history.map((h,i)=><li key={`${h.title}-${i}`}><span>{String(i+1).padStart(2,"0")}</span><div><h3>{h.title}</h3>{confirmedText(h.date)&&<p>{h.date}</p>}{confirmedText(h.description)&&<p className="institutional-text">{h.description}</p>}</div></li>)}</ol>}</section>}
    <section className="section mission-grid"><div><h2>Misión</h2><p className="institutional-text">{content.mission}</p></div><div><h2>Visión</h2><p className="institutional-text">{content.vision}</p></div></section>
    <section className="section"><SectionHeading title="Nuestros valores"/><div className="institutional-values">{values.map((v,i)=><div key={v.id}><span className="number">{String(i+1).padStart(2,"0")}</span><h3>{v.name}</h3><p>{v.description}</p></div>)}</div></section>
    {team.length>0&&<section className="section"><SectionHeading title={about.team_title||"Nuestro equipo"} description={confirmedText(about.team_intro)?about.team_intro:undefined}/><div className="team-grid">{team.map(p=><article key={p.slug||`${p.name}-${p.role}`}>
      {p.image&&<PhotoPlaceholder image={p.image} label={p.name} variant="sage" frame={frameFor(p.imageFrames,p.image)}/>}
      <p className="team-role">{p.role}</p><h3>{p.name}</h3>{confirmedText(p.description)&&<p className="institutional-text">{p.description}</p>}{p.demo&&<DemoLabel/>}
    </article>)}</div></section>}
    {showHeadquarters&&<section className={`section${showMap||about.headquarters_image?" form-section":""}`}><div><h2>{confirmedText(about.headquarters_name)?about.headquarters_name:"Nuestra sede"}</h2>
      {confirmedText(about.address)&&<p>{about.address}</p>}{[about.locality,about.province].some(confirmedText)&&<p>{[about.locality,about.province].filter(confirmedText).join(", ")}</p>}
      {confirmedText(about.hours)&&<p className="institutional-text">Horario: {about.hours}</p>}{confirmedText(about.email)&&<p><a href={`mailto:${about.email}`}>{about.email}</a></p>}
      {confirmedText(about.whatsapp)&&<p><a href={whatsappLink(about.whatsapp)||undefined}>WhatsApp: {about.whatsapp}</a></p>}{confirmedText(about.additional)&&<p className="institutional-text">{about.additional}</p>}
    </div>{(showMap||about.headquarters_image)&&<div>{about.headquarters_image&&<PhotoPlaceholder image={about.headquarters_image} label={about.headquarters_name||"Sede de FME"} frame={frameFor(about.imageFrames,about.headquarters_image)}/>}{showMap&&<iframe className="headquarters-map" src={about.map_url} title={`Ubicación de ${about.headquarters_name||"la sede de FME"}`} loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups" allowFullScreen/>}</div>}</section>}
  </div></>;
}
