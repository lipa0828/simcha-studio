"use client";

import { resolveBlocks } from "@/lib/resolve";
import type { CardState, Template } from "@/lib/types";

type Props = {
  template: Template;
  state: CardState;
  interactive?: boolean;
  selectedId?: string;
  onSelect?: (id: string) => void;
};

export function CardView({ template, state, interactive, selectedId, onSelect }: Props) {
  const blocks = resolveBlocks(template, state);
  const art = template.art;
  return (
    <article
      className={`card kind-${art.kind} preset-${art.kind === "panel" ? art.preset : "none"} overlay-${art.overlay} ${state.frame ? `frame-${state.frame}` : ""} ${interactive ? "is-editing" : ""}`}
      data-card="true"
      lang="he"
      style={{ aspectRatio: `${template.aspect.w} / ${template.aspect.h}` }}
    >
      {state.background ? <img className="card-photo" src={state.background} alt="" draggable={false} /> : null}
      {art.kind === "photo" && !state.background ? <img className="card-photo" src={art.src} alt="" draggable={false} /> : null}
      {art.kind === "panel" && art.preset === "torn-slate" ? <div className="torn-sheet" /> : null}
      {art.kind === "panel" && art.preset === "parchment" ? <div className="paper-grain" /> : null}
      <div className="card-scrim" />
      <div className="card-frame" />
      {blocks.map((block) => (
        <div
          key={block.id}
          className={`${selectedId === block.id ? "card-line is-selected" : "card-line"}${block.foil ? " is-foil" : ""}`}
          data-line-id={block.id}
          style={{
            top: `${block.y}%`,
            left: `${block.x}%`,
            width: `${block.width}%`,
            color: block.color,
            fontFamily: `"${block.font}", "Frank Ruhl Libre", "Noto Serif Hebrew", serif`,
            fontSize: `${block.size}cqw`,
            fontWeight: block.weight,
            letterSpacing: block.tracking,
            lineHeight: block.lineHeight,
            transform: `translate(-50%, -50%) rotate(${block.rotate || 0}deg)`,
          }}
          onClick={
            interactive
              ? (event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onSelect?.(block.id);
                }
              : undefined
          }
        >
          {block.text.split("\n").map((line, index) => (
            <span key={`${block.id}-${index}`} className="card-line-row" dir="auto">
              {line}
            </span>
          ))}
        </div>
      ))}
      {(state.images || []).map((image) => (
        <img
          key={image.id}
          className="card-placed"
          src={image.src}
          alt=""
          draggable={false}
          style={{
            left: `${image.x}%`,
            top: `${image.y}%`,
            width: `${image.w}%`,
            height: `${image.h}%`,
            transform: `translate(-50%, -50%) rotate(${image.rotate || 0}deg)`,
          }}
        />
      ))}
    </article>
  );
}
