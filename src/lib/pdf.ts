import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import type { GeometryStatsResult, PrismParameters, WedgeStatsResult } from "../types/geometry";
import { roundMm } from "./geometry";

export async function exportPrismSheet(
  viewerElement: HTMLElement,
  parameters: PrismParameters,
  stats: GeometryStatsResult,
  wedgeStats?: WedgeStatsResult,
) {
  const canvas = await html2canvas(viewerElement, {
    backgroundColor: "#f8f8f5",
    scale: 2,
    useCORS: true,
  });
  const image = canvas.toDataURL("image/png");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  const generatedAt = new Date();
  const date = new Intl.DateTimeFormat("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(generatedAt);

  doc.setFillColor("#f8f8f5");
  doc.rect(0, 0, 210, 297, "F");
  doc.setTextColor("#202120");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("PrismaLab", margin, 24);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor("#74776f");
  doc.text(date, pageWidth - margin, 24, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor("#202120");
  doc.text(labelForKind(parameters.kind), margin, 40);

  doc.addImage(image, "PNG", margin, 48, contentWidth, 92, undefined, "FAST");

  const left = margin;
  const right = margin + contentWidth / 2 + 4;
  const y = 156;
  drawSection(doc, "Parametros", left, y, [
    ["Unidad", "mm"],
    ["Lado inferior", formatMm(stats.bottomSquareSide)],
    ["Lado superior", formatMm(stats.topSquareSide)],
    ["Altura", formatMm(stats.height)],
  ]);

  drawSection(doc, "Resumen tecnico", right, y, [
    ["Cara inferior", formatMm(stats.bottomFaceWidth)],
    ["Cara superior", formatMm(stats.topFaceWidth)],
    ["Corte inferior", formatMm(stats.bottomCutDistance)],
    ["Reduccion por lado", formatMm(stats.sideReduction)],
    ["Angulo", `${roundMm(stats.taperAngle)} grados`],
  ]);

  if (parameters.kind === "tapered" && wedgeStats) {
    drawSection(
      doc,
      "Cuña PLA para jig de sierra",
      margin,
      214,
      [
        ["Largo", formatMm(wedgeStats.length)],
        ["Ancho", formatMm(wedgeStats.width)],
        ["Espesor minimo", formatMm(wedgeStats.minThickness)],
        ["Espesor maximo", formatMm(wedgeStats.maxThickness)],
        ["Diferencia", formatMm(wedgeStats.thicknessDelta)],
        ["Angulo lateral", `${roundMm(wedgeStats.angle)} grados`],
        ["Ubicacion", "Entre tope lateral y prisma"],
      ],
      { rowGap: 7, valueOffset: 44, fontSize: 7.5 },
    );
  }

  doc.setDrawColor("#dedfd8");
  const footerY = parameters.kind === "tapered" && wedgeStats ? 276 : 238;
  doc.line(margin, footerY, pageWidth - margin, footerY);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor("#74776f");
  doc.text(
    "Ficha generada para exploracion geometrica y validacion previa a fabricacion fisica.",
    margin,
    footerY + 11,
    { maxWidth: contentWidth },
  );

  doc.save(
    `PrismaLab-${labelForKind(parameters.kind).replace(/\s+/g, "-")}-${formatFileTimestamp(generatedAt)}.pdf`,
  );
}

function drawSection(
  doc: jsPDF,
  title: string,
  x: number,
  y: number,
  rows: Array<[string, string]>,
  options: { rowGap?: number; valueOffset?: number; fontSize?: number } = {},
) {
  const rowGap = options.rowGap ?? 9;
  const valueOffset = options.valueOffset ?? 42;
  const fontSize = options.fontSize ?? 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor("#202120");
  doc.text(title, x, y);

  rows.forEach(([label, value], index) => {
    const rowY = y + 10 + index * rowGap;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(fontSize);
    doc.setTextColor("#74776f");
    doc.text(label, x, rowY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor("#202120");
    doc.text(value, x + valueOffset, rowY);
  });
}

function labelForKind(kind: PrismParameters["kind"]) {
  return kind === "straight" ? "Prisma Octogonal Recto" : "Prisma Octogonal Troncoconico";
}

function formatMm(value: number) {
  return `${roundMm(value)} mm`;
}

function formatFileTimestamp(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
}
