import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Ruler } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import { getWedgeStats, roundMm } from "../lib/geometry";
import { exportWedgeProfileSvg } from "../lib/svg";
import { wedgeFormSchema, type WedgeFormValues } from "../lib/validation";
import { usePrismStore } from "../store/prismStore";
import type { WedgeParameters } from "../types/geometry";
import { ParameterSection } from "./ParameterSection";

interface WedgeSetupProps {
  angle: number;
}

export function WedgeSetup({ angle }: WedgeSetupProps) {
  const wedge = usePrismStore((state) => state.wedge);
  const setWedge = usePrismStore((state) => state.setWedge);
  const form = useForm<WedgeFormValues>({
    resolver: zodResolver(wedgeFormSchema),
    mode: "onChange",
    defaultValues: wedge,
  });
  const values = useWatch({ control: form.control });
  const parsed = wedgeFormSchema.safeParse(values);
  const liveWedge = (parsed.success ? parsed.data : wedge) as WedgeParameters;
  const stats = getWedgeStats(liveWedge, angle);
  const errors = form.formState.errors;

  useEffect(() => {
    if (!areWedgesEqual(wedge, form.getValues())) {
      form.reset(wedge);
    }
  }, [form, wedge]);

  useEffect(() => {
    const result = wedgeFormSchema.safeParse(values);

    if (result.success && !areWedgesEqual(result.data, wedge)) {
      setWedge(result.data);
    }
  }, [setWedge, values, wedge]);

  return (
    <ParameterSection title="Cuña para jig">
      <div className="wedge-input-grid">
        <WedgeNumberField
          icon={<Ruler size={15} />}
          label="Largo de cuña"
          registration={form.register("length", { valueAsNumber: true })}
          error={errors.length?.message}
          suffix="mm"
        />
        <WedgeNumberField
          icon={<Ruler size={15} />}
          label="Ancho de cuña"
          registration={form.register("width", { valueAsNumber: true })}
          error={errors.width?.message}
          suffix="mm"
        />
        <WedgeNumberField
          icon={<Ruler size={15} />}
          label="Espesor minimo"
          registration={form.register("minThickness", { valueAsNumber: true })}
          error={errors.minThickness?.message}
          suffix="mm"
        />
      </div>

      <div className="wedge-output-grid">
        <WedgeValue label="Diferencia" value={`${roundMm(stats.thicknessDelta)} mm`} />
        <WedgeValue label="Espesor maximo" value={`${roundMm(stats.maxThickness)} mm`} />
        <WedgeValue label="Angulo lateral" value={`${roundMm(stats.angle)} deg`} />
      </div>

      <p className="wedge-note">
        Cuña lateral atornillada entre el tope del jig y el prisma octogonal. No modifica la pieza;
        define el angulo de apoyo para el corte en sierra.
      </p>

      <button className="wedge-export-button" type="button" onClick={() => exportWedgeProfileSvg(stats)}>
        <Download size={15} />
        Exportar SVG de cuña
      </button>
    </ParameterSection>
  );
}

interface WedgeNumberFieldProps {
  label: string;
  suffix: string;
  error?: string;
  icon: ReactNode;
  registration: UseFormRegisterReturn;
}

function WedgeNumberField({ label, suffix, error, icon, registration }: WedgeNumberFieldProps) {
  return (
    <label className={`number-field wedge-field ${error ? "has-error" : ""}`}>
      <span className="field-label">
        {icon}
        {label}
      </span>
      <span className="input-shell">
        <input type="number" min="0" step="1" {...registration} />
        <span>{suffix}</span>
      </span>
      {error ? <small>{error}</small> : null}
    </label>
  );
}

function WedgeValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="wedge-value">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function areWedgesEqual(left: Partial<WedgeParameters>, right: Partial<WedgeParameters>) {
  return (
    Number(left.length) === Number(right.length) &&
    Number(left.width) === Number(right.width) &&
    Number(left.minThickness) === Number(right.minThickness)
  );
}
