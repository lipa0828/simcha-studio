import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { HeroMarquee } from "@/components/HeroMarquee";
import { Reveal } from "@/components/Reveal";
import { getCategory, navCategories } from "@/lib/categories";
import { pageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { activeSeason } from "@/lib/season";
import { getAllTemplates, shelfTemplates } from "@/lib/templates";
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
  const templates = shelfTemplates(getAllTemplates());
  const pictures = templates.filter((template) => template.id.includes("-pic-"));
  const wall: typeof pictures = pictures.filter((template) => template.id.includes("-pic-tefillin"));
  const byCategory = new Map<string, typeof pictures>();
  for (const template of pictures) {
    const list = byCategory.get(template.category) || [];
    list.push(template);
    byCategory.set(template.category, list);
  }
  const categories = [...byCategory.keys()];
  for (let pass = 0; wall.length < 16 && pass < 3; pass += 1) {
    for (const category of categories) {
      const card = byCategory.get(category)?.[pass];
      if (card && !wall.some((item) => item.id === card.id)) wall.push(card);
      if (wall.length >= 16) break;
    }
  }
  const featured = (pictures.length ? pictures : templates.filter((template) => template.art.kind === "photo")).slice(0, 8);
  const season = activeSeason();
  const pills = [...(season === "chanukah" ? ["chanukah"] : []), "shalom-zachor", "vach-nacht", "bris", "kiddush", "upsherin", "bar-mitzvah", "tenoyim", "bavarfen", "shabbos-schedule", "wedding", "sheva-brachos"]
    .map((slug) => getCategory(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div>
      <section className="hero-stage">
        <HeroMarquee templates={wall.length ? wall : templates.slice(0, 12)} />
        <div className="hero-veil" />
        <div className="hero-copy wrap">
          <p className="eyebrow">{t(locale, "tagline")}</p>
          <h1>{t(locale, "heroTitle")}</h1>
          <div className="hero-actions">
            <Link className="btn solid" href="/start">{t(locale, "pathAi")}</Link>
            <Link className="btn ghost" href="/simchas">{t(locale, "pathBrowse")}</Link>
          </div>
          <div className="cat-pills">
            {pills.map((category) => (
              <Link key={category.slug} href={`/c/${category.slug}`}>{locale === "yi" ? category.labelYi : category.label}</Link>
            ))}
          </div>
        </div>
      </section>
      <div className="word-rail" aria-hidden="true"><span>{t(locale, "railWords")} · {t(locale, "railWords")}</span></div>
      <div className="wrap">

      <section className="section">
        <p className="eyebrow">{t(locale, "howTitle")}</p>
        <div className="steps-plain">
          <article><span>01</span><h2>{t(locale, "step1")}</h2><p>{t(locale, "pathAiBody")}</p></article>
          <article><span>02</span><h2>{t(locale, "step2")}</h2><p>{t(locale, "step2b")}</p></article>
          <article><span>03</span><h2>{t(locale, "step3")}</h2><p>{t(locale, "step3b")}</p></article>
        </div>
      </section>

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
    </div>
  );
}
