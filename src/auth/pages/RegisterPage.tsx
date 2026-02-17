import  { useMemo, useState } from "react";
import {
  Box,
  Paper,
  Stack,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Link,
  Divider,
  MenuItem,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import type { RegisterRequest } from "../../shared/types/auth";
import { useAuth } from "../AuthProvider";
import { useToast } from "../../shared/ui/useToast";
import { getErrorMessage } from "../../shared/http/error";

// ✅ IMPORTA TU LOGO DESDE ASSETS (ajusta la ruta)
import logoImg from "../../assets/720px.png"; // <- CAMBIA esto si tu ruta/nombre es diferente

type ThemeCode = RegisterRequest["theme"];

const THEME_LABELS: Record<string, string> = {
  AVENTUREROS: "Aventureros",
  CONQUISTADORES: "Conquistadores",
  GUIAS_MAYORES: "Guías Mayores",
};

type RegisterForm = RegisterRequest & {
  confirmPassword: string;
  acceptTerms: boolean;
};

export function RegisterPage() {
  const [show, setShow] = useState(false);
  const [show2, setShow2] = useState(false);
  const navigate = useNavigate();
  const { register: doRegister } = useAuth();
  const toast = useToast();

  const themeOptions = useMemo(() => {
    const values = Object.keys(THEME_LABELS) as ThemeCode[];
    return values.map((v) => ({ value: v, label: THEME_LABELS[v] ?? v }));
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm<RegisterForm>({
    defaultValues: {
      name: "",
      email: "",
      theme: themeOptions[0]?.value ?? ("CONQUISTADORES" as ThemeCode),
      clubName: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
    mode: "onChange",
  });

  const password = watch("password");
  const acceptTerms = watch("acceptTerms");

  const onSubmit = async (v: RegisterForm) => {
    try {
      if (v.password !== v.confirmPassword) {
        toast.error("Las contraseñas no coinciden.");
        return;
      }
      if (!v.acceptTerms) {
        toast.error("Debes aceptar los términos y condiciones.");
        return;
      }

      const req: RegisterRequest = {
        name: v.name,
        email: v.email,
        password: v.password,
        theme: v.theme,
        clubName: v.clubName,
      };

      await doRegister(req);
      navigate("/app", { replace: true });
      toast.success("Cuenta creada correctamente.");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        bgcolor: "background.default",
        position: "relative",
        overflow: "hidden",
        px: 2,
        "&:before": {
          content: '""',
          position: "absolute",
          inset: -200,
          background:
            "radial-gradient(circle at 25% 20%, rgba(25,118,210,0.12), transparent 45%)," +
            "radial-gradient(circle at 75% 75%, rgba(156,39,176,0.10), transparent 45%)",
          filter: "blur(4px)",
        },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "min(520px, 100%)",
          position: "relative",
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "0 18px 40px rgba(0,0,0,0.10)",
          overflow: "hidden",
        }}
      >
        <Stack spacing={2.25} sx={{ p: 4 }}>
          {/* ✅ Logo real */}
          <Stack alignItems="center" spacing={1.25} sx={{ mb: 0.5 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: 2,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                display: "grid",
                placeItems: "center",
                overflow: "hidden",
              }}
              aria-label="logo"
            >
              <Box
                component="img"
                src={logoImg}
                alt="Logo"
                sx={{
                  width: "110%",
                  
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </Box>

            <Typography variant="h5" fontWeight={900}>
              Ministerios Juveniles
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ maxWidth: 380 }}>
              Crea tu cuenta para administrar tu plan anual.
            </Typography>
          </Stack>

          <Stack component="form" spacing={2} onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={0.75}>
              <Typography variant="body2" fontWeight={700}>
                Nombre Completo
              </Typography>
              <TextField
                placeholder="John Doe"
                fullWidth
                {...register("name", { required: "Nombre es obligatorio" })}
                error={!!errors.name}
                helperText={errors.name?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />
            </Stack>

            <Stack spacing={0.75}>
              <Typography variant="body2" fontWeight={700}>
                Correo Electrónico
              </Typography>
              <TextField
                placeholder="email@church.org"
                fullWidth
                autoComplete="email"
                {...register("email", { required: "Email es obligatorio" })}
                error={!!errors.email}
                helperText={errors.email?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />
            </Stack>

            <Stack spacing={0.75}>
              <Typography variant="body2" fontWeight={700}>
                Selecciona el club
              </Typography>
              <TextField
                select
                fullWidth
                {...register("theme", { required: "Selecciona un club" })}
                error={!!errors.theme}
                helperText={errors.theme?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <GroupsOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              >
                {themeOptions.map((opt) => (
                  <MenuItem key={String(opt.value)} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack spacing={0.75}>
              <Typography variant="body2" fontWeight={700}>
                Nombre del club
              </Typography>
              <TextField
                placeholder="Nombre del club"
                fullWidth
                {...register("clubName", { required: "Nombre del club es obligatorio" })}
                error={!!errors.clubName}
                helperText={errors.clubName?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BusinessOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Stack spacing={0.75} sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={700}>
                  Contraseña
                </Typography>
                <TextField
                  fullWidth
                  placeholder="••••••••"
                  autoComplete="new-password"
                  type={show ? "text" : "password"}
                  {...register("password", {
                    required: "Contraseña es obligatoria",
                    minLength: { value: 8, message: "Mínimo 8 caracteres" },
                  })}
                  error={!!errors.password}
                  helperText={errors.password?.message ?? "Debe ser de al menos 8 caracteres."}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShow((s) => !s)} aria-label="toggle-password">
                          {show ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                />
              </Stack>

              <Stack spacing={0.75} sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={700}>
                  Confirmar Contraseña
                </Typography>
                <TextField
                  fullWidth
                  placeholder="••••••••"
                  type={show2 ? "text" : "password"}
                  {...register("confirmPassword", {
                    required: "Confirma tu contraseña",
                    validate: (v) => v === password || "Las contraseñas no coinciden",
                  })}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword?.message}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShow2((s) => !s)} aria-label="toggle-password2">
                          {show2 ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                />
              </Stack>
            </Stack>

            <Stack spacing={0.5}>
              <FormControlLabel
                control={
                  <Checkbox
                    {...register("acceptTerms", {
                      validate: (v) => v === true || "Debes aceptar los términos y condiciones.",
                    })}
                  />
                }
                label={
                  <Typography variant="body2" color="text.secondary">
                    Acepto{" "}
                    <Link component={RouterLink} to="/terms" underline="hover" sx={{ fontWeight: 800 }}>
                      Términos de Servicio
                    </Link>{" "}
                    y{" "}
                    <Link component={RouterLink} to="/privacy" underline="hover" sx={{ fontWeight: 800 }}>
                      Política de Privacidad
                    </Link>
                    .
                  </Typography>
                }
              />
              {errors.acceptTerms?.message ? (
                <Typography variant="caption" color="error.main" sx={{ pl: 1 }}>
                  {errors.acceptTerms.message}
                </Typography>
              ) : null}
            </Stack>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting || !isValid || !acceptTerms}
              sx={{
                borderRadius: 2,
                py: 1.25,
                fontWeight: 900,
                boxShadow: "0 10px 22px rgba(25,118,210,0.25)",
              }}
            >
              {isSubmitting ? "Creando..." : "Crear Cuenta"}
            </Button>

            <Typography variant="body2" textAlign="center" color="text.secondary">
              ¿Ya tienes cuenta?{" "}
              <Link component={RouterLink} to="/login" underline="hover" sx={{ fontWeight: 900 }}>
                Inicia sesión
              </Link>
            </Typography>
          </Stack>
        </Stack>

        <Divider />

        <Stack direction="row" justifyContent="space-between" sx={{ p: 2.25, color: "text.secondary" }}>
          <Typography variant="caption">🛡️ Secure Registration</Typography>
          <Typography variant="caption">✅ Official SDA Portal</Typography>
        </Stack>
      </Paper>
    </Box>
  );
}