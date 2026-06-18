import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import type { GeometryStatsResult, PrismParameters, WedgeStatsResult } from "../types/geometry";
import { roundMm } from "./geometry";

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 16;
const TEXT = "#202120";
const MUTED = "#74776f";
const BORDER = "#dedfd8";
const SURFACE = "#ffffff";
const PAPER = "#f8f8f5";
const ACCENT = "#7c3aed";
const ACCENT_SOFT = "#f3efff";

export async function exportPrismSheet(
  viewerElement: HTMLElement,
  parameters: PrismParameters,
  stats: GeometryStatsResult,
  wedgeStats?: WedgeStatsResult,
) {
  const canvas = await html2canvas(viewerElement, {
    backgroundColor: PAPER,
    scale: 2,
    useCORS: true,
  });
  const image = canvas.toDataURL("image/png");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const generatedAt = new Date();
  const date = formatDisplayDate(generatedAt);

  drawPrismPage(doc, image, parameters, stats, date);
  doc.addPage();
  drawOrthographicPage(doc, stats, date);

  if (parameters.kind === "tapered" && wedgeStats) {
    doc.addPage();
    drawWedgePage(doc, parameters, stats, wedgeStats, date);
  }

  doc.save(
    `PrismaLab-${labelForKind(parameters.kind).replace(/\s+/g, "-")}-${formatFileTimestamp(generatedAt)}.pdf`,
  );
}

function drawPrismPage(
  doc: jsPDF,
  image: string,
  parameters: PrismParameters,
  stats: GeometryStatsResult,
  date: string,
) {
  drawPageBase(doc);
  drawHeader(doc, date, labelForKind(parameters.kind));
  drawRenderPanel(doc, image);
  drawProcessFlow(doc, parameters.kind, 112);
  drawTable(doc, "Resumen de medidas", MARGIN, 150, getPrismReferenceRows(stats), [22, 94, 52]);
  drawOperationSteps(doc, parameters.kind, 238);
  drawTinyNote(doc, "Plano ortogonal de pieza en pagina 2.", MARGIN, 276);
  drawFooter(doc, "Ficha de taller - pagina 1");
}

function drawOrthographicPage(doc: jsPDF, stats: GeometryStatsResult, date: string) {
  drawPageBase(doc);
  drawHeader(doc, date, "Plano ortogonal de pieza");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(MUTED);
  doc.text(
    "Vistas esquematicas para interpretar medidas principales antes de fabricar. Las cotas se leen en la tabla inferior.",
    MARGIN,
    43,
    { maxWidth: PAGE_WIDTH - MARGIN * 2 },
  );

  drawOrthographicTopView(doc, stats, MARGIN, 54, PAGE_WIDTH - MARGIN * 2, 76);
  drawOrthographicSideView(doc, stats, MARGIN, 140, PAGE_WIDTH - MARGIN * 2, 70);
  drawTable(doc, "Tabla de referencias", MARGIN, 214, getPrismReferenceRows(stats), [22, 96, 50], { compact: true });
  drawFooter(doc, "Ficha de taller - pagina 2");
}

function drawWedgePage(
  doc: jsPDF,
  parameters: PrismParameters,
  stats: GeometryStatsResult,
  wedgeStats: WedgeStatsResult,
  date: string,
) {
  drawPageBase(doc);
  drawHeader(doc, date, "Cuña PLA para jig de sierra");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(MUTED);
  doc.text(
    "Pieza auxiliar para montar entre el tope lateral del jig y el prisma octogonal antes del corte en sierra.",
    MARGIN,
    43,
    { maxWidth: PAGE_WIDTH - MARGIN * 2 },
  );

  drawWedgeDiagram(doc, wedgeStats, 26, 64);
  drawWedgeTopView(doc, wedgeStats, 120, 70);

  drawTable(
    doc,
    "Medidas para modelado",
    MARGIN,
    154,
    [
      ["Ref", "Medida", "Valor"],
      ["L", "Largo de cuña", formatMm(wedgeStats.length)],
      ["W", "Ancho de cuña", formatMm(wedgeStats.width)],
      ["T1", "Espesor minimo", formatMm(wedgeStats.minThickness)],
      ["T2", "Espesor maximo", formatMm(wedgeStats.maxThickness)],
      ["Delta", "Diferencia de espesor", formatMm(wedgeStats.thicknessDelta)],
      ["Theta", "Angulo lateral", `${roundMm(wedgeStats.angle)} grados`],
    ],
    [22, 84, 58],
  );

  drawSectionCard(doc, "Uso en jig", MARGIN, 230, PAGE_WIDTH - MARGIN * 2, 34, [
    "1. Atornillar la cuña al tope lateral del jig, con T1 hacia el inicio del apoyo.",
    "2. Apoyar el prisma octogonal contra la cara inclinada de la cuña.",
    "3. Sujetar con hold-downs antes de acercar la pieza al disco de la sierra.",
  ]);

  drawTinyNote(
    doc,
    `Angulo tomado del prisma: ${roundMm(stats.taperAngle)} grados. Pieza objetivo: ${labelForKind(parameters.kind)}.`,
    MARGIN,
    276,
  );
  drawFooter(doc, "Ficha de taller - pagina 3");
}

