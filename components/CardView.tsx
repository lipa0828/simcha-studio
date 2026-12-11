"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { resolveBlocks } from "@/lib/resolve";
import type { CardImage, CardState, Template } from "@/lib/types";

type Props = {
  template: Template;
  state: CardState;
  interactive?: boolean;
  selectedId?: string;
  onSpot?: (x: number, y: number) => void;
  spot?: { x: number; y: number } | null;
  onSelect?: (id: string) => void;
  onImageChange?: (id: string, next: Partial<CardImage>) => void;
  onImageGesture?: () => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function CardView({ template, state, interactive, selectedId, onSelect, onImageChange, onImageGesture, onSpot, spot }: Props) {
  const blocks = resolveBlocks(template, state);
  const art = template.art;
  const bleed = state.background || (art.kind === "photo" ? art.bgImage || art.src : "");
  const ink = art.kind === "photo" ? art.ink || "dark" : "dark";
  const zone = art.kind === "photo" ? art.zone : undefined;
  const plate = art.kind === "photo" ? art.plate || (ink === "light" ? "dark" : "cream") : "cream";
  const flow = art.kind === "photo" && art.overlay === "flatlay";
  function drag(event: ReactPointerEvent, image: CardImage, mode: "move" | "resize") {
    if (!interactive || !onImageChange) return;
    event.preventDefault();
    event.stopPropagation();
    onImageGesture?.();
    const card = (event.currentTarget as HTMLElement).closest("[data-card]") as HTMLElement | null;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const startX = event.clientX;
    const startY = event.clientY;
    const origin = { ...image };
    function move(ev: PointerEvent) {
      const dx = ((ev.clientX - startX) / rect.width) * 100;
      const dy = ((ev.clientY - startY) / rect.height) * 100;
      if (mode === "move") onImageChange?.(image.id, { x: clamp(origin.x + dx, 8, 92), y: clamp(origin.y + dy, 8, 92) });
      else onImageChange?.(image.id, { w: clamp(origin.w + dx, 10, 60), h: clamp(origin.h + dy, 10, 60) });
    }
    function up() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }
  return (
    <article
      className={`card kind-${art.kind} preset-${art.kind === "panel" ? art.preset : "none"} overlay-${art.overlay} ink-${ink} plate-${plate} ${bleed ? "has-bleed" : ""} ${state.photoTint ? "has-photo-tint" : ""} ${state.frame ? `frame-${state.frame}` : ""} align-${state.align || "center"} ${interactive ? "is-editing" : ""}`}
      data-card="true"
      lang="he"
      onClick={interactive && onSpot ? (event) => {
        if ((event.target as HTMLElement).closest(".card-line, .card-placed")) return;
        const rect = event.currentTarget.getBoundingClientRect();
        onSpot(((event.clientX - rect.left) / rect.width) * 100, ((event.clientY - rect.top) / rect.height) * 100);
      } : undefined}
      style={{
        aspectRatio: `${template.aspect.w} / ${template.aspect.h}`,
        ["--accent" as string]: state.accent || undefined,
        ["--zone-x" as string]: zone ? `${zone.x}%` : undefined,
        ["--zone-y" as string]: zone ? `${zone.y}%` : undefined,
        ["--zone-w" as string]: zone ? `${zone.w}%` : undefined,
        ["--zone-h" as string]: zone ? `${zone.h}%` : undefined,
        ["--photo-tint" as string]: state.photoTint?.color,
      }}
    >
      {bleed || state.photoTint ? (
        <div className="card-bleed">
          {bleed ? <img className="card-photo" src={bleed} alt="" draggable={false} /> : null}
          {state.photoTint ? (
            <>
              <div className="card-photo-tint is-multiply" style={{ background: state.photoTint.color, opacity: state.photoTint.strength ?? 0.78 }} />
              <div className="card-photo-tint is-color" style={{ background: state.photoTint.color, opacity: (state.photoTint.strength ?? 0.78) * 0.72 }} />
            </>
          ) : null}
        </div>
      ) : null}
      {spot ? <i className="card-pin" style={{ left: `${spot.x}%`, top: `${spot.y}%` }} /> : null}
      {art.kind === "panel" && art.preset === "torn-slate" ? <div className="torn-sheet" /> : null}
      {art.kind === "panel" && art.preset === "parchment" ? <div className="paper-grain" /> : null}
      {state.tint ? <div className="card-tint" style={{ background: state.tint }} /> : null}
      <div className="card-scrim" />
      <div className="card-frame" />
      {state.ornament && state.ornament !== "none" ? (
        <div className={`card-ornament is-${state.ornament}`} aria-hidden="true">{state.ornament === "dots" ? "· · ·" : state.ornament === "leaves" ? "" : ""}</div>
      ) : null}
      {flow ? <div className="card-flow"><CardLines blocks={blocks} flow interactive={interactive} selectedId={selectedId} onSelect={onSelect} /></div> : <CardLines blocks={blocks} flow={false} interactive={interactive} selectedId={selectedId} onSelect={onSelect} />}
      {(state.images || []).map((image) => (
        <div
          key={image.id}
          className="card-placed"
          style={{
            left: `${image.x}%`,
            top: `${image.y}%`,
            width: `${image.w}%`,
            height: `${image.h}%`,
            transform: `translate(-50%, -50%) rotate(${image.rotate || 0}deg)`,
          }}
          onPointerDown={interactive ? (event) => drag(event, image, "move") : undefined}
        >
          <img src={image.src} alt="" draggable={false} />
          {interactive ? <button type="button" className="card-resize" aria-label="Resize" onPointerDown={(event) => drag(event, image, "resize")} /> : null}
        </div>
      ))}
    </article>
  );
}

function CardLines({
  blocks,
  flow,
  interactive,
  selectedId,
  onSelect,
}: {
  blocks: ReturnType<typeof resolveBlocks>;
  flow: boolean;
  interactive?: boolean;
  selectedId?: string;
  onSelect?: (id: string) => void;
}) {
  return blocks.map((block) => {
    const titleScale = block.id === "title" && block.text.replace(/\s/g, "").length > 12 ? Math.min(block.size, 4.4) : block.size;
    return (
        <div
          key={block.id}
          className={`${selectedId === block.id ? "card-line is-selected" : "card-line"}${block.foil ? " is-foil" : ""}`}
          data-line-id={block.id}
          style={{
            top: flow ? undefined : `${block.y}%`,
            left: flow ? undefined : `${block.x}%`,
            width: flow ? "100%" : `${block.width}%`,
            color: block.color,
            fontFamily: `"${block.font}", "Frank Ruhl Libre", "Noto Serif Hebrew", serif`,
            fontSize: `${titleScale}cqw`,
            fontWeight: block.weight,
            letterSpacing: block.tracking,
            lineHeight: flow ? 1.25 : block.lineHeight,
            transform: flow ? undefined : `translate(-50%, -50%) rotate(${block.rotate || 0}deg)`,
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
    );
  });
}
