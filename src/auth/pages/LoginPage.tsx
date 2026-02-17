import { useState } from "react";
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
} from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../AuthProvider";

// ✅ 1) Importa tu imagen desde assets (ajusta el nombre/ruta)
import logoImg from "../../assets/720px.png"; // <- CAMBIA esto según tu proyecto

type LoginForm = { email: string; password: string; remember: boolean };

export function LoginPage() {
  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginForm>({
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = async (v: LoginForm) => {
    await login({ email: v.email, password: v.password });
    navigate("/app", { replace: true });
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
            "radial-gradient(circle at 75% 75%, rgba(156,39,176,0.10), transparent 45%)," +
            "radial-gradient(circle at 85% 20%, rgba(0,150,136,0.08), transparent 45%)",
          filter: "blur(4px)",
        },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "min(460px, 100%)",
          position: "relative",
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "0 18px 40px rgba(0,0,0,0.10)",
          overflow: "hidden",
        }}
      >
        <Stack spacing={2.5} sx={{ p: 4 }}>
          {/* Logo */}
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
              {/* ✅ 2) Renderiza la imagen */}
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

            <Stack spacing={0.5} alignItems="center">
              <Typography variant="h5" fontWeight={900}>
                Ministerios Juveniles
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Planificador Anual de Actividades
              </Typography>
            </Stack>
          </Stack>

          <Stack component="form" spacing={2} onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={0.75}>
              <Typography variant="body2" fontWeight={700}>
                Email o Usuario
              </Typography>
              <TextField
                placeholder="ejemplo@correo.com"
                fullWidth
                autoComplete="email"
                {...register("email", { required: true })}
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
                Contraseña
              </Typography>
              <TextField
                placeholder="••••••••"
                fullWidth
                autoComplete="current-password"
                type={show ? "text" : "password"}
                {...register("password", { required: true })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        onClick={() => setShow((s) => !s)}
                        aria-label="toggle-password"
                      >
                        {show ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />
            </Stack>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting}
              endIcon={<ArrowForwardOutlinedIcon />}
              sx={{
                borderRadius: 2,
                py: 1.25,
                fontWeight: 800,
                boxShadow: "0 10px 22px rgba(25,118,210,0.25)",
              }}
            >
              {isSubmitting ? "Iniciando..." : "Iniciar Sesión"}
            </Button>
          </Stack>
        </Stack>

        <Divider />

        {/* <Stack
          direction="row"
          justifyContent="center"
          alignItems="center"
          spacing={0.75}
          sx={{ p: 2.25 }}
        >
          <Typography variant="body2" color="text.secondary">
            ¿No tienes una cuenta?
          </Typography>
          <Link
            component={RouterLink}
            to="/register"
            underline="hover"
            sx={{ fontWeight: 900, color: "error.main" }}
          >
            Regístrate
          </Link>
        </Stack> */}
      </Paper>
    </Box>
  );
}