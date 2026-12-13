"use client";

import { useRef, useState } from "react";
import { detailLines, draftBlock, parshaLineIndex } from "@/lib/detail-lines";
import { fromGregorian } from "@/lib/hebrew-date";
import { useLocale } from "@/components/LocaleProvider";
import type { Nusach, Overrides, Template } from "@/lib/types";

const KEYS = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת", "ך", "ם", "ן", "ף", "ץ", "׳", "״"];

function localIso(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function englishDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export function DetailsPane({
  template,
  values,
  nusach,
  overrides,
  showAll,
  onShowAll,
  onWhen,
  onCommit,
  onToggle,
}: {
  template: Template;
  values: Record<string, string>;
  nusach: Nusach;
  overrides: Overrides;
  showAll: boolean;
  onShowAll: (value: boolean) => void;
  onWhen: (blockId: string, index: number, line: string) => void;
  onCommit: (blockId: string, text: string, skip: number[]) => void;
  onToggle: (blockId: string, index: number) => void;
}) {
  const { text } = useLocale();
  const [iso, setIso] = useState(localIso());
  const [keyboard, setKeyboard] = useState<string | null>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});
  const found = fromGregorian(iso, template.category);
  const rows = detailLines(template, values, nusach, overrides).filter((row) => showAll || row.essential);

  function commit(blockId: string, index: number, next: string) {
    const lines = draftBlock(template, values, nusach, overrides, blockId);
    lines[index] = next;
    onCommit(blockId, lines.join("\n"), overrides[blockId]?.skip || []);
  }

  function typeInto(id: string, blockId: string, index: number, value: string, key: string) {
    const input = inputs.current[id];
    const current = input?.value ?? value;
    const start = input?.selectionStart ?? current.length;
    const end = input?.selectionEnd ?? start;
    const next = key === "⌫" ? current.slice(0, Math.max(0, start - 1)) + current.slice(end) : current.slice(0, start) + key + current.slice(end);
    commit(blockId, index, next);
    const caret = key === "⌫" ? Math.max(0, start - 1) : start + key.length;
    requestAnimationFrame(() => {
      const node = inputs.current[id];
      node?.focus();
      node?.setSelectionRange(caret, caret);
    });
  }

  return (
    <div className="details-pane">
      <div className="date-head">
        <button type="button" onClick={() => dateRef.current?.showPicker?.() || dateRef.current?.click()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M3.5 10h17M8 3.5v4M16 3.5v4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span>
            <strong>{englishDate(iso)}</strong>
            <em>{found?.hebrewDate || ""}</em>
          </span>
        </button>
        <input
          ref={dateRef}
          type="date"
          value={iso}
          aria-label={text("when")}
          onChange={(event) => {
            const next = event.target.value;
            if (!next) return;
            setIso(next);
            const dated = fromGregorian(next, template.category);
            if (!dated) return;
            const index = parshaLineIndex(template, nusach);
            onWhen("detail", index, dated.whenLine);
          }}
        />
      </div>

      <div className="field-switch">
        <span>{text("showAll")}</span>
        <button type="button" className={showAll ? "switch is-on" : "switch"} aria-pressed={showAll} onClick={() => onShowAll(!showAll)}>
          <i />
        </button>
      </div>

      {rows.map((row) => (
        <div key={row.id} className={row.hidden ? "detail-row is-off" : "detail-row"}>
          <button
            type="button"
            className={keyboard === row.id ? "detail-icon is-on" : "detail-icon"}
            aria-label="Hebrew keyboard"
            onClick={() => setKeyboard((current) => (current === row.id ? null : row.id))}
          >
            ⌨
          </button>
          <input
            ref={(node) => {
              inputs.current[row.id] = node;
            }}
            className={row.hidden ? "is-off" : row.edited ? "is-set" : "is-sample"}
            dir={/[\u0590-\u05FF]/.test(row.text) ? "rtl" : "ltr"}
            value={row.text}
            aria-label={row.text}
            onChange={(event) => commit(row.blockId, row.index, event.target.value)}
          />
          <button
            type="button"
            className="detail-icon"
            aria-pressed={!row.hidden}
            aria-label={row.hidden ? text("showLine") : text("hideLine")}
            onClick={() => onToggle(row.blockId, row.index)}
          >
            {row.hidden ? "◌" : "◉"}
          </button>
          {keyboard === row.id ? (
            <div className="heb-keys" role="dialog" aria-label="Hebrew keyboard">
              {KEYS.map((key) => (
                <button key={key} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => typeInto(row.id, row.blockId, row.index, row.text, key)}>
                  {key}
                </button>
              ))}
              <button type="button" className="key-wide" onMouseDown={(event) => event.preventDefault()} onClick={() => typeInto(row.id, row.blockId, row.index, row.text, " ")}>
                רווח
              </button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => typeInto(row.id, row.blockId, row.index, row.text, "⌫")}>
                ⌫
              </button>
              <button type="button" onClick={() => setKeyboard(null)}>
                ×
              </button>
            </div>
          ) : null}
        </div>
      ))}
      <hr className="detail-rule" />
    </div>
  );
}
