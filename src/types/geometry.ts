export type PrismKind = "straight" | "tapered";

export type TaperMode = "topSide" | "angle";

export interface PrismParameters {
  kind: PrismKind;
  bottomSide: number;
  height: number;
  topSide: number;
  taperAngle: number;
  taperMode: TaperMode;
}

export interface WedgeParameters {
  length: number;
  width: number;
  minThickness: number;
}

export interface OctagonProfile {
  squareSide: number;
  cutDistance: number;
  faceWidth: number;
  vertices: Array<[number, number]>;
}

export interface GeometryStatsResult {
  kind: PrismKind;
  height: number;
  bottomSquareSide: number;
  topSquareSide: number;
  bottomCutDistance: number;
  topCutDistance: number;
  bottomFaceWidth: number;
  topFaceWidth: number;
  sideReduction: number;
  taperAngle: number;
}

export interface WedgeStatsResult {
  length: number;
  width: number;
  minThickness: number;
  thicknessDelta: number;
  maxThickness: number;
  angle: number;
}

export interface MeshPayload {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint16Array;
}
