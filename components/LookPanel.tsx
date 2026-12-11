"use client";

import { LOOK_FONTS, LOOK_PAPERS, LOOK_STICKERS, LOOK_THEMES } from "@/lib/look";
import { useLocale } from "./LocaleProvider";

type Part = "colors" | "style" | "fonts" | "extras";

type Props = {
  textColor: string | null;
  accent: string | null;
  tint: string | null;
  paper: string | null;
  font: string | null;
  fontWeight: number | null;
  scale: number;
  part?: Part;
  frame: "none" | "gold" | "double" | undefined;
  ornament: "none" | "rule" | "dots" | "leaves" | undefined;
  align: "center" | "start" | "end" | undefined;
  images: { id: string }[];
  onTheme: (id: string) => void;
  onText: (color: string) => void;
  onAccent: (color: string) => void;
  onTint: (color: string) => void;
  onPaper: (id: string | null) => void;
  onFont: (family: string, weight: number) => void;
  onMatch: () => void;
  onScale: (scale: number) => void;
  onFrame: (frame: "none" | "gold" | "double") => void;
  onOrnament: (ornament: "none" | "rule" | "dots" | "leaves") => void;
  onAlign: (align: "center" | "start" | "end") => void;
  onSticker: (id: string) => void;
  onUpload: () => void;
  onRemove: (id: string) => void;
};

export function LookPanel(props: Props) {
  const { text } = useLocale();
  const part = props.part || "colors";
  const active = LOOK_THEMES.find((theme) => theme.text === props.textColor && theme.accent === props.accent && theme.paper === props.paper);
  return (
    <section className="look-panel" aria-label={text("lookColors")}>
      {part === "colors" ? (
        <>
          <div>
            <p className="form-note">{text("lookColors")}</p>
            <div className="look-row">
              {LOOK_THEMES.map((theme) => (
                <button key={theme.id} type="button" className={active?.id === theme.id ? "look-chip is-on" : "look-chip"} onClick={() => props.onTheme(theme.id)}>
                  <span className="look-swatch" style={{ background: `linear-gradient(135deg, ${theme.accent} 50%, ${theme.text} 50%)` }} />
                  <span>{text(`theme_${theme.id.replace(/-/g, "_")}` as "theme_navy_gold")}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="look-colors">
            <label><span>{text("lookText")}</span><input type="color" value={props.textColor || "#1d2430"} onChange={(event) => props.onText(event.target.value)} /></label>
            <label><span>{text("lookAccent")}</span><input type="color" value={props.accent || "#b08948"} onChange={(event) => props.onAccent(event.target.value)} /></label>
            <label><span>{text("lookTint")}</span><input type="color" value={props.tint || "#f4ead8"} onChange={(event) => props.onTint(event.target.value)} /></label>
          </div>
          <button type="button" className="btn solid" onClick={props.onMatch}>{text("matchColor")}</button>
        </>
      ) : null}
      {part === "style" ? (
        <>
          <div>
            <p className="form-note">{text("lookPaper")}</p>
            <div className="look-row">
              <button type="button" className={props.paper == null ? "look-chip is-on" : "look-chip"} onClick={() => props.onPaper(null)}>{text("lookDesign")}</button>
              {LOOK_PAPERS.map((paper) => (
                <button key={paper.id} type="button" className={props.paper === paper.id ? "look-chip is-on" : "look-chip"} onClick={() => props.onPaper(paper.id)} aria-label={paper.id}>
                  <span className="look-swatch" style={{ background: paper.swatch }} />
                </button>
              ))}
            </div>
          </div>
          <div className="look-row">
            <button type="button" className="look-chip" onClick={() => props.onScale(Math.max(0.75, props.scale - 0.08))}>{text("lookSmaller")}</button>
            <button type="button" className="look-chip" onClick={() => props.onScale(Math.min(1.45, Number((props.scale + 0.08).toFixed(2))))}>{text("lookBigger")}</button>
            {(["center", "start", "end"] as const).map((align) => (
              <button key={align} type="button" className={(props.align || "center") === align ? "look-chip is-on" : "look-chip"} onClick={() => props.onAlign(align)}>{text(`align_${align}` as "align_center")}</button>
            ))}
          </div>
          <div className="look-row">
            {(["none", "gold", "double"] as const).map((frame) => (
              <button key={frame} type="button" className={(props.frame || "none") === frame ? "look-chip is-on" : "look-chip"} onClick={() => props.onFrame(frame)}>{text(`frame_${frame}` as "frame_none")}</button>
            ))}
            {(["none", "rule", "dots", "leaves"] as const).map((ornament) => (
              <button key={ornament} type="button" className={(props.ornament || "none") === ornament ? "look-chip is-on" : "look-chip"} onClick={() => props.onOrnament(ornament)}>{text(`ornament_${ornament}` as "ornament_none")}</button>
            ))}
          </div>
        </>
      ) : null}
      {part === "fonts" ? (
        <div>
          <p className="form-note">{text("lookFont")}</p>
          <div className="font-grid">
            {LOOK_FONTS.map((font) => (
              <button
                key={`${font.family}-${font.weight}`}
                type="button"
                className={props.font === font.family && (props.fontWeight || 400) === font.weight ? "font-option is-on" : "font-option"}
                style={{ fontFamily: `"${font.family}"`, fontWeight: font.weight }}
                onClick={() => props.onFont(font.family, font.weight)}
              >
                <strong>שלום</strong>
                <small>{font.label}</small>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {part === "extras" ? (
        <div>
          <p className="form-note">{text("lookPictures")}</p>
          <div className="look-row">
            {LOOK_STICKERS.map((sticker) => (
              <button key={sticker.id} type="button" className="look-chip" onClick={() => props.onSticker(sticker.id)} aria-label={sticker.id}>
                <img src={sticker.src} alt="" />
              </button>
            ))}
            <button type="button" className="look-chip" onClick={props.onUpload}>{text("lookUpload")}</button>
          </div>
          {props.images.length ? (
            <div className="look-row">
              {props.images.map((image) => (
                <button key={image.id} type="button" className="look-chip" onClick={() => props.onRemove(image.id)}>{text("lookRemove")}</button>
              ))}
            </div>
          ) : null}
          <p className="form-note">{text("lookDrag")}</p>
        </div>
      ) : null}
    </section>
  );
}
