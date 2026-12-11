import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardView } from "@/components/CardView";
import { LiveActions } from "@/components/LiveActions";
import { designName } from "@/lib/categories";
import { withPaper } from "@/lib/design-build";
import { getLocale } from "@/lib/locale";
import { getLivePage, ownerMatches, rsvpAllowed } from "@/lib/live-pages";
import { ogImage, pageMetadata } from "@/lib/seo";
import { getTemplate } from "@/lib/templates";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const page = getLivePage(id);
  const template = page ? getTemplate(page.templateId) : null;
  return pageMetadata({
    title: template ? template.name : "Simcha",
    description: page ? [page.when, page.time, page.address].filter(Boolean).join(" · ") || "A simcha card" : "A simcha card",
    path: `/s/${id}`,
    image: template ? ogImage("editor", template.id) : "/og/default.jpg",
  });
}

export default async function LiveSimchaPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ key?: string }> }) {
  const { id } = await params;
  const { key } = await searchParams;
  const page = getLivePage(id);
  if (!page) notFound();
  const template = getTemplate(page.templateId);
  if (!template) notFound();
  const locale = await getLocale();
  const owner = ownerMatches(page, key);
  const title = designName(template.name, locale);
  const maps = encodeURIComponent(page.address);
  const wishes = page.wishes.filter((wish) => owner || !wish.hidden);
  return (
    <div className="wrap live-page">
      <div className="live-card">
        <CardView template={withPaper(template, page.state.preset)} state={page.state} />
      </div>
      <div>
        <p className="eyebrow">{title}</p>
        <h1>{page.when || title}</h1>
        {page.time ? <p className="lede">{page.time}</p> : null}
        {page.address ? (
          <p>
            <a href={`https://www.google.com/maps/search/?api=1&query=${maps}`}>Google Maps</a>
            {" · "}
            <a href={`https://waze.com/ul?q=${maps}`}>Waze</a>
          </p>
        ) : null}
        <p>
          <a href={`/api/live/${page.id}/ics`}>Add to calendar</a>
          {" · "}
          <a href={`/api/live/${page.id}/qr`}>QR code</a>
        </p>
        <img className="live-qr" src={`/api/live/${page.id}/qr`} alt="QR code for this simcha" />
        <h2>Mazel tov</h2>
        {wishes.length === 0 ? <p className="quiet">No wishes yet.</p> : null}
        {wishes.map((wish) => (
          <article key={wish.id}>
            <strong>{wish.name}</strong>
            <p>{wish.text}</p>
            {owner ? (
              <form action={`/api/live/${page.id}`} method="post">
                <LiveActions id={page.id} wishId={wish.id} ownerKey={key || ""} hidden={wish.hidden} />
              </form>
            ) : null}
          </article>
        ))}
        <LiveActions id={page.id} owner={owner} ownerKey={key || ""} rsvp={rsvpAllowed(template.category)} coming={page.rsvps.reduce((sum, item) => sum + item.count, 0)} />
        <p><Link href={`/editor/${template.id}`}>Open the card</Link></p>
      </div>
    </div>
  );
}
