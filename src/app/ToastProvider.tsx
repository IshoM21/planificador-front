import React from "react";
import { SnackbarProvider } from "notistack";
import { IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <SnackbarProvider
      maxSnack={4}
      autoHideDuration={3500}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      preventDuplicate
      action={(snackbarId) => (
        <IconButton
          size="small"
          aria-label="close"
          onClick={() => {
            // notistack expone closeSnackbar via hook; aquí dejamos solo icon.
            // Si quieres cerrar desde aquí, lo hacemos con un custom wrapper.
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      )}
    >
      {children}
    </SnackbarProvider>
  );
}
