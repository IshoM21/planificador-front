import { useEffect, useMemo } from "react";
import { Button, Stack, TextField } from "@mui/material";
import Grid from "@mui/material/Grid";
import { useForm, type Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type {
  ActivityCreateRequest,
  ActivityResponse,
  ActivityUpdateRequest,
} from "../../shared/types/activity";

function normalizeDate(v?: string | null) {
  return v ?? "";
}

function yyyyMm01(year: number, month: number) {
  const mm = String(month).padStart(2, "0");
  return `${year}-${mm}-01`;
}

// ✅ abreviaturas ES (Dom..Sáb) basadas en YYYY-MM-DD
function weekdayAbbrevEs(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Dom
  const map = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  return map[dow] ?? "";
}

function buildSchema(year: number) {
  const yearPrefix = `${year}-`;

  return z
    .object({
      actividad: z
        .string()
        .trim()
        .min(3, "La actividad es obligatoria (mínimo 3 caracteres).")
        .max(120, "Máximo 120 caracteres."),

      fechaInicio: z.string().optional().or(z.literal("")),
      fechaFin: z.string().optional().or(z.literal("")),

      responsable: z
        .string()
        .trim()
        .min(3, "El responsable es obligatorio.")
        .max(120, "Máximo 120 caracteres."),

      lugar: z.string().trim().max(120, "Máximo 120 caracteres.").optional().or(z.literal("")),

      costo: z
        .string()
        .optional()
        .or(z.literal(""))
        .refine((v) => {
          if (!v || v.trim() === "") return true;
          return !Number.isNaN(Number(v));
        }, "Costo debe ser un número válido."),

      // ✅ orderIndex ya no se captura en UI. Lo controlamos en submit (siempre 1).
      dia: z.string().trim().max(20, "Máximo 20 caracteres.").optional().or(z.literal("")),
      desarrollo: z.string().trim().optional().or(z.literal("")),
    })
    .superRefine((v, ctx) => {
      const fi = v.fechaInicio?.trim() || "";
      const ff = v.fechaFin?.trim() || "";

      // reglas de consistencia inicio/fin
      if (ff && !fi) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fechaInicio"],
          message: "Si capturas fecha fin, también captura fecha inicio.",
        });
      }

      if (fi && ff && ff < fi) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fechaFin"],
          message: "La fecha fin no puede ser menor que la fecha inicio.",
        });
      }

      // ✅ BLOQUEO DE AÑO: si capturan fecha, debe ser del mismo año del plan
      if (fi && !fi.startsWith(yearPrefix)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fechaInicio"],
          message: `La fecha inicio debe pertenecer al año ${year}.`,
        });
      }

      if (ff && !ff.startsWith(yearPrefix)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fechaFin"],
          message: `La fecha fin debe pertenecer al año ${year}.`,
        });
      }
    });
}

type Form = z.infer<ReturnType<typeof buildSchema>>;

