import { useEffect, useMemo, useRef, useState } from "react";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { Viewer3D } from "./components/Viewer3D";
import { exportPrismSheet } from "./lib/pdf";
import { getGeometryStats, getWedgeStats } from "./lib/geometry";
import { usePrismStore } from "./store/prismStore";

export default function App() {
  const parameters = usePrismStore((state) => state.parameters);
  const wedge = usePrismStore((state) => state.wedge);
  const theme = usePrismStore((state) => state.theme);
  const stats = useMemo(() => getGeometryStats(parameters), [parameters]);
  const wedgeStats = useMemo(() => getWedgeStats(wedge, stats.taperAngle), [stats.taperAngle, wedge]);
  const viewerRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  async function handleExport() {
    const viewerElement = viewerRef.current?.querySelector("[data-export-viewer]") as HTMLElement | null;

    if (!viewerElement) {
      return;
    }

    setIsExporting(true);

    try {
      await exportPrismSheet(viewerElement, parameters, stats, parameters.kind === "tapered" ? wedgeStats : undefined);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="app">
      <Header />
      <main className="workspace">
        <Sidebar onExport={handleExport} isExporting={isExporting} />
        <div className="viewer-frame" ref={viewerRef}>
          <Viewer3D parameters={parameters} stats={stats} theme={theme} />
        </div>
      </main>
    </div>
  );
}
