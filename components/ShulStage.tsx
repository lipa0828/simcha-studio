"use client";

import { useState } from "react";
import type { CardState, Template } from "@/lib/types";
import { CardView } from "./CardView";

export type WallScene = "wall" | "table" | "flat";

export function ShulStage({ scene, template, state }: { scene: WallScene; template: Template; state: CardState }) {
  const [photo, setPhoto] = useState(true);
  return (
    <div className={`shul-stage is-${scene}`}>
      {scene === "wall" ? (
        <div className="shul-room">
          {photo ? <img className="shul-photo" src="/mockups/shul-wall.jpg" alt="" onError={() => setPhoto(false)} /> : <div className="shul-wood" />}
          {photo ? null : <div className="shul-sign">לוח מודעות</div>}
          {photo ? null : (
            <>
              <div className="notice n1" aria-hidden="true"><span /><span /><span /></div>
              <div className="notice n2" aria-hidden="true"><span /><span /></div>
              <div className="notice n3" aria-hidden="true"><span /><span /><span /></div>
            </>
          )}
          {photo ? (
            <div className="shul-photo-pin">
              <i className="pushpin" aria-hidden="true" />
              <CardView template={template} state={state} />
            </div>
          ) : (
            <div className="cork-board">
              <div className="pinned-card">
                <i className="pushpin" aria-hidden="true" />
                <CardView template={template} state={state} />
              </div>
            </div>
          )}
        </div>
      ) : null}
      {scene === "table" ? (
        <div className="shabbos-table">
          <div className="easel">
            <CardView template={template} state={state} />
          </div>
        </div>
      ) : null}
      {scene === "flat" ? (
        <div className="clean-flat">
          <CardView template={template} state={state} />
        </div>
      ) : null}
    </div>
  );
}
