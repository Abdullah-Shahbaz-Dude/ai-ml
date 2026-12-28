"use client";

import { SAMPLE_SHEET_LINES } from "./samples";

export async function renderSampleHandwrittenSheet(): Promise<Blob> {
  const width = 900;
  const height = 1200;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("This browser cannot draw the sample answer sheet.");
  }

  ctx.fillStyle = "#f4efe4";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#d7cbb3";
  ctx.lineWidth = 1;
  for (let y = 90; y < height - 40; y += 36) {
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(width - 36, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#e11d48";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 40);
  ctx.lineTo(92, height - 30);
  ctx.stroke();

  ctx.fillStyle = "#334155";
  ctx.font = "600 18px 'Times New Roman', serif";
  ctx.fillText("BISE Answer Book  ·  Physics  ·  Q.3", 110, 58);

  ctx.fillStyle = "#1e3a5f";
  ctx.font = "italic 28px 'Segoe Script', 'Comic Sans MS', 'Bradley Hand', cursive";
  SAMPLE_SHEET_LINES.forEach((line, index) => {
    const y = 150 + index * 72;
    const wobble = index % 2 === 0 ? 0 : 4;
    ctx.save();
    ctx.translate(118 + wobble, y);
    ctx.rotate(((index % 3) - 1) * 0.012);
    ctx.fillText(line, 0, 0);
    ctx.restore();
  });

  ctx.fillStyle = "#64748b";
  ctx.font = "14px sans-serif";
  ctx.fillText("units missing  ·  no Given / To Find  ·  answer not boxed", 118, 1120);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not build the sample handwritten sheet."));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      0.86,
    );
  });
}
