import React, { useMemo } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { buildTheme } from "./roleTheme";
import { useAuth } from "../auth/AuthProvider";

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const theme = useMemo(() => buildTheme(user?.theme), [user?.theme]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
