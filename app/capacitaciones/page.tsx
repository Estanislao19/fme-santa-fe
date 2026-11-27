import { PageHero, SectionHeading } from "@/components/ui";
import TrainingCard from "@/components/TrainingCard";
import { getPublicContent } from "@/lib/content";
import { pageMetadata } from "@/utils/metadata";
import {getDisplaySettings} from "@/lib/display-settings";
import {isUpcomingTraining} from "@/lib/display-rules";
export const metadata = pageMetadata(
  "Capacitaciones",
  "Formación, herramientas y encuentros para emprendedoras de Santa Fe.",
  "/capacitaciones",
);
export const dynamic = "force-dynamic";
export default async function Page() {
  const trainings = await getPublicContent("trainings");
  const {settings}=await getDisplaySettings();
  const now=Date.now();
  const upcoming=settings.show_upcoming_training?trainings.filter(t=>isUpcomingTraining(t,now)):[];
  const past=trainings.filter(t=>t.status==="past");
  return (
    <>
      <PageHero
        title="Aprender también es emprender"
        description="Espacios para incorporar herramientas, compartir experiencias y seguir construyendo tu camino."
      />
      <div className="container">
        {upcoming.length>0&&<section className="section">
          <SectionHeading
            title="Próximas capacitaciones"
            description="Consultá la información de cada actividad y su forma de inscripción."
          />
          {upcoming
            .map((t) => (
              <TrainingCard key={t.slug} training={t} />
            ))}
        </section>}
        <section className="section">
          <SectionHeading
            title="Capacitaciones realizadas"
            description="Un lugar para volver a los encuentros, recuperar aprendizajes y compartir lo vivido."
          />
          {past
            .map((t) => (
              <TrainingCard key={t.slug} training={{...t,status:"past"}} />
            ))}
        </section>
      </div>
    </>
  );
}
