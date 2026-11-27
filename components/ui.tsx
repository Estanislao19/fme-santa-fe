import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { isDemoMedia } from "@/data/media";
import {imageFrameStyle,frameFor,type ImageFrame,type ImageFrames} from "@/lib/image-framing";
export function Button({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link
      className={`button ${secondary ? "button-secondary" : ""}`}
      href={href}
    >
      {children}
    </Link>
  );
}
export function SectionHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {description && <p className="lede">{description}</p>}
      </div>
      {children}
    </div>
  );
}
export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-hero">
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        <p className="lede">{description}</p>
        {children}
      </div>
    </section>
  );
}
export function PhotoPlaceholder({
  label,
  variant = "teal",
  image,
  priority = false,
  frame,
}: {
  label: string;
  variant?: string;
  image?: string;
  priority?: boolean;
  frame?: ImageFrame;
}) {
  return (
    <div className={`photo-placeholder ${variant}`}>
      {image ? (
        <Image
          src={image}
          alt={isDemoMedia(image) ? "DEMO: fotografía ilustrativa de trabajo y comunidad. No representa personas ni actividades de FME." : label}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          priority={priority}
          style={imageFrameStyle(frame)}
        />
      ) : (
        <>
          <div className="photo-frame" aria-hidden="true" />
          <span className="photo-caption">
            {label}
            <small>Fotografía por incorporar</small>
          </span>
        </>
      )}
      {isDemoMedia(image) && <span className="media-demo-label photo-demo">DEMO · imagen ilustrativa</span>}
    </div>
  );
}
export function DemoLabel() {
  return <span className="demo-label">Contenido de demostración</span>;
}
export function PhotoGallery({
  images,
  label,
  frames,
}: {
  images: string[];
  label: string;
  frames?: ImageFrames;
}) {
  return (
    <div className="photo-gallery" role="region" aria-label={label} tabIndex={images.length > 1 ? 0 : undefined}>
      {images.length ? (
        images.map((image, i) => (
          <PhotoPlaceholder
            key={image}
            image={image}
            label={`${label} · ${i + 1}`}
            frame={frames?frameFor(frames,image):undefined}
          />
        ))
      ) : (
        <PhotoPlaceholder label={label} variant="sand" />
      )}
    </div>
  );
}