function drawPageBase(doc: jsPDF) {
  doc.setFillColor(PAPER);
  doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, "F");
}

function drawHeader(doc: jsPDF, date: string, title: string) {
  doc.setTextColor(TEXT);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("PrismaLab", MARGIN, 22);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(MUTED);
  doc.text(date, PAGE_WIDTH - MARGIN, 21, { align: "right" });

  doc.setDrawColor(BORDER);
  doc.line(MARGIN, 29, PAGE_WIDTH - MARGIN, 29);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(TEXT);
  doc.text(title, MARGIN, 38);
}

function drawRenderPanel(doc: jsPDF, image: string) {
  drawPanel(doc, MARGIN, 44, PAGE_WIDTH - MARGIN * 2, 58);
  doc.addImage(image, "PNG", MARGIN + 2, 46, PAGE_WIDTH - MARGIN * 2 - 4, 54, undefined, "FAST");
}

function drawProcessFlow(doc: jsPDF, kind: PrismParameters["kind"], y: number) {
  drawSectionTitle(doc, "Flujo de fabricacion", MARGIN, y);
  const steps =
    kind === "straight"
      ? ["Bloque cuadrado", "Router 45 - octogonal recto"]
      : ["Bloque cuadrado", "Router 45 - octogonal recto", "Sierra + jig - troncoconico"];
  const gap = 6;
  const arrowWidth = 7;
  const totalArrowWidth = (steps.length - 1) * arrowWidth;
  const cardWidth = (PAGE_WIDTH - MARGIN * 2 - totalArrowWidth - gap * (steps.length - 1)) / steps.length;
  let x = MARGIN;

  steps.forEach((step, index) => {
    drawFlowCard(doc, `${index + 1}`, step, x, y + 8, cardWidth, 22);
    x += cardWidth;

    if (index < steps.length - 1) {
      drawArrow(doc, x + gap / 2, y + 19, arrowWidth);
      x += arrowWidth + gap;
    }
  });
}

function drawOrthographicTopView(doc: jsPDF, stats: GeometryStatsResult, x: number, y: number, width: number, height: number) {
  drawPanel(doc, x, y, width, height);
  drawSectionTitle(doc, "Vista superior", x + 4, y + 8);
  drawSmallLabel(doc, "Bloque cuadrado inicial", x + 48, y + 19, "center");
  drawSmallLabel(doc, "Octagono resultante", x + 130, y + 19, "center");
  drawSquareReference(doc, x + 28, y + 28, 36);
  drawArrow(doc, x + 75, y + 46, 14);
  drawOctagonReference(doc, x + 132, y + 31, 22, stats.kind === "tapered");

  if (stats.kind === "tapered") {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.4);
    doc.setTextColor(MUTED);
    doc.text("Linea punteada: base superior centrada.", x + 104, y + 68);
  }
}

