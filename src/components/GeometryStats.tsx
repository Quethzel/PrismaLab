import { useMemo, useState } from "react";
import type { GeometryStatsResult } from "../types/geometry";
import { roundMm } from "../lib/geometry";
import { ResultCard } from "./ResultCard";

interface GeometryStatsProps {
  stats: GeometryStatsResult;
}

export function GeometryStats({ stats }: GeometryStatsProps) {
  const isStraight = stats.kind === "straight";
  const cards = useMemo(() => {
    if (isStraight) {
      return [
        {
          id: "cut-distance",
          label: "Distancia de corte",
          value: formatMm(stats.bottomCutDistance),
          help: "Medida tomada desde cada esquina sobre ambos lados del cuadrado. La linea entre esas dos marcas forma el corte diagonal del octagono.",
        },
        {
          id: "face-width",
          label: "Ancho de cara",
          value: formatMm(stats.bottomFaceWidth),
          help: "Longitud de cada una de las ocho caras del octagono resultante.",
        },
        {
          id: "height",
          label: "Altura",
          value: formatMm(stats.height),
          help: "Distancia vertical total de la pieza entre la base inferior y la cara superior.",
        },
      ];
    }

    return [
      {
        id: "bottom-face",
        label: "Cara inferior",
        value: formatMm(stats.bottomFaceWidth),
        help: "Longitud de cada cara del octagono en la base inferior, calculada desde el cuadrado inferior.",
      },
      {
        id: "top-face",
        label: "Cara superior",
        value: formatMm(stats.topFaceWidth),
        help: "Longitud de cada cara del octagono en la tapa superior, calculada desde el cuadrado superior o el angulo.",
      },
      {
        id: "side-reduction",
        label: "Reduccion por lado",
        value: formatMm(stats.sideReduction),
        help: "Diferencia radial por lado entre el cuadrado inferior y el superior: (inferior - superior) / 2.",
      },
      {
        id: "taper-angle",
        label: "Angulo de conicidad",
        value: `${roundMm(stats.taperAngle)} grados`,
        help: "Inclinacion lateral de la pieza respecto al eje vertical, derivada de la reduccion y la altura.",
      },
      {
        id: "height",
        label: "Altura",
        value: formatMm(stats.height),
        help: "Distancia vertical total de la pieza entre la base inferior y la cara superior.",
      },
    ];
  }, [isStraight, stats]);
  const [selectedId, setSelectedId] = useState(cards[0]?.id ?? "");
  const selectedHelp = cards.find((card) => card.id === selectedId) ?? cards[0];

  return (
    <>
      <div className="stats-grid">
        {cards.map((card) => (
          <ResultCard
            id={card.id}
            key={card.id}
            label={card.label}
            value={card.value}
            isSelected={selectedHelp.id === card.id}
            onSelect={setSelectedId}
          />
        ))}
      </div>
      <div className="stats-help" aria-live="polite">
        <strong>{selectedHelp.label}</strong>
        <p>{selectedHelp.help}</p>
      </div>
    </>
  );
}

function formatMm(value: number) {
  return `${roundMm(value)} mm`;
}
