export async function captureCard(node: HTMLElement, mark?: { x: number; y: number }): Promise<string | null> {
  const width = Math.max(240, Math.round(node.clientWidth));
  const height = Math.max(320, Math.round(node.clientHeight));
  const canvas = document.createElement("canvas");
  const scale = Math.min(2, 900 / width);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(scale, scale);
  ctx.fillStyle = "#f7f1e6";
  ctx.fillRect(0, 0, width, height);
  const host = node.getBoundingClientRect();
  const photo = node.querySelector("img.card-photo") as HTMLImageElement | null;
  if (photo && photo.complete && photo.naturalWidth > 0) ctx.drawImage(photo, 0, 0, width, height);
  const scrim = node.querySelector(".card-scrim") as HTMLElement | null;
  if (scrim) {
    const box = scrim.getBoundingClientRect();
    ctx.fillStyle = getComputedStyle(scrim).backgroundColor || "rgba(247,241,230,0.55)";
    ctx.fillRect(box.left - host.left, box.top - host.top, box.width, box.height);
  }
  for (const line of node.querySelectorAll<HTMLElement>(".card-line")) {
    const box = line.getBoundingClientRect();
    const style = getComputedStyle(line);
    ctx.fillStyle = style.color;
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    const rows = [...line.querySelectorAll(".card-line-row")];
    const step = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.3 || 16;
    rows.forEach((row, index) => {
      ctx.fillText(row.textContent || "", box.left - host.left + box.width / 2, box.top - host.top + step * (index + 0.8), box.width);
    });
  }
  if (mark) {
    const x = (mark.x / 100) * width;
    const y = (mark.y / 100) * height;
    ctx.strokeStyle = "#c6a15b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 22, y);
    ctx.lineTo(x + 22, y);
    ctx.moveTo(x, y - 22);
    ctx.lineTo(x, y + 22);
    ctx.stroke();
  }
  try {
    return canvas.toDataURL("image/jpeg", 0.72);
  } catch {
    return null;
  }
}
