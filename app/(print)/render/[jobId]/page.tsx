import { CardView } from "@/components/CardView";
import { presetTone, withPaper } from "@/lib/design-build";
import { readJob } from "@/lib/jobs";
import { getTemplate } from "@/lib/templates";
import type { PhotoTint, Template } from "@/lib/types";

export const dynamic = "force-dynamic";

function plateTone(template: Template): "light" | "dark" {
  if (template.art.kind === "panel") {
    return presetTone(template.art.preset);
  }
  if (template.art.overlay === "flatlay") return template.art.ink === "light" ? "dark" : "light";
  return template.art.overlay === "cream-wash" || template.art.overlay === "center-light" ? "light" : "dark";
}

function VideoPlate({ template, src, tint }: { template: Template; src?: string | null; tint?: PhotoTint | null }) {
  const tone = plateTone(template);
  if (template.art.kind === "photo") {
    const strength = tint?.strength ?? 0.78;
    const photo = src || template.art.bgImage || template.art.src;
    return (
      <div className={`video-plate tone-${tone}`} data-plate>
        <div className="card-bleed">
          <img src={photo} alt="" />
          {tint ? (
            <>
              <div className="card-photo-tint is-multiply" style={{ background: tint.color, opacity: strength }} />
              <div className="card-photo-tint is-color" style={{ background: tint.color, opacity: strength * 0.72 }} />
            </>
          ) : null}
        </div>
        <div className="video-plate-shade" />
      </div>
    );
  }
  return (
    <div className={`video-plate tone-${tone}`} data-plate>
      <div className={`video-plate-fill preset-${template.art.preset}`} />
      <div className="video-plate-shade" />
    </div>
  );
}

export default async function RenderPage({
  params,
  searchParams,
}: {
  params: Promise<{ jobId: string }>;
  searchParams: Promise<{ paper?: string; mode?: string; size?: string }>;
}) {
  const { jobId } = await params;
  const { paper, mode, size } = await searchParams;
  const job = readJob(jobId);
  if (!job) return <p>This export expired. Download again from the editor.</p>;
  const stored = getTemplate(job.templateId);
  if (!stored) return <p>Missing design.</p>;
  const template = withPaper(stored, job.preset || job.state.preset);
  if (mode === "og") {
    return (
      <main className="og-stage">
        <div className="og-card">
          <CardView template={template} state={job.state} />
        </div>
      </main>
    );
  }
  if (mode === "video") {
    return (
      <main className="video-stage">
        <VideoPlate template={template} src={job.state.background} tint={job.state.photoTint} />
        <div className="video-card-slot">
          <CardView template={template} state={job.state} />
        </div>
      </main>
    );
  }
  const frames: Record<string, { w: number; h: number }> = {
    square: { w: 1080, h: 1080 },
    story: { w: 1080, h: 1920 },
    a5: { w: 874, h: 1240 },
    letter: { w: 1100, h: 1420 },
    poster: { w: 1200, h: 1600 },
  };
  const frame = frames[size || ""] || (paper === "letter" ? frames.letter : frames.story);
  return (
    <main data-export="" style={{ width: frame.w, height: frame.h, display: "grid", placeItems: "center", background: "#f7f1e6" }}>
      <div style={{ width: "88%" }}>
        <CardView template={template} state={job.state} />
      </div>
    </main>
  );
}
