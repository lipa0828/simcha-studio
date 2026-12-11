"use client";

import { useState } from "react";
import { fieldMeta } from "@/lib/fields";
import { fromGregorian } from "@/lib/hebrew-date";
import { useLocale } from "@/components/LocaleProvider";
import type { Nusach, Overrides, Template } from "@/lib/types";

export function DetailsPane({
  template,
  values,
  nusach,
  overrides,
  showAll,
  onShowAll,
  onValue,
  onLine,
  onHide,
}: {
  template: Template;
  values: Record<string, string>;
  nusach: Nusach;
  overrides: Overrides;
  showAll: boolean;
  onShowAll: (value: boolean) => void;
  onValue: (key: string, value: string) => void;
  onLine: (id: string, text: string) => void;
  onHide: (id: string) => void;
}) {
  const { text } = useLocale();
  const [iso, setIso] = useState("");
  const [note, setNote] = useState("");
  const core = new Set(["family", "father", "mother", "child", "chosson", "kallah", "time", "place", "address", "parsha", "hebrewDate"]);
  const fields = template.fields.filter((key) => showAll || core.has(key));

  return (
    <div className="details-pane">
      <label className="date-card">
        <span>{text("when")}</span>
        <input
          type="date"
          value={iso}
          onChange={(event) => {
            const next = event.target.value;
            setIso(next);
            const found = fromGregorian(next, template.category);
            if (!found) return;
            if (template.fields.includes("parsha")) onValue("parsha", found.whenLine);
            if (template.fields.includes("hebrewDate")) onValue("hebrewDate", template.fields.includes("parsha") ? found.hebrewDate : found.whenLine);
            if (template.fields.includes("englishDate")) onValue("englishDate", found.englishDate);
            setNote(`${found.whenLine} · ${found.englishDate}`);
          }}
        />
        {note ? <em>{note}</em> : null}
      </label>
      <label className="show-all">
        <span>{text("showAll")}</span>
        <input type="checkbox" checked={showAll} onChange={(event) => onShowAll(event.target.checked)} />
      </label>
      {fields.map((key) => {
        const meta = fieldMeta(key);
        return (
          <label key={key} className="line-pill">
            <input
              dir={meta.dir}
              value={values[key] || ""}
              placeholder={meta.placeholder || meta.label}
              onChange={(event) => onValue(key, event.target.value)}
            />
          </label>
        );
      })}
      <div className="line-list">
        {(showAll ? template.blocks : template.blocks.slice(0, 4)).map((block) => {
          const hidden = Boolean(overrides[block.id]?.hidden);
          const value = overrides[block.id]?.text ?? block.nusach[nusach] ?? "";
          return (
            <label key={block.id} className={hidden ? "line-pill is-off" : "line-pill"}>
              <input dir="rtl" value={value} onChange={(event) => onLine(block.id, event.target.value)} />
              <button type="button" className="eye" aria-pressed={!hidden} aria-label={hidden ? text("showLine") : text("hideLine")} onClick={() => onHide(block.id)}>
                {hidden ? "○" : "◉"}
              </button>
            </label>
          );
        })}
      </div>
    </div>
  );
}
