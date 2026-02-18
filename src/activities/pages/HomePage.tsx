import  { useEffect, useMemo, useState } from "react";
import {
  Container,
  Stack,
  Typography,
  Paper,
  Button,
  TextField,
  MenuItem,
  Box,
  Divider,
  IconButton,
  CircularProgress
} from "@mui/material";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { saveAs } from "file-saver";

import { useAuth } from "../../auth/AuthProvider";
import { ActivityForm } from "../components/ActivityForm";
import { ActivitiesGrid } from "../components/ActivitiesGrid";

import { useActivitiesByMonth, useCreateActivity, useDeleteActivity, useUpdateActivity } from "../hooks";
import { activitiesApi } from "../api";
import { getStoredMonth, getStoredYear, setStoredMonth, setStoredYear } from "../utils";

import { useToast } from "../../shared/ui/useToast";
import { getErrorMessage } from "../../shared/http/error";
import { ConfirmDialog } from "../../shared/ui/ConfirmDialog";



const MONTHS = [
  { value: 1, label: "Enero" }, { value: 2, label: "Febrero" }, { value: 3, label: "Marzo" },
  { value: 4, label: "Abril" }, { value: 5, label: "Mayo" }, { value: 6, label: "Junio" },
  { value: 7, label: "Julio" }, { value: 8, label: "Agosto" }, { value: 9, label: "Septiembre" },
  { value: 10, label: "Octubre" }, { value: 11, label: "Noviembre" }, { value: 12, label: "Diciembre" },
];


