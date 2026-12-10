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
  searchParams: Promise<{ paper?: string; mode?: string }>;
}) {
  const { jobId } = await params;
  const { paper, mode } = await searchParams;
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
  const letter = paper === "letter";
  return (
    <main className={letter ? "paper-sheet" : "png-stage"}>
      <div className={letter ? "paper-card" : "png-card"}>
        <CardView template={template} state={job.state} />
      </div>
    </main>
  );
}
