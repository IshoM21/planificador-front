import { createTheme, alpha } from "@mui/material/styles";
import type { ThemeCode } from "../shared/types/auth";

type ThemePalette = {
  primary: string;
  secondary: string;
  bg: string;     // fondo general
  paper: string;  // cards/panels
};

function paletteByClub(code: ThemeCode | undefined): ThemePalette {
  switch (code) {
    case "CONQUISTADORES":
      return {
        primary: "#005697",
        secondary: "#D4AF37",
        bg: "#F6F8FC",
        paper: "#FFFFFF",
      };
    case "AVENTUREROS":
      return {
        primary: "#331532",
        secondary: "#8A2BE2",
        bg: "#F7F3F8",
        paper: "#FFFFFF",
      };
    case "GUIAS_MAYORES":
      return {
        primary: "#4B5320",
        secondary: "#FFC107",
        bg: "#F3F8F3",
        paper: "#FFFFFF",
      };
    default:
      return {
        primary: "#1976d2",
        secondary: "#9c27b0",
        bg: "#F6F8FC",
        paper: "#FFFFFF",
      };
  }
}

export function buildTheme(code: ThemeCode | undefined) {
  const c = paletteByClub(code);

  return createTheme({
    palette: {
      mode: "light",
      primary: { main: c.primary },
      secondary: { main: c.secondary },
      background: {
        default: c.bg,
        paper: c.paper,
      },
    },

    shape: { borderRadius: 14 },

    typography: {
      fontFamily: [
        "Inter",
        "system-ui",
        "-apple-system",
        "Segoe UI",
        "Roboto",
        "Helvetica",
        "Arial",
        "sans-serif",
      ].join(","),
      h4: { fontWeight: 900, letterSpacing: -0.4 },
      h6: { fontWeight: 800 },
      button: { textTransform: "none", fontWeight: 700 },
    },

    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
            border: `1px solid ${alpha(c.primary, 0.08)}`,
          },
        },
      },

      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            paddingInline: 16,
            paddingBlock: 10,
          },
          contained: {
            boxShadow: "0 10px 20px rgba(0,0,0,0.10)",
          },
        },
      },

      MuiTextField: {
        defaultProps: {
          variant: "outlined",
        },
      },

      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            backgroundColor: alpha(c.primary, 0.03),
            transition: "all .15s ease",
            "&:hover": {
              backgroundColor: alpha(c.primary, 0.05),
            },
            "&.Mui-focused": {
              backgroundColor: alpha(c.primary, 0.03),
            },
          },
          notchedOutline: {
            borderColor: alpha(c.primary, 0.18),
          },
        },
      },

      MuiInputLabel: {
        styleOverrides: {
          root: {
            fontWeight: 700,
          },
        },
      },
    },
  });
}
