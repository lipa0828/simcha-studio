import { CardView } from "@/components/CardView";
import { isPreset } from "@/lib/design-build";
import { readJob } from "@/lib/jobs";
import { getTemplate } from "@/lib/templates";
import type { Template } from "@/lib/types";

export const dynamic = "force-dynamic";

function plateTone(template: Template): "light" | "dark" {
  if (template.art.kind === "panel") {
    return template.art.preset === "ivory-double" || template.art.preset === "parchment" || template.art.preset === "blush-frame" ? "light" : "dark";
  }
  return template.art.overlay === "cream-wash" || template.art.overlay === "center-light" ? "light" : "dark";
}

function VideoPlate({ template }: { template: Template }) {
  const tone = plateTone(template);
  if (template.art.kind === "photo") {
    return (
      <div className={`video-plate tone-${tone}`} data-plate>
        <img src={template.art.src} alt="" />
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
  const template =
    job.preset && stored.art.kind === "panel" && isPreset(job.preset)
      ? { ...stored, art: { kind: "panel" as const, preset: job.preset, overlay: "none" as const } }
      : stored;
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
        <VideoPlate template={template} />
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
