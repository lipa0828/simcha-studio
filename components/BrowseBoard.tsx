"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { designName } from "@/lib/categories";
import { sampleState } from "@/lib/samples";
import type { Template } from "@/lib/types";
import { CardView } from "./CardView";
import { useLocale } from "./LocaleProvider";

type Cat = { slug: string; label: string; labelYi: string };

export function BrowseBoard({
  templates,
  categories,
  active,
}: {
  templates: Template[];
  categories: Cat[];
  active?: string;
}) {
  const { locale, text } = useLocale();
  const [lang, setLang] = useState<"loshon" | "en" | "yi">("loshon");
  const [pending, setPending] = useState(false);
  const shown = useMemo(() => templates, [templates]);

  function choose(next: "loshon" | "en" | "yi") {
    setPending(true);
    setLang(next);
    window.setTimeout(() => setPending(false), 280);
  }

  return (
    <div className="browse-layout">
      <aside className="browse-side">
        <p className="form-note">{text("simchas")}</p>
        <div className="side-pills">
          {categories.map((category) => (
            <Link key={category.slug} href={`/c/${category.slug}`} className={active === category.slug ? "is-on" : ""}>
              {locale === "yi" ? category.labelYi : category.label}
            </Link>
          ))}
        </div>
        <p className="form-note">{text("cardLanguage")}</p>
        <div className="side-pills">
          {([
            ["loshon", "langLoshon"],
            ["en", "langEnglish"],
            ["yi", "langYiddish"],
          ] as const).map(([id, key]) => (
            <button key={id} type="button" className={lang === id ? "is-on" : ""} onClick={() => choose(id)}>{text(key)}</button>
          ))}
        </div>
      </aside>
      <div>
        <p className="form-note">{text("filterNote")}</p>
        {pending ? (
          <div className="flat-grid">
            {Array.from({ length: 8 }).map((_, index) => <div key={index} className="flat-skel" />)}
          </div>
        ) : (
          <div className="flat-grid is-in">
            {shown.map((template) => {
              const fresh = template.id.includes("flat") || /Linen|Kraft|Foil|Deckle|Marble|Olive|Burgundy|Watercolor/.test(template.name);
              return (
                <Link key={template.id} href={`/editor/${template.id}?lang=${lang}`} className="flat-card">
                  {fresh ? <em className="new-tag">New</em> : null}
                  <CardView template={template} state={sampleState(template, lang === "yi" ? "yi" : "chassidish")} />
                  <strong>{designName(template.name, locale)}</strong>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
