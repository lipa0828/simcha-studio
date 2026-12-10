import type { Metadata } from "next";
import Link from "next/link";
import { CardView } from "@/components/CardView";
import { Gallery } from "@/components/Gallery";
import { navCategories } from "@/lib/categories";
import { pageMetadata } from "@/lib/seo";
import { sampleState } from "@/lib/samples";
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

export default function HomePage() {
  const templates = getAllTemplates();
  const featured = templates.filter((template) => template.featured).slice(0, 8);
  const hero = templates.find((template) => template.id === "sz-midnight") || featured[0];

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="eyebrow">{siteConfig.tagline}</p>
          <h1>A tzetel for the simcha, finished before Shabbos.</h1>
          <p className="lede">
            Pick a design, type the names, the parsha, and the address. The card updates while you write. Download a sharp PNG and a letter-size PDF, with Hebrew set right to left.
          </p>
          <div className="hero-actions">
            <Link className="btn solid" href="/start">Make my card</Link>
            <Link className="btn ghost" href="/simchas">Browse simchas</Link>
          </div>
        </div>
        {hero ? (
          <Link href={`/editor/${hero.id}`} className="hero-card" aria-label={`Edit ${hero.name}`}>
            <CardView template={hero} state={sampleState(hero)} />
          </Link>
        ) : null}
      </section>

      <section className="bento" aria-label="Highlights">
        <Link className="bento-card bento-make" href="/start">
          <p className="eyebrow">Make my card with AI</p>
          <h2>Tell us the simcha. We set the card.</h2>
          <p>Names, parsha, address, and the wording, in one step.</p>
        </Link>
        <Link className="bento-card" href="/simchas">
          <p className="eyebrow">Categories</p>
          <h2>Every simcha</h2>
          <p>From a shalom zachor to sheva brachos.</p>
        </Link>
        <Link className="bento-card" href="/videos">
          <p className="eyebrow">Videos</p>
          <h2>Status films</h2>
          <p>A short vertical video with music matched to the occasion.</p>
        </Link>
        <div className="bento-card bento-wide">
          <p className="eyebrow">How it works</p>
          <div className="steps">
            <article className="step"><span>01</span><h3>Pick a design</h3><p>Each card already has Hebrew wording for that simcha.</p></article>
            <article className="step"><span>02</span><h3>Type your details</h3><p>Names, parsha, time, hall, and a street address in English.</p></article>
            <article className="step"><span>03</span><h3>Download</h3><p>A high-resolution PNG for WhatsApp, and a letter-size PDF to print.</p></article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Every simcha has a shelf</h2>
            <p>The same occasions a family actually sends.</p>
          </div>
        </div>
        <div className="shelf">
          {navCategories.map((category) => (
            <Link key={category.slug} href={`/c/${category.slug}`}>
              <span>
                <small>{category.hebrew}</small>
                <strong>{category.label}</strong>
              </span>
              <p>{category.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Designs families keep</h2>
            <p>Moody photographs, double rules, parchment, and florals. All original.</p>
          </div>
          <Link href="/free">See free cards</Link>
        </div>
        <Gallery templates={featured} />
      </section>

    </div>
  );
}