function drawOrthographicSideView(doc: jsPDF, stats: GeometryStatsResult, x: number, y: number, width: number, height: number) {
  drawPanel(doc, x, y, width, height);
  drawSectionTitle(doc, "Vista lateral", x + 4, y + 8);

  const baseX = x + 42;
  const baseY = y + 56;
  const lowerWidth = 92;
  const upperWidth = stats.kind === "tapered" ? 58 : lowerWidth;
  const profileHeight = 38;
  const topLeft = baseX + (lowerWidth - upperWidth) / 2;
  const topRight = topLeft + upperWidth;
  const bottomRight = baseX + lowerWidth;

  doc.setDrawColor(ACCENT);
  doc.setFillColor(ACCENT_SOFT);
  doc.setLineWidth(0.6);
  doc.lines(
    [
      [lowerWidth, 0],
      [topRight - bottomRight, -profileHeight],
      [topLeft - topRight, 0],
      [baseX - topLeft, profileHeight],
    ],
    baseX,
    baseY,
    [1, 1],
    "FD",
    true,
  );

  drawDimensionLine(doc, baseX - 15, baseY, baseX - 15, baseY - profileHeight, "H");
  drawDimensionLine(doc, baseX, baseY + 8, bottomRight, baseY + 8, "A");

  if (stats.kind === "tapered") {
    drawDimensionLine(doc, topLeft, baseY - profileHeight - 6, topRight, baseY - profileHeight - 6, "D");
    drawDimensionLine(doc, baseX, baseY - profileHeight - 1, topLeft, baseY - profileHeight - 1, "E");
    drawSmallLabel(doc, "Theta", topRight + 8, baseY - profileHeight / 2 + 1, "left");
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(MUTED);
  doc.text(
    stats.kind === "tapered"
      ? "H es la altura real de la pieza. E representa la reduccion por lado entre la base inferior A y la base superior D."
      : "H es la altura real de la pieza. En prisma recto, el ancho se mantiene constante durante toda la altura.",
    x + 118,
    y + 30,
    { maxWidth: 48 },
  );
}

function drawSquareReference(doc: jsPDF, x: number, y: number, size: number) {
  doc.setDrawColor("#c9ccc2");
  doc.setLineWidth(0.35);
  doc.rect(x, y, size, size);

  drawDimensionLine(doc, x, y + size + 7, x + size, y + size + 7, "A");
  drawCutMarker(doc, x, y, 10, "B");
  drawSmallLabel(doc, "Bloque base", x + size / 2, y - 5, "center");
}

function drawOctagonReference(doc: jsPDF, centerX: number, centerY: number, radius: number, tapered: boolean) {
  const points = getOctagonPoints(centerX, centerY + radius / 2, radius);

  doc.setDrawColor(ACCENT);
  doc.setLineWidth(0.55);
  drawClosedShape(doc, points);

  drawDimensionLine(doc, points[0][0], points[0][1] - 7, points[1][0], points[1][1] - 7, "C");
  drawSmallLabel(doc, "Octagonal", centerX, centerY - 5, "center");

  if (tapered) {
    const inner = getOctagonPoints(centerX, centerY + radius / 2, radius * 0.62);
    doc.setLineDashPattern([1.4, 1.3], 0);
    doc.setDrawColor(MUTED);
    drawClosedShape(doc, inner);
    doc.setLineDashPattern([], 0);
    drawSmallLabel(doc, "D", inner[2][0] + 4, inner[2][1] + 1, "left");
    drawSmallLabel(doc, "E", points[2][0] + 6, (points[2][1] + inner[2][1]) / 2 + 1, "left");
  }
}

function drawOperationSteps(doc: jsPDF, kind: PrismParameters["kind"], y: number) {
  const steps =
    kind === "straight"
      ? [
          "Preparar bloque cuadrangular con lado A y altura indicada.",
          "Medir B desde cada esquina hacia ambos lados y cortar con router/fresa 45.",
        ]
      : [
          "Preparar bloque cuadrangular con lado A y altura indicada.",
          "Medir B desde cada esquina hacia ambos lados y cortar con router/fresa 45.",
          "Usar cuña PLA en el jig de sierra para generar la conicidad final.",
        ];

  drawSectionCard(doc, "Operaciones de taller", MARGIN, y, PAGE_WIDTH - MARGIN * 2, 30, steps);
}

function drawWedgeDiagram(doc: jsPDF, wedgeStats: WedgeStatsResult, x: number, y: number) {
  drawSectionTitle(doc, "Vista lateral de cuña", x, y - 8);
  drawPanel(doc, x - 10, y - 1, 90, 72);

  const baseX = x + 4;
  const baseY = y + 51;
  const length = 64;
  const minHeight = 10;
  const maxHeight = 42;

  doc.setDrawColor(ACCENT);
  doc.setFillColor(ACCENT_SOFT);
  doc.setLineWidth(0.55);
  doc.lines(
    [
      [length, 0],
      [0, -maxHeight],
      [-length, maxHeight - minHeight],
      [0, minHeight],
    ],
    baseX,
    baseY,
    [1, 1],
    "FD",
    true,
  );
  doc.setDrawColor(TEXT);
  doc.line(baseX, baseY, baseX, baseY - minHeight);
  doc.line(baseX, baseY - minHeight, baseX + length, baseY - maxHeight);

  drawDimensionLine(doc, baseX, baseY + 8, baseX + length, baseY + 8, "L");
  drawDimensionLine(doc, baseX - 7, baseY, baseX - 7, baseY - minHeight, "T1");
  drawDimensionLine(doc, baseX + length + 7, baseY, baseX + length + 7, baseY - maxHeight, "T2");
  drawSmallLabel(doc, "Delta", baseX + length + 11, baseY - maxHeight / 2, "left");
  drawSmallLabel(doc, "Theta", baseX + 24, baseY - 8, "left");
  drawSmallLabel(doc, `${roundMm(wedgeStats.angle)} grados`, baseX + 35, baseY - 7, "left");
}

function drawWedgeTopView(doc: jsPDF, wedgeStats: WedgeStatsResult, x: number, y: number) {
  drawSectionTitle(doc, "Vista superior", x, y - 14);
  drawPanel(doc, x - 10, y - 7, 64, 52);

  doc.setDrawColor(ACCENT);
  doc.setLineWidth(0.5);
  doc.rect(x, y, 44, 20);
  drawDimensionLine(doc, x, y + 27, x + 44, y + 27, "L");
  drawDimensionLine(doc, x - 7, y, x - 7, y + 20, "W");
  drawSmallLabel(doc, `${roundMm(wedgeStats.width)} mm ancho`, x + 22, y + 36, "center");
}

function drawTable(
  doc: jsPDF,
  title: string,
  x: number,
  y: number,
  rows: Array<[string, string, string]>,
  columns: [number, number, number],
  options: { compact?: boolean } = {},
) {
  const rowHeight = options.compact ? 7 : 8.5;
  const width = columns.reduce((total, column) => total + column, 0);
  const height = 10 + rows.length * rowHeight;

  drawPanel(doc, x, y, width, height);
  drawSectionTitle(doc, title, x + 4, y + 7);

  rows.forEach((row, index) => {
    const rowY = y + 15 + index * rowHeight;
    const isHeader = index === 0;

    if (isHeader) {
      doc.setFillColor(ACCENT_SOFT);
      doc.rect(x + 2, rowY - 5, width - 4, rowHeight, "F");
    }

    doc.setFont("helvetica", isHeader ? "bold" : "normal");
    doc.setFontSize(options.compact ? 6.8 : 8);
    doc.setTextColor(isHeader ? TEXT : MUTED);
    doc.text(row[0], x + 4, rowY);
    doc.text(row[1], x + 4 + columns[0], rowY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(TEXT);
    doc.text(row[2], x + 4 + columns[0] + columns[1], rowY);
  });
}

function drawSectionCard(doc: jsPDF, title: string, x: number, y: number, width: number, height: number, lines: string[]) {
  drawPanel(doc, x, y, width, height);
  drawSectionTitle(doc, title, x + 4, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(MUTED);
  const lineGap = lines.length > 2 ? 6.2 : 8;

  lines.forEach((line, index) => {
    doc.text(line, x + 4, y + 17 + index * lineGap, { maxWidth: width - 8 });
  });
}

function drawPanel(doc: jsPDF, x: number, y: number, width: number, height: number) {
  doc.setFillColor(SURFACE);
  doc.setDrawColor(BORDER);
  doc.roundedRect(x, y, width, height, 2, 2, "FD");
}

function drawFlowCard(doc: jsPDF, index: string, label: string, x: number, y: number, width: number, height: number) {
  drawPanel(doc, x, y, width, height);
  doc.setFillColor(ACCENT);
  doc.circle(x + 8, y + height / 2, 4.2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor("#ffffff");
  doc.text(index, x + 8, y + height / 2 + 2, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(TEXT);
  doc.text(doc.splitTextToSize(label, width - 20), x + 16, y + 9);
}

function drawArrow(doc: jsPDF, x: number, y: number, width: number) {
  doc.setDrawColor(MUTED);
  doc.setLineWidth(0.35);
  doc.line(x, y, x + width, y);
  doc.line(x + width, y, x + width - 2, y - 2);
  doc.line(x + width, y, x + width - 2, y + 2);
}

function drawDimensionLine(doc: jsPDF, x1: number, y1: number, x2: number, y2: number, label: string) {
  doc.setDrawColor(MUTED);
  doc.setLineWidth(0.3);
  doc.line(x1, y1, x2, y2);
  doc.line(x1, y1, x1 + (x1 === x2 ? -2 : 0), y1 + (y1 === y2 ? -2 : 0));
  doc.line(x2, y2, x2 + (x1 === x2 ? -2 : 0), y2 + (y1 === y2 ? -2 : 0));
  drawSmallLabel(doc, label, (x1 + x2) / 2, (y1 + y2) / 2 - 1, "center");
}

function drawCutMarker(doc: jsPDF, x: number, y: number, size: number, label: string) {
  doc.setDrawColor(ACCENT);
  doc.line(x, y + size, x + size, y);
  drawSmallLabel(doc, label, x + size + 3, y + size / 2 + 1, "left");
}

function drawClosedShape(doc: jsPDF, points: Array<[number, number]>) {
  points.forEach(([x, y], index) => {
    const next = points[(index + 1) % points.length];
    doc.line(x, y, next[0], next[1]);
  });
}

function drawSectionTitle(doc: jsPDF, title: string, x: number, y: number) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.8);
  doc.setTextColor(TEXT);
  doc.text(title, x, y);
}

function drawSmallLabel(doc: jsPDF, label: string, x: number, y: number, align: "left" | "center") {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(TEXT);
  doc.text(label, x, y, { align });
}

function drawTinyNote(doc: jsPDF, text: string, x: number, y: number) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(MUTED);
  doc.text(text, x, y, { maxWidth: PAGE_WIDTH - MARGIN * 2 });
}

function drawFooter(doc: jsPDF, label: string) {
  doc.setDrawColor(BORDER);
  doc.line(MARGIN, 283, PAGE_WIDTH - MARGIN, 283);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(MUTED);
  doc.text(label, MARGIN, 290);
  doc.text("Unidad: mm", PAGE_WIDTH - MARGIN, 290, { align: "right" });
}

function getOctagonPoints(centerX: number, centerY: number, radius: number): Array<[number, number]> {
  const half = radius;
  const cut = radius * 0.585786;
  const inset = half - cut;

  return [
    [centerX - inset, centerY - half],
    [centerX + inset, centerY - half],
    [centerX + half, centerY - inset],
    [centerX + half, centerY + inset],
    [centerX + inset, centerY + half],
    [centerX - inset, centerY + half],
    [centerX - half, centerY + inset],
    [centerX - half, centerY - inset],
  ];
}

function getPrismReferenceRows(stats: GeometryStatsResult): Array<[string, string, string]> {
  const rows: Array<[string, string, string]> = [
    ["Ref", "Medida", "Valor"],
    ["A", "Lado cuadrado inferior", formatMm(stats.bottomSquareSide)],
    ["B", "Distancia de corte", formatMm(stats.bottomCutDistance)],
    ["C", "Cara octagonal inferior", formatMm(stats.bottomFaceWidth)],
    ["H", "Altura", formatMm(stats.height)],
  ];

  if (stats.kind === "tapered") {
    rows.push(
      ["D", "Lado cuadrado superior", formatMm(stats.topSquareSide)],
      ["E", "Reduccion por lado", formatMm(stats.sideReduction)],
      ["Theta", "Angulo lateral", `${roundMm(stats.taperAngle)} grados`],
    );
  }

  return rows;
}

function labelForKind(kind: PrismParameters["kind"]) {
  return kind === "straight" ? "Prisma Octogonal Recto" : "Prisma Octogonal Troncoconico";
}

function formatMm(value: number) {
  return `${roundMm(value)} mm`;
}

function formatDisplayDate(date: Date) {
  return new Intl.DateTimeFormat("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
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
