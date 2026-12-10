import { CardView } from "@/components/CardView";
import { readJob } from "@/lib/jobs";
import { getTemplate } from "@/lib/templates";

export const dynamic = "force-dynamic";

export default async function RenderPage({
  params,
  searchParams,
}: {
  params: Promise<{ jobId: string }>;
  searchParams: Promise<{ paper?: string }>;
}) {
  const { jobId } = await params;
  const { paper } = await searchParams;
  const job = readJob(jobId);
  if (!job) return <p>This export expired. Download again from the editor.</p>;
  const template = getTemplate(job.templateId);
  if (!template) return <p>Missing design.</p>;
  const letter = paper === "letter";
  return (
    <main className={letter ? "paper-sheet" : "png-stage"}>
      <div className={letter ? "paper-card" : "png-card"}>
        <CardView template={template} state={job.state} />
      </div>
    </main>
  );
}
