import { useSnackbar, type VariantType } from "notistack";

export function useToast() {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const show = (message: string, variant: VariantType = "default") => {
    enqueueSnackbar(message, {
      variant,
      action: (key) => (
        // botón cerrar real
        <button
          onClick={() => closeSnackbar(key)}
          style={{
            background: "transparent",
            border: "none",
            color: "inherit",
            cursor: "pointer",
            fontWeight: 800,
            marginLeft: 8,
          }}
        >
          ✕
        </button>
      ),
    });
  };

  return {
    success: (m: string) => show(m, "success"),
    error: (m: string) => show(m, "error"),
    warning: (m: string) => show(m, "warning"),
    info: (m: string) => show(m, "info"),
    show,
  };
}
