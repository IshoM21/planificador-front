import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Box, CircularProgress } from "@mui/material";

export function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthed } = useAuth();

  if (isLoading) {
  return (
    <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
      <CircularProgress />
    </Box>
  );
}
  if (isAuthed) return <Navigate to="/app" replace />;
  return <>{children}</>;
}
