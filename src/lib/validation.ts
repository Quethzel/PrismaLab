import { z } from "zod";
import { getMaxTaperAngle, resolveTopSide } from "./geometry";

const positiveMm = z.coerce
  .number({
    invalid_type_error: "Ingresa un valor numerico.",
  })
  .finite("Ingresa un valor valido.")
  .positive("Debe ser mayor que cero.");

export const prismFormSchema = z
  .object({
    kind: z.enum(["straight", "tapered"]),
    bottomSide: positiveMm,
    height: positiveMm,
    topSide: positiveMm,
    taperAngle: z.coerce
      .number()
      .finite("Ingresa un angulo valido.")
      .min(0, "El angulo no puede ser negativo."),
    taperMode: z.enum(["topSide", "angle"]),
  })
  .superRefine((values, context) => {
    if (values.kind !== "tapered") {
      return;
    }

    if (values.taperMode === "topSide" && values.topSide > values.bottomSide) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["topSide"],
        message: "La cara superior no puede ser mayor que la inferior.",
      });
    }

    if (values.taperMode === "angle") {
      const maxAngle = getMaxTaperAngle(values.bottomSide, values.height);
      const topSide = resolveTopSide(values);

      if (values.taperAngle >= maxAngle) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["taperAngle"],
          message: `El angulo debe ser menor a ${maxAngle.toFixed(1)} grados.`,
        });
      }

      if (topSide <= 0) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["taperAngle"],
          message: "Ese angulo cierra la pieza antes de llegar a la altura indicada.",
        });
      }
    }
  });

export type PrismFormValues = z.infer<typeof prismFormSchema>;

export const wedgeFormSchema = z.object({
  length: positiveMm,
  width: positiveMm,
  minThickness: positiveMm,
});

export type WedgeFormValues = z.infer<typeof wedgeFormSchema>;
