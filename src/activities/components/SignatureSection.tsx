import React, { useEffect, useMemo, useState } from "react";
import { Paper, Stack, Typography, TextField } from "@mui/material";
import Grid from "@mui/material/Grid";

type Sig = { name: string; role: string };

function loadSigs(): { count: number; sigs: Sig[] } {
  const countRaw = localStorage.getItem("sigCount");
  const sigRaw = localStorage.getItem("sigs");
  const count = countRaw ? Number(countRaw) : 4;

  let sigs: Sig[] = [];
  try {
    sigs = sigRaw ? (JSON.parse(sigRaw) as Sig[]) : [];
  } catch {
    sigs = [];
  }

  const safeCount = Number.isFinite(count) ? Math.min(Math.max(count, 1), 8) : 4;

  const normalized = Array.from({ length: safeCount }, (_, i) => sigs[i] ?? { name: "", role: "" });
  return { count: safeCount, sigs: normalized };
}

function saveSigs(count: number, sigs: Sig[]) {
  localStorage.setItem("sigCount", String(count));
  localStorage.setItem("sigs", JSON.stringify(sigs));
}

export function SignaturesSection() {
  const initial = useMemo(() => loadSigs(), []);
  const [count, setCount] = useState<number>(initial.count);
  const [sigs, setSigs] = useState<Sig[]>(initial.sigs);

  useEffect(() => {
    saveSigs(count, sigs);
  }, [count, sigs]);

  const onCountChange = (v: number) => {
    const next = Math.min(Math.max(v, 1), 8);
    setCount(next);
    setSigs((prev) => Array.from({ length: next }, (_, i) => prev[i] ?? { name: "", role: "" }));
  };

  const onSigChange = (i: number, patch: Partial<Sig>) => {
    setSigs((prev) => prev.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Stack>
          <Typography variant="h6" fontWeight={800}>
            Configuración de Firmas
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Configura nombres y cargos para el PDF.
          </Typography>
        </Stack>

        <TextField
          label="Número de Firmas"
          type="number"
          size="small"
          value={count}
          inputProps={{ min: 1, max: 8 }}
          onChange={(e) => onCountChange(Number(e.target.value))}
          sx={{ width: 180 }}
        />
      </Stack>

      <Grid container spacing={2}>
        {sigs.map((s, i) => (
          <React.Fragment key={i}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label={`Nombre ${i + 1}`}
                value={s.name}
                onChange={(e) => onSigChange(i, { name: e.target.value })}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label={`Cargo ${i + 1}`}
                value={s.role}
                onChange={(e) => onSigChange(i, { role: e.target.value })}
              />
            </Grid>
          </React.Fragment>
        ))}
      </Grid>
    </Paper>
  );
}
