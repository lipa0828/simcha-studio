"use client";

import type { CardState, Template } from "@/lib/types";
import { CardView } from "./CardView";

export type WallScene = "wall" | "table" | "flat";

export function ShulStage({ scene, template, state }: { scene: WallScene; template: Template; state: CardState }) {
  return (
    <div className={`shul-stage is-${scene}`}>
      {scene === "wall" ? (
        <div className="shul-room">
          <div className="shul-wood" />
          <div className="notice n1" aria-hidden="true"><span /><span /><span /></div>
          <div className="notice n2" aria-hidden="true"><span /><span /></div>
          <div className="notice n3" aria-hidden="true"><span /><span /><span /></div>
          <div className="cork-board">
            <div className="pinned-card">
              <i className="pushpin" aria-hidden="true" />
              <CardView template={template} state={state} />
            </div>
          </div>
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
