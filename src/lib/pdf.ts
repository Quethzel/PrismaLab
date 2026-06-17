import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import type { GeometryStatsResult, PrismParameters } from "../types/geometry";
import { roundMm } from "./geometry";

export async function exportPrismSheet(
  viewerElement: HTMLElement,
  parameters: PrismParameters,
  stats: GeometryStatsResult,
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
  const date = new Intl.DateTimeFormat("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());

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

  doc.setDrawColor("#dedfd8");
  doc.line(margin, 238, pageWidth - margin, 238);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor("#74776f");
  doc.text(
    "Ficha generada para exploracion geometrica y validacion previa a fabricacion fisica.",
    margin,
    249,
    { maxWidth: contentWidth },
  );

  doc.save(`PrismaLab-${labelForKind(parameters.kind).replace(/\s+/g, "-")}.pdf`);
}

function drawSection(doc: jsPDF, title: string, x: number, y: number, rows: Array<[string, string]>) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor("#202120");
  doc.text(title, x, y);

  rows.forEach(([label, value], index) => {
    const rowY = y + 10 + index * 9;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor("#74776f");
    doc.text(label, x, rowY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor("#202120");
    doc.text(value, x + 42, rowY);
  });
}

function labelForKind(kind: PrismParameters["kind"]) {
  return kind === "straight" ? "Prisma Octogonal Recto" : "Prisma Octogonal Troncoconico";
}

function formatMm(value: number) {
  return `${roundMm(value)} mm`;
}
