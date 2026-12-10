"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TEST_SAMPLES, testSample } from "@/lib/test-samples";

const ACTION = "simcha-test-action";
const FLAG = "simcha-owner-test";

export function OwnerBar() {
  const router = useRouter();
  const [slug, setSlug] = useState(TEST_SAMPLES[0].slug);

  function publish(action: "fill" | "make" | "clear") {
    if (action === "clear") {
      sessionStorage.removeItem(FLAG);
      sessionStorage.removeItem(ACTION);
      window.dispatchEvent(new CustomEvent("simcha-test", { detail: { action: "clear" } }));
      router.refresh();
      return;
    }
    const sample = testSample(slug);
    sessionStorage.setItem(FLAG, "1");
    sessionStorage.setItem(ACTION, JSON.stringify({ action, slug: sample.slug }));
    window.dispatchEvent(new CustomEvent("simcha-test", { detail: { action, slug: sample.slug } }));
    if (action === "make") router.push("/start");
    else if (window.location.pathname.startsWith("/editor")) router.push(`/editor/${sample.templateId}`);
    else router.push("/start");
  }

  return (
    <div className="owner-bar">
      <span>Test</span>
      <label>
        <span className="sr-only">Simcha</span>
        <select value={slug} onChange={(event) => setSlug(event.target.value)} aria-label="Test simcha">
          {TEST_SAMPLES.map((item) => (
            <option key={item.slug} value={item.slug}>{item.label}</option>
          ))}
        </select>
      </label>
      <button type="button" onClick={() => publish("fill")}>Fill test data</button>
      <button type="button" onClick={() => publish("make")}>Make test card now</button>
      <button type="button" onClick={() => publish("clear")}>Clear</button>
    </div>
  );
}
