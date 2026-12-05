import type {
  GeometryStatsResult,
  MeshPayload,
  OctagonProfile,
  PrismParameters,
  WedgeParameters,
  WedgeStatsResult,
} from "../types/geometry";

const CUT_FACTOR = 0.2928932188134524;
const FACE_FACTOR = 0.41421356237309515;
const EPSILON = 0.000001;

export function roundMm(value: number, precision = 2) {
  const multiplier = 10 ** precision;
  return Math.round((value + Number.EPSILON) * multiplier) / multiplier;
}

export function createOctagonProfile(squareSide: number): OctagonProfile {
  const half = squareSide / 2;
  const cutDistance = squareSide * CUT_FACTOR;
  const inset = half - cutDistance;

  return {
    squareSide,
    cutDistance,
    faceWidth: squareSide * FACE_FACTOR,
    vertices: [
      [-inset, -half],
      [inset, -half],
      [half, -inset],
      [half, inset],
      [inset, half],
      [-inset, half],
      [-half, inset],
      [-half, -inset],
    ],
  };
}

export function resolveTopSide(parameters: PrismParameters) {
  if (parameters.kind === "straight") {
    return parameters.bottomSide;
  }

  if (parameters.taperMode === "topSide") {
    return parameters.topSide;
  }

  return parameters.bottomSide - 2 * parameters.height * Math.tan(degreesToRadians(parameters.taperAngle));
}

export function resolveTaperAngle(parameters: PrismParameters) {
  if (parameters.kind === "straight") {
    return 0;
  }

  if (parameters.taperMode === "angle") {
    return parameters.taperAngle;
  }

  const reduction = Math.max(0, (parameters.bottomSide - parameters.topSide) / 2);
  return radiansToDegrees(Math.atan(reduction / parameters.height));
}

export function getGeometryStats(parameters: PrismParameters): GeometryStatsResult {
  const topSquareSide = resolveTopSide(parameters);
  const bottom = createOctagonProfile(parameters.bottomSide);
  const top = createOctagonProfile(topSquareSide);

  return {
    kind: parameters.kind,
    height: parameters.height,
    bottomSquareSide: parameters.bottomSide,
    topSquareSide,
    bottomCutDistance: bottom.cutDistance,
    topCutDistance: top.cutDistance,
    bottomFaceWidth: bottom.faceWidth,
    topFaceWidth: top.faceWidth,
    sideReduction: Math.max(0, (parameters.bottomSide - topSquareSide) / 2),
    taperAngle: resolveTaperAngle(parameters),
  };
}

export function getWedgeStats(wedge: WedgeParameters, taperAngle: number): WedgeStatsResult {
  const thicknessDelta = wedge.length * Math.tan(degreesToRadians(taperAngle));

  return {
    ...wedge,
    angle: taperAngle,
    thicknessDelta,
    maxThickness: wedge.minThickness + thicknessDelta,
  };
}

export function buildPrismMesh(parameters: PrismParameters): MeshPayload {
  const topSide = resolveTopSide(parameters);
  const bottom = createOctagonProfile(parameters.bottomSide);
  const top = createOctagonProfile(topSide);
  const halfHeight = parameters.height / 2;
  const positions: number[] = [];
  const indices: number[] = [];

  bottom.vertices.forEach(([x, z]) => positions.push(x, -halfHeight, z));
  top.vertices.forEach(([x, z]) => positions.push(x, halfHeight, z));

  const bottomCenter = positions.length / 3;
  positions.push(0, -halfHeight, 0);
  const topCenter = positions.length / 3;
  positions.push(0, halfHeight, 0);

  // Counter-clockwise when seen from outside, so the faces point outwards
  // and are not culled by three.js (FrontSide).
  for (let i = 0; i < 8; i += 1) {
    const next = (i + 1) % 8;
    indices.push(i, i + 8, next);
    indices.push(next, i + 8, next + 8);
  }

  for (let i = 0; i < 8; i += 1) {
    const next = (i + 1) % 8;
    indices.push(bottomCenter, i, next);
    indices.push(topCenter, next + 8, i + 8);
  }

  return {
    positions: new Float32Array(positions),
    indices: new Uint16Array(indices),
    normals: calculateNormals(positions, indices),
  };
}

function calculateNormals(positions: number[], indices: number[]) {
  const normals = new Array(positions.length).fill(0);

  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3;
    const b = indices[i + 1] * 3;
    const c = indices[i + 2] * 3;
    const ab = [
      positions[b] - positions[a],
      positions[b + 1] - positions[a + 1],
      positions[b + 2] - positions[a + 2],
    ];
    const ac = [
      positions[c] - positions[a],
      positions[c + 1] - positions[a + 1],
      positions[c + 2] - positions[a + 2],
    ];
    const normal = [
      ab[1] * ac[2] - ab[2] * ac[1],
      ab[2] * ac[0] - ab[0] * ac[2],
      ab[0] * ac[1] - ab[1] * ac[0],
    ];

    [a, b, c].forEach((index) => {
      normals[index] += normal[0];
      normals[index + 1] += normal[1];
      normals[index + 2] += normal[2];
    });
  }

  for (let i = 0; i < normals.length; i += 3) {
    const length = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= length;
    normals[i + 1] /= length;
    normals[i + 2] /= length;
  }

  return new Float32Array(normals);
}

export function getMaxTaperAngle(bottomSide: number, height: number) {
  if (height <= EPSILON) {
    return 0;
  }

  return radiansToDegrees(Math.atan((bottomSide / 2) / height));
}

export function degreesToRadians(value: number) {
  return (value * Math.PI) / 180;
}

function radiansToDegrees(value: number) {
  return (value * 180) / Math.PI;
}
