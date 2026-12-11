"use client";

import { useEffect } from "react";

export function CursorField() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(pointer: fine)");
    if (reduce.matches || !fine.matches) return;
    const root = document.documentElement;
    let tx = 50;
    let ty = 24;
    let x = 50;
    let y = 24;
    let tpx = 0;
    let tpy = 0;
    let px = 0;
    let py = 0;
    let frame = 0;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      px += (tpx - px) * 0.08;
      py += (tpy - py) * 0.08;
      root.style.setProperty("--glow-x", `${x.toFixed(2)}%`);
      root.style.setProperty("--glow-y", `${y.toFixed(2)}%`);
      root.style.setProperty("--px", px.toFixed(4));
      root.style.setProperty("--py", py.toFixed(4));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const clearTilt = () => {
      document.querySelectorAll<HTMLElement>(".is-tilting").forEach((el) => {
        el.classList.remove("is-tilting");
        el.style.transform = "";
      });
    };
    const onMove = (event: PointerEvent) => {
      tx = (event.clientX / window.innerWidth) * 100;
      ty = (event.clientY / window.innerHeight) * 100;
      tpx = event.clientX / window.innerWidth - 0.5;
      tpy = event.clientY / window.innerHeight - 0.5;
      const card = (event.target as Element | null)?.closest?.(".flat-card, .cat-pills a, .path-card") as HTMLElement | null;
      document.querySelectorAll<HTMLElement>(".is-tilting").forEach((el) => {
        if (el !== card) {
          el.classList.remove("is-tilting");
          el.style.transform = "";
        }
      });
      if (!card) return;
      const box = card.getBoundingClientRect();
      const rx = ((event.clientX - box.left) / box.width - 0.5) * -7;
      const ry = ((event.clientY - box.top) / box.height - 0.5) * 6;
      card.classList.add("is-tilting");
      card.style.transform = `perspective(800px) rotateX(${ry.toFixed(2)}deg) rotateY(${rx.toFixed(2)}deg) translateY(-4px)`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("blur", clearTilt);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", clearTilt);
      clearTilt();
    };
  }, []);
  return <div className="cursor-glow" aria-hidden="true" />;
}
