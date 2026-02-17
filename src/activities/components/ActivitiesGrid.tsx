import   { useMemo, useState } from "react";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import {
    Paper,
    Stack,
    Typography,
    TextField,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    CircularProgress,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import { saveAs } from "file-saver";

import type { ActivityResponse, ActivityUpdateRequest } from "../../shared/types/activity";
import { activitiesApi } from "../api";
import { ActivityForm } from "./ActivityForm";
import { ConfirmDialog } from "../../shared/ui/ConfirmDialog";
import { useToast } from "../../shared/ui/useToast";
import { getErrorMessage } from "../../shared/http/error";

export function ActivitiesGrid({
    year,
    month,
    rows,
    isLoading,
    onUpdate,
    onDelete,
}: {
    year: number;
    month: number;
    rows: ActivityResponse[];
    isLoading: boolean;
    onUpdate: (id: number, payload: ActivityUpdateRequest) => Promise<void>;
    onDelete: (id: number) => Promise<void>;
}) {
    const toast = useToast();

    const [filter, setFilter] = useState("");
    const [editRow, setEditRow] = useState<ActivityResponse | null>(null);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<ActivityResponse | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const [isExportingMonth, setIsExportingMonth] = useState(false);

    const filtered = useMemo(() => {
        const q = filter.trim().toLowerCase();
        if (!q) return rows;
        return rows.filter((r) => {
            const blob = [
                r.fechaDisplay,
                r.dia,
                r.actividad,
                r.responsable,
                r.desarrollo,
                r.lugar,
                r.costo?.toString?.(),
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
            return blob.includes(q);
        });
    }, [rows, filter]);

    const hasFilter = filter.trim().length > 0;
    const showNoResults = hasFilter && filtered.length === 0;

    const cols = useMemo<GridColDef<ActivityResponse>[]>(() => {
        return [
            { field: "fechaDisplay", headerName: "FECHA", flex: 1, minWidth: 140 },
            { field: "dia", headerName: "DÍA", flex: 0.8, minWidth: 110 },
            { field: "actividad", headerName: "ACTIVIDAD", flex: 1.4, minWidth: 220 },
            { field: "responsable", headerName: "RESPONSABLE", flex: 1.1, minWidth: 180 },
            {
                field: "desarrollo",
                headerName: "DESCRIPCIÓN",
                flex: 1.4,
                minWidth: 240,
                valueGetter: (_v, row) => row.desarrollo ?? "",
            },
            { field: "lugar", headerName: "LUGAR", flex: 1.1, minWidth: 180 },
            {
                field: "costo",
                headerName: "COSTO",
                flex: 0.6,
                minWidth: 110,
                valueGetter: (_v, row) => (row.costo == null ? "" : row.costo.toString()),
            },
            {
                field: "actions",
                headerName: "",
                sortable: false,
                filterable: false,
                width: 120,
                renderCell: (params) => (
                    <Stack direction="row" spacing={1}>
                        <IconButton size="small" onClick={() => setEditRow(params.row)}>
                            <EditOutlinedIcon fontSize="small" />
                        </IconButton>

                        <IconButton
                            size="small"
                            onClick={() => {
                                setDeleteTarget(params.row);
                                setConfirmOpen(true);
                            }}
                        >
                            <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                    </Stack>
                ),
            },
        ];
    }, []);

    const exportMonthlyPdf = async () => {
        if (isExportingMonth) return;
        try {
            setIsExportingMonth(true);

            const bytes = await activitiesApi.downloadMonthPdf(year, month);
            const blob = new Blob([bytes], { type: "application/pdf" });
            saveAs(blob, `plan_trabajo_${year}_${String(month).padStart(2, "0")}.pdf`);

            toast.success("PDF mensual descargado.");
        } catch (e) {
            toast.error(getErrorMessage(e));
        } finally {
            setIsExportingMonth(false);
        }
    };

    return (
        <Paper sx={{ p: 3, borderLeft: (t) => `6px solid ${t.palette.primary.main}` }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Stack>
                    <Typography variant="h6" fontWeight={800}>
                        Registro de Actividades
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Mostrando {filtered.length} de {rows.length} actividades
                    </Typography>
                </Stack>

                <Stack direction="row" spacing={2} alignItems="center">
                    <Button
                        variant="outlined"
                        startIcon={
                            isExportingMonth ? (
                                <CircularProgress size={18} color="inherit" />
                            ) : (
                                <PictureAsPdfOutlinedIcon />
                            )
                        }
                        onClick={exportMonthlyPdf}
                        disabled={isExportingMonth}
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
                        {isExportingMonth ? "Descargando..." : "Exportar Reporte Mensual"}
                    </Button>

                    <TextField
                        size="small"
                        placeholder="Filtrar actividades..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                </Stack>
            </Stack>

            <div style={{ height: 420, width: "100%" }}>
                <DataGrid
                    rows={filtered}
                    columns={cols}
                    loading={isLoading}
                    getRowId={(r) => r.id}
                    pageSizeOptions={[5, 10, 20]}
                    initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
                    disableRowSelectionOnClick
                    sx={{
                        borderRadius: 3,
                        borderColor: (t) => t.palette.primary.main + "22",
                        "& .MuiDataGrid-columnHeaders": {
                            backgroundColor: (t) => t.palette.primary.main + "10",
                            borderTopLeftRadius: 12,
                            borderTopRightRadius: 12,
                        },
                        "& .MuiDataGrid-row:hover": {
                            backgroundColor: (t) => t.palette.primary.main + "08",
                        },
                    }}
                    localeText={{
                        paginationRowsPerPage: "Filas por página:",

                    }}
                    // ✅ IMPORTANTE: solo NO ROWS overlay, porque tu filtro es externo
                    slots={{
                        noRowsOverlay: () => (
                            <Stack
                                alignItems="center"
                                justifyContent="center"
                                sx={{ height: "100%", textAlign: "center", opacity: 0.75, px: 2 }}
                            >
                                <Typography variant="h6" fontWeight={800}>
                                    {showNoResults ? "No se encontraron coincidencias" : "Este mes aún no tiene actividades"}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {showNoResults
                                        ? "Intenta ajustar el texto del filtro o limpiar la búsqueda."
                                        : "Registra la primera actividad usando el formulario superior."}
                                </Typography>
                            </Stack>
                        ),
                    }}
                />
            </div>

            {/* EDIT DIALOG */}
            <Dialog open={!!editRow} onClose={() => setEditRow(null)} maxWidth="md" fullWidth>
                <DialogTitle fontWeight={900} marginY={1}>Editar Actividad</DialogTitle>
                <DialogContent sx={{ mt: 1, pt: 2 }}>
                    <ActivityForm
                        mode="edit"
                        year={year}
                        month={month}
                        initial={editRow}
                        onCancel={() => setEditRow(null)}
                        onSubmit={async (payload) => {
                            if (!editRow) return;
                            try {
                                await onUpdate(editRow.id, payload as ActivityUpdateRequest);
                                toast.success("Actividad actualizada.");
                                setEditRow(null);
                            } catch (e) {
                                toast.error(getErrorMessage(e));
                            }
                        }}
                    />
                </DialogContent>
            </Dialog>

            {/* DELETE CONFIRM */}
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
                        await onDelete(deleteTarget.id);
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
        </Paper>
    );
}