"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { styleLabels } from "@/lib/categories";
import { sampleState } from "@/lib/samples";
import type { Template } from "@/lib/types";
import { CardView } from "./CardView";

export function Gallery({ templates }: { templates: Template[] }) {
  const [style, setStyle] = useState("all");
  const styles = useMemo(() => ["all", ...new Set(templates.map((template) => template.style))], [templates]);
  const shown = style === "all" ? templates : templates.filter((template) => template.style === style);

  if (templates.length === 0) {
    return <p className="empty">Designs for this shelf are on the way.</p>;
  }

  return (
    <div>
      <div className="filter-row" role="tablist" aria-label="Design style">
        {styles.map((item) => (
          <button key={item} type="button" className={item === style ? "chip is-on" : "chip"} onClick={() => setStyle(item)}>
            {item === "all" ? "All" : styleLabels[item] || item}
          </button>
        ))}
      </div>
      <div className="gallery">
        {shown.map((template) => (
          <Link key={template.id} href={`/editor/${template.id}`} className="gallery-card">
            <CardView template={template} state={sampleState(template)} />
            <span className="gallery-meta">
              <strong>{template.name}</strong>
              <em>{styleLabels[template.style] || template.style}</em>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
