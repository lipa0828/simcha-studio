"use client";

import { sampleState } from "@/lib/samples";
import type { Template } from "@/lib/types";
import { CardView } from "./CardView";

export function HeroMarquee({ templates }: { templates: Template[] }) {
  const cols = [0, 1, 2, 3].map((column) => templates.filter((_, index) => index % 4 === column));
  return (
    <div className="marquee-cols" aria-hidden="true">
      {cols.map((column, index) => (
        <div key={index} className="marquee-col" style={{ animationDuration: `${42 + index * 8}s` }}>
          <div className="marquee-depth" style={{ ["--depth" as string]: String(0.35 + index * 0.35) }}>
            {[...column, ...column].map((template, copy) => (
              <div key={`${template.id}-${copy}`} className="marquee-card">
                <CardView template={template} state={sampleState(template)} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