export function ActivityForm({
  mode,
  year,
  month,
  initial,
  onCancel,
  onSubmit,
}: {
  mode: "create" | "edit";
  year: number;
  month: number;
  initial?: ActivityResponse | null;
  onCancel?: () => void;
  onSubmit: (payload: ActivityCreateRequest | ActivityUpdateRequest) => Promise<void>;
}) {
  const schema = useMemo(() => buildSchema(year), [year]);

  // límites para bloquear año en inputs date
  const minDate = `${year}-01-01`;
  const maxDate = `${year}-12-31`;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    getValues,
    formState: { errors, isSubmitting, isValid },
  } = useForm<Form>({
    resolver: zodResolver(schema) as unknown as Resolver<Form>,
    mode: "onChange",
    defaultValues: {
      actividad: initial?.actividad ?? "",
      fechaInicio: mode === "create" ? yyyyMm01(year, month) : normalizeDate(initial?.fechaInicio),
      fechaFin: normalizeDate(initial?.fechaFin),
      responsable: initial?.responsable ?? "",
      lugar: initial?.lugar ?? "",
      costo: initial?.costo?.toString?.() ?? "0",
      dia: initial?.dia ?? "",
      desarrollo: initial?.desarrollo ?? "",
    },
  });

  // ✅ Solo resetea por initial cuando estás editando.
  useEffect(() => {
    if (mode !== "edit") return;

    reset({
      actividad: initial?.actividad ?? "",
      fechaInicio: normalizeDate(initial?.fechaInicio),
      fechaFin: normalizeDate(initial?.fechaFin),
      responsable: initial?.responsable ?? "",
      lugar: initial?.lugar ?? "",
      costo: initial?.costo?.toString?.() ?? "0",
      dia: initial?.dia ?? "",
      desarrollo: initial?.desarrollo ?? "",
    });
  }, [mode, initial, reset]);

  // ✅ Al cambiar year/month, FORZA fechaInicio en create aunque no haya registros.
  useEffect(() => {
    if (mode !== "create") return;

    const current = getValues(); // conserva lo que el usuario ya escribió
    const nextFechaInicio = yyyyMm01(year, month);

    reset(
      {
        ...current,
        fechaInicio: nextFechaInicio,
        fechaFin: "", // recomendado: limpia fin al cambiar mes
        costo: current.costo && current.costo.trim() !== "" ? current.costo : "0",
      },
      { keepDirty: true, keepTouched: true }
    );

    // setea día a partir de fechaInicio
    const d1 = weekdayAbbrevEs(nextFechaInicio);
    setValue("dia", d1, { shouldValidate: true });
  }, [mode, year, month, reset, getValues, setValue]);

  // ✅ Día como periodo: Lun o Lun-Sáb
  const fechaInicio = watch("fechaInicio");
  const fechaFin = watch("fechaFin");

  useEffect(() => {
    const fi = (fechaInicio ?? "").trim();
    const ff = (fechaFin ?? "").trim();

    if (!fi) {
      setValue("dia", "", { shouldValidate: true });
      return;
    }

    const start = weekdayAbbrevEs(fi);

    if (!ff) {
      setValue("dia", start, { shouldValidate: true });
      return;
    }

    const end = weekdayAbbrevEs(ff);
    const range = end && end !== start ? `${start}-${end}` : start;

    setValue("dia", range, { shouldValidate: true });
  }, [fechaInicio, fechaFin, setValue]);

  const submit = async (v: Form) => {
    const base = {
      fechaInicio: v.fechaInicio ? v.fechaInicio : null,
      fechaFin: v.fechaFin ? v.fechaFin : null,
      dia: v.dia ? v.dia : null,
      actividad: v.actividad ? v.actividad : null,
      responsable: v.responsable ? v.responsable : null,
      desarrollo: v.desarrollo ? v.desarrollo : null,
      lugar: v.lugar ? v.lugar : null,
      costo: v.costo && v.costo.trim() !== "" ? v.costo : "0",
      orderIndex: 1 as const, // ✅ SIEMPRE 1
    };

    if (mode === "create") {
      const payload: ActivityCreateRequest = { year, month, ...base, orderIndex: 1 };
      await onSubmit(payload);

      // Limpieza, conservando el mes actual
      const nextFechaInicio = yyyyMm01(year, month);
      reset({
        ...v,
        actividad: "",
        responsable: "",
        lugar: "",
        costo: "0",
        desarrollo: "",
        fechaInicio: nextFechaInicio,
        fechaFin: "",
      });

      const d1 = weekdayAbbrevEs(nextFechaInicio);
      setValue("dia", d1, { shouldValidate: true });
    } else {
      // ✅ update también manda 1 (como pediste)
      const payload: ActivityUpdateRequest = { ...base, orderIndex: 1 };
      await onSubmit(payload);
    }
  };

  const diaValue = watch("dia") ?? "";

  return (
    <Stack spacing={2} component="form" onSubmit={handleSubmit(submit)}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            label="Nombre de la Actividad"
            placeholder="Ej: Campamento 2026"
            {...register("actividad")}
            error={!!errors.actividad}
            helperText={errors.actividad?.message}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Fecha Inicio"
            type="date"
            InputLabelProps={{ shrink: true }}
            inputProps={{ min: minDate, max: maxDate }}
            {...register("fechaInicio")}
            error={!!errors.fechaInicio}
            helperText={errors.fechaInicio?.message}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Fecha Fin"
            type="date"
            InputLabelProps={{ shrink: true }}
            inputProps={{ min: minDate, max: maxDate }}
            {...register("fechaFin")}
            error={!!errors.fechaFin}
            helperText={errors.fechaFin?.message}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Encargado"
            placeholder="Nombre del responsable"
            {...register("responsable")}
            error={!!errors.responsable}
            helperText={errors.responsable?.message}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Lugar"
            placeholder="Ubicación del evento"
            {...register("lugar")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Costo"
            placeholder="0.00"
            {...register("costo")}
            error={!!errors.costo}
            helperText={errors.costo?.message}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Día"
            value={diaValue}
            disabled
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            label="Descripción / Desarrollo"
            multiline
            minRows={4}
            placeholder="Detalles de la planificación, objetivos y actividades programadas..."
            {...register("desarrollo")}
          />
        </Grid>
      </Grid>

      <Stack direction="row" justifyContent="flex-end" spacing={2}>
        <Button variant="outlined" onClick={() => (onCancel ? onCancel() : reset())}>
          {mode === "edit" ? "Cancelar" : "Limpiar"}
        </Button>
        <Button type="submit" variant="contained" disabled={isSubmitting || !isValid}>
          {mode === "edit" ? "Guardar Cambios" : "Registrar Actividad"}
        </Button>
      </Stack>
    </Stack>
  );
}