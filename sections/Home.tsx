import { getPublicContent, getCategories } from "@/lib/content";
import Link from "next/link";
import { Button, DemoLabel, PhotoPlaceholder } from "@/components/ui";
import MemberCard from "@/components/MemberCard";
import { ContributionCTA } from "@/components/Institutional";
import { media } from "@/data/media";
import EditorialCarousel from "@/components/EditorialCarousel";
import EditorialVideo from "@/components/EditorialVideo";
import { participationOptions } from "@/data/participation";
import { getInstitutional } from "@/lib/institutional";
import {getHomeImages} from "@/lib/home-images";
import {homeImageSources} from "@/data/home-images";
import {getDisplaySettings} from "@/lib/display-settings";
import {nextTraining} from "@/lib/display-rules";
import {frameFor} from "@/lib/image-framing";

export default async function Home() {
  const [members, trainings, alliances, collaborators, categories, {content}] = await Promise.all([getPublicContent("members"), getPublicContent("trainings"), getPublicContent("alliances"), getPublicContent("collaborators"), getCategories(), getInstitutional()]);
  const {settings}=await getDisplaySettings();
  const training = settings.show_upcoming_training?nextTraining(trainings):undefined;
  const alliance = alliances.find(item=>item.featured) || collaborators.find(item=>item.featured) || alliances[0] || collaborators[0];
  const formalAlliance=alliances.some(item=>item===alliance);
  const homeMembers = [...members].sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)).slice(0,8);
  const {images}=await getHomeImages();
  const sources=homeImageSources(images,training,alliance);
  const replacement=(slot:string)=>sources.find(s=>s.slot===slot)?.replacement;
  const heroImage=replacement("hero");
  const introImage=replacement("introduction");
  const trainingImage=replacement("training");
  const allianceImage=replacement("alliance");
  const alliancePhoto=allianceImage?.image_url||alliance?.image||(alliance&&"gallery" in alliance?alliance.gallery[0]:undefined)||alliance?.logo||media.alliance;
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <div className="container hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">Mujeres que impulsan a mujeres</p>
            <h1 id="home-title">
              Juntas, hacemos
              <br />
              florecer <em>ideas.</em>
            </h1>
            <p>
              Una comunidad de Santa Fe para conectar, aprender y hacer visible
              el talento de mujeres emprendedoras.
            </p>
            <div className="actions">
              <Button href="/comunidad">Quiero ser parte</Button>
              <Link className="text-link" href="/nosotras">
                Conocé FME
              </Link>
            </div>
            <p className="hero-note">
              De Santa Fe, con una convicción:
              <br />
              <span>cuando una crece, crecemos todas.</span>
            </p>
          </div>
          <div className="hero-visual">
            {heroImage?<div className="motion-media"><PhotoPlaceholder image={heroImage.image_url} label={heroImage.alt} priority/></div>:<EditorialVideo media={media.videos.hero} priority />}
            <p className="hero-caption">
              Un lugar para encontrarnos.
              <br />
              <em>Una red para acompañarnos.</em>
            </p>
          </div>
        </div>
      </section>

      <section className="home-introduction" aria-labelledby="home-about-title">
        <div className="container editorial-split">
          <div className="introduction-photo">
            <PhotoPlaceholder
              label={introImage?.alt||"Encuentros de nuestra comunidad"}
              variant="sand"
              image={introImage?.image_url||media.introduction}
            />
          </div>
          <div className="editorial-copy">
            <span className="chapter" aria-hidden="true">
              01
            </span>
            <h2 id="home-about-title">
              Detrás de cada idea,
              <br />
              <em>hay una mujer.</em>
            </h2>
            <p className="institutional-text">{content.home_intro}</p>
            <Link className="text-link" href="/nosotras">
              Conocé nuestra historia
            </Link>
          </div>
        </div>
      </section>

      <section className="home-members" aria-labelledby="home-members-title">
        <div className="container">
          <div className="editorial-heading">
            <div>
              <span className="chapter" aria-hidden="true">
                02
              </span>
              <h2 id="home-members-title">
                Talento en
                <br />
                <em>nuestra red.</em>
              </h2>
            </div>
            <div>
              <p>
                Detrás de cada producto o servicio hay una emprendedora. Conocé
                su trabajo y su historia.
              </p>
              <Link className="text-link" href="/socias">
                Conocé a todas nuestras socias
              </Link>
            </div>
          </div>
          <EditorialCarousel label="Socias de nuestra red">
            {homeMembers
              .filter((member) => member.active)
              .map((member, index) => (
                <MemberCard key={member.slug} member={member} index={index} />
              ))}
          </EditorialCarousel>
          <nav className="home-rubros" aria-label="Explorar socias por rubro">
            {categories.map((category) => (
              <Link
                key={category}
                href={`/socias?rubro=${encodeURIComponent(category)}#directorio`}
              >
                {category}
              </Link>
            ))}
          </nav>
          <div className="home-benefits-note"><p>Ser socia también significa acceder a formación, networking, visibilidad y una red de beneficios exclusivos.</p><Link className="text-link" href="/beneficios">Conocé los beneficios</Link></div>
        </div>
      </section>

      <section className="home-learning" aria-labelledby="home-learning-title">
        <div className="container">
          <div className="editorial-heading">
            <div>
              <span className="chapter" aria-hidden="true">
                03
              </span>
              <h2 id="home-learning-title">
                Aprender,
                <br />
                <em>compartir, crecer.</em>
              </h2>
            </div>
            <div>
              <p>
                Ser parte de FME también es encontrarse con otras mujeres,
                compartir experiencias y sumar herramientas.
              </p>
              <Link className="text-link" href="/comunidad">
                Conocé la comunidad
              </Link>
            </div>
          </div>
          {training && (
            <article className="learning-feature">
              <div className="learning-visual">
                {trainingImage?<PhotoPlaceholder image={trainingImage.image_url} label={trainingImage.alt} frame={frameFor(training.imageFrames,trainingImage.image_url)}/>:training.video ? <EditorialVideo media={{src:training.video,poster:training.image||media.training,label:training.title,informative:true}} /> : training.image ? <PhotoPlaceholder image={training.image} label={training.title} frame={frameFor(training.imageFrames,training.image)}/> : <EditorialVideo media={media.videos.activity} />}
                <EditorialCarousel label="Galería de actividades" compact>
                  {sources.filter(s=>s.slot.startsWith("activity-")).map(source=><PhotoPlaceholder key={source.slot} image={source.replacement?.image_url||source.image_url} label={source.replacement?.alt||source.alt} frame={frameFor(training.imageFrames,source.replacement?.image_url||source.image_url)}/>)}
                </EditorialCarousel>
              </div>
              <div>
                <p className="activity-date">
                  Próxima capacitación · {training.date}
                </p>
                <h3>{training.title}</h3>
                <p>{training.description}</p>
                {training.demo && <DemoLabel />}
                <div className="actions">
                  <Button href={`/capacitaciones/${training.slug}`}>
                    Ver capacitación
                  </Button>
                  <Link
                    className="text-link"
                    href={training.registrationUrl || `/capacitaciones/${training.slug}#inscripcion`}
                  >
                    Inscribirme
                  </Link>
                </div>
              </div>
            </article>
          )}
          <div className="section-end">
            <Link className="text-link" href="/capacitaciones">
              Ver agenda completa
            </Link>
          </div>
        </div>
      </section>

      <section
        className="home-partnerships"
        aria-labelledby="home-partnerships-title"
      >
        <div className="container">
          <div className="editorial-heading">
            <div>
              <span className="chapter" aria-hidden="true">
                04
              </span>
              <h2 id="home-partnerships-title">
                Hay muchas formas
                <br />
                <em>de acompañar.</em>
              </h2>
            </div>
            <p>
              Tu tiempo, un aporte o una alianza pueden acercar nuevas oportunidades a las mujeres de nuestra comunidad.
            </p>
          </div>
          {alliance && (
            <div className="partnership-feature">
              <div className="partnership-name">
                <PhotoPlaceholder image={alliancePhoto} label={allianceImage?.alt||`Colaboración con ${alliance.name}`} frame={frameFor(alliance.imageFrames,alliancePhoto)}/>
                <span>{formalAlliance?"Una alianza de FME":"Acompaña nuestro trabajo"}</span>
                <h3>{alliance.name}</h3>
                {alliance.demo&&<DemoLabel/>}
              </div>
              <div>
                <p>{alliance.description}</p>
                <Link className="text-link" href="/alianzas">
                Conocer nuestras alianzas
                </Link>
              </div>
            </div>
          )}
          <div className="collaborate-inline">
            <p>Encontrá tu forma de ser parte.</p>
            <div>
              {participationOptions.map(option => <Link key={option.id} href={option.homeHref}>{option.shortTitle}</Link>)}
            </div>
          </div>
          <Button href="/colabora">Conocé cómo colaborar</Button>
        </div>
      </section>
      <ContributionCTA />
    </>
  );
}
