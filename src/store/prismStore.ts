import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PrismParameters, WedgeParameters } from "../types/geometry";

export type ThemeMode = "light" | "dark";

const defaultParameters: PrismParameters = {
  kind: "tapered",
  bottomSide: 180,
  height: 260,
  topSide: 120,
  taperAngle: 6.58,
  taperMode: "topSide",
};

const defaultWedge: WedgeParameters = {
  length: 150,
  width: 40,
  minThickness: 5,
};

interface PrismStore {
  parameters: PrismParameters;
  wedge: WedgeParameters;
  theme: ThemeMode;
  setParameters: (parameters: PrismParameters) => void;
  setWedge: (wedge: WedgeParameters) => void;
  toggleTheme: () => void;
}

export const usePrismStore = create<PrismStore>()(
  persist(
    (set) => ({
      parameters: defaultParameters,
      wedge: defaultWedge,
      theme: "light",
      setParameters: (parameters) => set({ parameters }),
      setWedge: (wedge) => set({ wedge }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
    }),
    {
      name: "prismalab-beta-1",
      version: 1,
    },
  ),
);
