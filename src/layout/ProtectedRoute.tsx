import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthed } = useAuth();

  if (isLoading) return null; // luego le metemos un loader
  if (!isAuthed) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
