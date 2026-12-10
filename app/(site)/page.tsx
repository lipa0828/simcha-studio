import type { Metadata } from "next";
import Link from "next/link";
import { CardView } from "@/components/CardView";
import { Reveal } from "@/components/Reveal";
import { Gallery } from "@/components/Gallery";
import { navCategories } from "@/lib/categories";
import { pageMetadata } from "@/lib/seo";
import { sampleState } from "@/lib/samples";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { getAllTemplates } from "@/lib/templates";
import { siteConfig } from "@/site.config";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: siteConfig.name,
    description: siteConfig.description,
    path: "/",
    image: "/og/default.jpg",
    imageAlt: `${siteConfig.name} — print-ready Hebrew cards for every simcha`,
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const locale = await getLocale();
  const templates = getAllTemplates();
  const featured = templates.filter((template) => template.featured).slice(0, 8);
  const hero = templates.find((template) => template.id === "sz-midnight") || featured[0];

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="eyebrow">{t(locale, "tagline")}</p>
          <h1>{t(locale, "heroTitle")}</h1>
          <p className="lede">{t(locale, "heroLede")}</p>
          <div className="hero-actions">
            <Link className="btn solid" href="/start">{t(locale, "makeCard")}</Link>
            <Link className="btn ghost" href="/simchas">{t(locale, "browse")}</Link>
          </div>
        </div>
        {hero ? (
          <Link href={`/editor/${hero.id}`} className="hero-card float-card" aria-label={`Edit ${hero.name}`}>
            <CardView template={hero} state={sampleState(hero)} />
          </Link>
        ) : null}
      </section>

      <Reveal>
      <section className="bento" aria-label="Highlights">
        <Link className="bento-card bento-make" href="/start">
          <p className="eyebrow">{t(locale, "bentoAi")}</p>
          <h2>{t(locale, "bentoAiTitle")}</h2>
          <p>{t(locale, "bentoAiBody")}</p>
        </Link>
        <Link className="bento-card" href="/simchas">
          <p className="eyebrow">{t(locale, "bentoCats")}</p>
          <h2>{t(locale, "bentoCatsTitle")}</h2>
          <p>{t(locale, "bentoCatsBody")}</p>
        </Link>
        <Link className="bento-card" href="/videos">
          <p className="eyebrow">{t(locale, "bentoVid")}</p>
          <h2>{t(locale, "bentoVidTitle")}</h2>
          <p>{t(locale, "bentoVidBody")}</p>
        </Link>
        <div className="bento-card bento-wide">
          <p className="eyebrow">{t(locale, "how")}</p>
          <div className="steps">
            <article className="step"><span>01</span><h3>{t(locale, "step1")}</h3><p>{t(locale, "step1b")}</p></article>
            <article className="step"><span>02</span><h3>{t(locale, "step2")}</h3><p>{t(locale, "step2b")}</p></article>
            <article className="step"><span>03</span><h3>{t(locale, "step3")}</h3><p>{t(locale, "step3b")}</p></article>
          </div>
        </div>
      </section>
      </Reveal>

      <Reveal>
      <section className="section">
        <div className="section-head">
          <div>
            <h2>{t(locale, "shelfTitle")}</h2>
            <p>{t(locale, "shelfLede")}</p>
          </div>
        </div>
        <div className="shelf">
          {navCategories.map((category) => (
            <Link key={category.slug} href={`/c/${category.slug}`}>
              <span>
                <small>{category.hebrew}</small>
                <strong>{locale === "yi" ? category.labelYi : category.label}</strong>
              </span>
              <p>{locale === "yi" ? category.blurbYi : category.blurb}</p>
            </Link>
          ))}
        </div>
      </section>
      </Reveal>

      <Reveal>
      <section className="section">
        <div className="section-head">
          <div>
            <h2>{t(locale, "designsTitle")}</h2>
            <p>{t(locale, "designsLede")}</p>
          </div>
          <Link href="/free">{t(locale, "seeFree")}</Link>
        </div>
        <Gallery templates={featured} />
      </section>
      </Reveal>

    </div>
  );
}
