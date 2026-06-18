import type { WedgeStatsResult } from "../types/geometry";
import { roundMm } from "./geometry";

export function exportWedgeProfileSvg(stats: WedgeStatsResult) {
  const svg = createWedgeProfileSvg(stats);
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `PrismaLab-cuna-L${formatFileNumber(stats.length)}-W${formatFileNumber(stats.width)}-T${formatFileNumber(stats.maxThickness)}.svg`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function createWedgeProfileSvg(stats: WedgeStatsResult) {
  const length = roundMm(stats.length, 3);
  const minThickness = roundMm(stats.minThickness, 3);
  const maxThickness = roundMm(stats.maxThickness, 3);
  const safeHeight = Math.max(maxThickness, minThickness, 0.001);
  const points = [
    [0, safeHeight],
    [length, safeHeight],
    [length, safeHeight - maxThickness],
    [0, safeHeight - minThickness],
  ]
    .map(([x, y]) => `${formatSvgNumber(x)},${formatSvgNumber(y)}`)
    .join(" ");
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${formatSvgNumber(length)}mm" height="${formatSvgNumber(safeHeight)}mm" viewBox="0 0 ${formatSvgNumber(length)} ${formatSvgNumber(safeHeight)}">`,
    `  <polygon points="${points}" fill="none" stroke="#000000" stroke-width="0.1" vector-effect="non-scaling-stroke"/>`,
    "</svg>",
  ].join("\n");

  return svg;
}

function formatSvgNumber(value: number) {
  return String(roundMm(value, 3));
}

function formatFileNumber(value: number) {
  return String(roundMm(value, 2)).replace(".", "p");
}
