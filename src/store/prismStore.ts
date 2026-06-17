import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PrismParameters } from "../types/geometry";

export type ThemeMode = "light" | "dark";

const defaultParameters: PrismParameters = {
  kind: "tapered",
  bottomSide: 180,
  height: 260,
  topSide: 120,
  taperAngle: 6.58,
  taperMode: "topSide",
};

interface PrismStore {
  parameters: PrismParameters;
  theme: ThemeMode;
  setParameters: (parameters: PrismParameters) => void;
  toggleTheme: () => void;
}

export const usePrismStore = create<PrismStore>()(
  persist(
    (set) => ({
      parameters: defaultParameters,
      theme: "light",
      setParameters: (parameters) => set({ parameters }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
    }),
    {
      name: "prismalab-beta-1",
      version: 1,
    },
  ),
);
