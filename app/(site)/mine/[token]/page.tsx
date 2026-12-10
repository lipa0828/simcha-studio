import Link from "next/link";
import { notFound } from "next/navigation";
import { encodeCardLink } from "@/lib/card-link";
import { designName } from "@/lib/categories";
import { getLocale } from "@/lib/locale";
import { getBundle } from "@/lib/saved-cards";
import { getTemplate } from "@/lib/templates";

export default async function MinePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const locale = await getLocale();
  const bundle = getBundle(token);
  if (!bundle) notFound();
  return (
    <div className="wrap">
      <h1>My cards</h1>
      <p className="lede">This link is your key. Keep it. There is no password.</p>
      <div className="shelf">
        {bundle.cards.map((card) => {
          const template = getTemplate(card.templateId);
          if (!template) return null;
          const href = `/editor/${template.id}?d=${encodeCardLink({ values: card.state.values, nusach: card.state.nusach, overrides: card.state.overrides })}`;
          return (
            <Link key={`${card.templateId}-${card.name}`} href={href}>
              <strong>{designName(template.name, locale)}</strong>
              <p>{card.name}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