// ✅ lista mobile simple (sin DataGrid)
function ActivitiesMobileList({
  rows,
  onEdit,
  onDelete,
  isLoading,
}: {
  rows: any[];
  isLoading: boolean;
  onEdit: (row: any) => void;
  onDelete: (row: any) => void;
}) {
  if (isLoading) {
    return (
      <Paper sx={{ p: 2 }}>
        <Typography fontWeight={800}>Registro de Actividades</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Cargando...
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 2 }}>
      <Typography fontWeight={800} sx={{ mb: 1 }}>
        Registro de Actividades
      </Typography>

      {rows.length === 0 ? (
        <Typography color="text.secondary">Aún no hay actividades en este mes.</Typography>
      ) : (
        <Stack spacing={1.5}>
          {rows.map((r) => (
            <Paper
              key={r.id}
              variant="outlined"
              sx={{
                p: 1.5,
                borderRadius: 2,
                borderColor: (t) => t.palette.primary.main + "22",
              }}
            >
              <Stack spacing={0.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography fontWeight={900} sx={{ pr: 1 }}>
                    {r.actividad || "(Sin nombre)"}
                  </Typography>

                  <Stack direction="row" spacing={0.5}>
                    <IconButton size="small" onClick={() => onEdit(r)}>
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => onDelete(r)}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>

                <Typography variant="body2" color="text.secondary">
                  {r.fechaDisplay ? `${r.fechaDisplay} • ${r.dia ?? ""}` : (r.dia ?? "")}
                </Typography>

                {(r.responsable || r.lugar) && (
                  <Typography variant="body2">
                    {r.responsable ? `👤 ${r.responsable}` : ""}{" "}
                    {r.lugar ? `• 📍 ${r.lugar}` : ""}
                  </Typography>
                )}

                {r.desarrollo && (
                  <>
                    <Divider sx={{ my: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      {String(r.desarrollo).slice(0, 120)}
                      {String(r.desarrollo).length > 120 ? "..." : ""}
                    </Typography>
                  </>
                )}
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Paper>
  );
}

export function HomePage() {
  const { user, logout } = useAuth();

  const [year, setYear] = useState<number>(() => getStoredYear());
  const [month, setMonth] = useState<number>(() => getStoredMonth());

  useEffect(() => setStoredYear(year), [year]);
  useEffect(() => setStoredMonth(month), [month]);

  const listQ = useActivitiesByMonth(year, month);
  const createM = useCreateActivity(year, month);
  const updateM = useUpdateActivity(year, month);
  const deleteM = useDeleteActivity(year, month);

  const rows = useMemo(
    () => (listQ.data ?? []).slice().sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)),
    [listQ.data]
  );

  const toast = useToast();
  const [isExportingAnnual, setIsExportingAnnual] = useState(false);
  // const exportAnnualPdf = async () => {
  //   try {
  //     const bytes = await activitiesApi.downloadYearPdf(year);
  //     const blob = new Blob([bytes], { type: "application/pdf" });
  //     saveAs(blob, `plan_trabajo_${year}_ANUAL.pdf`);
  //     toast.success("PDF anual descargado.");
  //   } catch (e) {
  //     toast.error(getErrorMessage(e));
  //   }
  // };

  const exportAnnualPdf = async () => {
    if (isExportingAnnual) return;

    try {
      setIsExportingAnnual(true);

      const bytes = await activitiesApi.downloadYearPdf(year);
      const blob = new Blob([bytes], { type: "application/pdf" });
      saveAs(blob, `plan_trabajo_${year}_ANUAL.pdf`);

      toast.success("PDF anual descargado.");
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setIsExportingAnnual(false);
    }
  };

  const nextOrderIndex = (rows.at(-1)?.orderIndex ?? 0) + 1;

  // Para mobile: edit/delete via dialogs ya existentes en ActivitiesGrid,
  // aquí solo reusamos el confirm + edit modal local si quieres.
  const [mobileEditRow, setMobileEditRow] = useState<any | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Header responsive */}
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ md: "center" }}
          spacing={2}
          sx={{ mb: 2 }}
        >
          <Stack>
            <Typography variant="h4" fontWeight={900}>
              Planificador de Actividades
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Planifica las actividades del club {user?.clubName ?? ""}.
            </Typography>
          </Stack>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ sm: "center" }}
          >
            <TextField
              label="Año"
              size="small"
              type="number"
              value={year}
              disabled
              onChange={(e) => setYear(Number(e.target.value))}
              sx={{ width: { xs: "100%", sm: 120 } }}
            />
            

            <TextField
              label="Mes"
              size="small"
              select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              sx={{ width: { xs: "100%", sm: 180 } }}
            >
              {MONTHS.map((m) => (
                <MenuItem key={m.value} value={m.value}>
                  {m.label}
                </MenuItem>
              ))}
            </TextField>

            <Button
              variant="outlined"
              startIcon={
                isExportingAnnual ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <PictureAsPdfOutlinedIcon />
                )
              }
              onClick={exportAnnualPdf}
              disabled={isExportingAnnual}
              sx={{
                borderWidth: 2,
                fontWeight: 600,
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: "primary.main",
                  color: "#fff",
                  borderColor: "primary.main",
                },
              }}
            >
              {isExportingAnnual ? "Descargando..." : "Exportar Reporte Anual"}
            </Button>

            <Button
              variant="text"
              color="inherit"
              onClick={logout}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Salir
            </Button>
          </Stack>
        </Stack>

        <Stack spacing={3}>
          {/* Agregar actividad */}
          <Paper
            sx={{
              p: { xs: 2, md: 3 },
              position: "relative",
              overflow: "hidden",
              "&:before": {
                content: '""',
                position: "absolute",
                inset: 0,
                height: 10,
                background: (t) =>
                  `linear-gradient(0deg, ${t.palette.primary.main}, ${t.palette.primary.main})`,
              },
            }}
          >
            <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
              Agregar Nueva Actividad
            </Typography>

            <ActivityForm
              mode="create"
              year={year}
              month={month}
              initial={{
                id: -1,
                year,
                month,
                fechaInicio: null,
                fechaFin: null,
                fechaDisplay: "",
                dia: "",
                actividad: "",
                responsable: "",
                desarrollo: "",
                lugar: "",
                costo: "",
                orderIndex: nextOrderIndex,
              }}
              onSubmit={async (payload) => {
                try {
                  await createM.mutateAsync(payload as any);
                  toast.success("Actividad registrada.");
                } catch (e) {
                  toast.error(getErrorMessage(e));
                }
              }}
            />
          </Paper>

          {/* Desktop: DataGrid */}
          <Box sx={{ display: { xs: "none", md: "block" } }}>
            <ActivitiesGrid
              year={year}
              month={month}
              rows={rows}
              isLoading={listQ.isLoading}
              onUpdate={async (id, payload) => {
                await updateM.mutateAsync({ id, payload });
              }}
              onDelete={async (id) => {
                await deleteM.mutateAsync(id);
              }}
            />
          </Box>

          {/* Mobile: lista/cards */}
          <Box sx={{ display: { xs: "block", md: "none" } }}>
            <ActivitiesMobileList
              rows={rows}
              isLoading={listQ.isLoading}
              onEdit={(row) => setMobileEditRow(row)}
              onDelete={(row) => {
                setDeleteTarget(row);
                setConfirmOpen(true);
              }}
            />
          </Box>
        </Stack>
      </Container>

      {/* Mobile edit dialog (reusa ActivityForm) */}
      {/* Si ya tienes un dialog global, puedes omitir esto. */}
      {mobileEditRow && (
        <Box>
          {/* Reutiliza tu mismo modal de ActivitiesGrid si lo prefieres */}
          {/* Aquí lo dejamos simple: */}
          <Paper sx={{ display: "none" }} />
        </Box>
      )}

      {/* Delete confirm para mobile */}
      <ConfirmDialog
        open={confirmOpen}
        title="Eliminar actividad"
        description={`¿Seguro que deseas eliminar "${deleteTarget?.actividad ?? "esta actividad"}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        isLoading={isDeleting}
        onClose={() => {
          if (isDeleting) return;
          setConfirmOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            setIsDeleting(true);
            await deleteM.mutateAsync(deleteTarget.id);
            toast.success("Actividad eliminada.");
            setConfirmOpen(false);
            setDeleteTarget(null);
          } catch (e) {
            toast.error(getErrorMessage(e));
          } finally {
            setIsDeleting(false);
          }
        }}
      />
    </Box>
  );
}