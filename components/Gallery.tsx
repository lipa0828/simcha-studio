"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { designName, styleLabel } from "@/lib/categories";
import { sampleState } from "@/lib/samples";
import type { Template } from "@/lib/types";
import { CardView } from "./CardView";
import { useLocale } from "./LocaleProvider";

export function Gallery({ templates }: { templates: Template[] }) {
  const { locale, text } = useLocale();
  const [style, setStyle] = useState("all");
  const styles = useMemo(() => ["all", ...new Set(templates.map((template) => template.style))], [templates]);
  const shown = style === "all" ? templates : templates.filter((template) => template.style === style);

  if (templates.length === 0) {
    return <p className="empty">{text("shelfEmpty")}</p>;
  }

  return (
    <div>
      <div className="filter-row" role="tablist" aria-label="Design style">
        {styles.map((item) => (
          <button key={item} type="button" className={item === style ? "chip is-on" : "chip"} onClick={() => setStyle(item)}>
            {item === "all" ? text("allStyles") : styleLabel(item, locale)}
          </button>
        ))}
      </div>
      <div className="gallery">
        {shown.map((template) => (
          <Link key={template.id} href={`/editor/${template.id}`} className="gallery-card">
            <CardView template={template} state={sampleState(template)} />
            <span className="gallery-meta">
              <strong>{designName(template.name, locale)}</strong>
              <em>{styleLabel(template.style, locale)}</em>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
