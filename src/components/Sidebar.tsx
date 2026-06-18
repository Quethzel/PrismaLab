import { zodResolver } from "@hookform/resolvers/zod";
import { Ruler, SlidersHorizontal } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import { getGeometryStats, resolveTaperAngle } from "../lib/geometry";
import { prismFormSchema, type PrismFormValues } from "../lib/validation";
import { usePrismStore } from "../store/prismStore";
import type { PrismParameters } from "../types/geometry";
import { ExportButton } from "./ExportButton";
import { GeometryStats } from "./GeometryStats";
import { ParameterSection } from "./ParameterSection";
import { WedgeSetup } from "./WedgeSetup";

interface SidebarProps {
  onExport: () => void;
  isExporting: boolean;
}

export function Sidebar({ onExport, isExporting }: SidebarProps) {
  const parameters = usePrismStore((state) => state.parameters);
  const setParameters = usePrismStore((state) => state.setParameters);
  const form = useForm<PrismFormValues>({
    resolver: zodResolver(prismFormSchema),
    mode: "onChange",
    defaultValues: parameters,
  });
  const values = useWatch({ control: form.control });
  const watchedKind = values.kind ?? parameters.kind;
  const watchedMode = values.taperMode ?? parameters.taperMode;
  const parsed = prismFormSchema.safeParse(values);
  const liveParameters = (parsed.success ? parsed.data : parameters) as PrismParameters;
  const stats = getGeometryStats(liveParameters);

  useEffect(() => {
    if (!areParametersEqual(parameters, form.getValues())) {
      form.reset(parameters);
    }
  }, [form, parameters]);

  useEffect(() => {
    const result = prismFormSchema.safeParse(values);

    if (result.success && !areParametersEqual(result.data, parameters)) {
      setParameters(result.data);
    }
  }, [parameters, setParameters, values]);

  const errors = form.formState.errors;

  function switchToTopSideMode() {
    form.setValue("taperMode", "topSide", { shouldValidate: true });
  }

  function switchToAngleMode() {
    const currentValues = form.getValues();
    const nextAngle = Number(resolveTaperAngle({ ...currentValues, taperMode: "topSide" }).toFixed(2));

    form.setValue("taperAngle", nextAngle, {
      shouldValidate: false,
      shouldDirty: false,
    });
    form.setValue("taperMode", "angle", { shouldValidate: true });
  }

  return (
    <aside className="sidebar">
      <ParameterSection title="Tipo de pieza">
        <div className="segmented-control">
          <button
            type="button"
            className={watchedKind === "straight" ? "active" : ""}
            onClick={() => form.setValue("kind", "straight", { shouldValidate: true })}
          >
            Recto
          </button>
          <button
            type="button"
            className={watchedKind === "tapered" ? "active" : ""}
            onClick={() => form.setValue("kind", "tapered", { shouldValidate: true })}
          >
            Troncoconico
          </button>
        </div>
      </ParameterSection>

      <ParameterSection title="Parametros base">
        <NumberField
          icon={<Ruler size={15} />}
          label={watchedKind === "straight" ? "Lado del cuadrado inicial" : "Lado del cuadrado inferior"}
          registration={form.register("bottomSide", { valueAsNumber: true })}
          error={errors.bottomSide?.message}
          suffix="mm"
        />
        <NumberField
          icon={<Ruler size={15} />}
          label="Altura"
          registration={form.register("height", { valueAsNumber: true })}
          error={errors.height?.message}
          suffix="mm"
        />
      </ParameterSection>

      {watchedKind === "tapered" ? (
        <ParameterSection title="Conicidad">
          <div className="mode-row" aria-label="Modo de conicidad">
            <button
              type="button"
              className={watchedMode === "topSide" ? "active" : ""}
              onClick={switchToTopSideMode}
            >
              Lado superior
            </button>
            <button
              type="button"
              className={watchedMode === "angle" ? "active" : ""}
              onClick={switchToAngleMode}
            >
              Angulo lateral
            </button>
          </div>

          {watchedMode === "topSide" ? (
            <NumberField
              icon={<SlidersHorizontal size={15} />}
              label="Lado del cuadrado superior"
              registration={form.register("topSide", { valueAsNumber: true })}
              error={errors.topSide?.message}
              suffix="mm"
            />
          ) : (
            <NumberField
              icon={<SlidersHorizontal size={15} />}
              label="Angulo de conicidad"
              registration={form.register("taperAngle", { valueAsNumber: true })}
              error={errors.taperAngle?.message}
              suffix="deg"
              step={0.1}
            />
          )}
        </ParameterSection>
      ) : null}

      <ParameterSection title="Resultados geometricos">
        <GeometryStats stats={stats} />
      </ParameterSection>

      {watchedKind === "tapered" ? <WedgeSetup angle={stats.taperAngle} /> : null}

      <div className="sidebar-footer">
        <ExportButton onExport={onExport} isExporting={isExporting} />
        <p>Guardado local automatico activo</p>
      </div>
    </aside>
  );
}

interface NumberFieldProps {
  label: string;
  suffix: string;
  error?: string;
  icon: ReactNode;
  registration: UseFormRegisterReturn;
  step?: number;
}

function NumberField({ label, suffix, error, icon, registration, step = 1 }: NumberFieldProps) {
  return (
    <label className={`number-field ${error ? "has-error" : ""}`}>
      <span className="field-label">
        {icon}
        {label}
      </span>
      <span className="input-shell">
        <input type="number" min="0" step={step} {...registration} />
        <span>{suffix}</span>
      </span>
      {error ? <small>{error}</small> : null}
    </label>
  );
}

function areParametersEqual(left: Partial<PrismParameters>, right: Partial<PrismParameters>) {
  return (
    left.kind === right.kind &&
    left.taperMode === right.taperMode &&
    Number(left.bottomSide) === Number(right.bottomSide) &&
    Number(left.height) === Number(right.height) &&
    Number(left.topSide) === Number(right.topSide) &&
    Number(left.taperAngle) === Number(right.taperAngle)
  );
}
