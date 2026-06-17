import { Download } from "lucide-react";

interface ExportButtonProps {
  onExport: () => void;
  isExporting: boolean;
}

export function ExportButton({ onExport, isExporting }: ExportButtonProps) {
  return (
    <button className="export-button" type="button" onClick={onExport} disabled={isExporting}>
      <Download size={16} />
      {isExporting ? "Preparando ficha" : "Exportar Ficha"}
    </button>
  );
}
