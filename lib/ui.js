import * as React from "react";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";

// Global, lightweight toast/snackbar. Use `useSnackbar()` anywhere to show
// feedback without managing local Snackbar state on every page.

const SnackbarContext = React.createContext(null);

const Alert = React.forwardRef(function Alert(props, ref) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

export function SnackbarProvider({ children }) {
  const [state, setState] = React.useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showSnackbar = React.useCallback((message, severity = "success") => {
    setState({ open: true, message, severity });
  }, []);

  const handleClose = React.useCallback((event, reason) => {
    if (reason === "clickaway") return;
    setState((s) => ({ ...s, open: false }));
  }, []);

  return (
    <SnackbarContext.Provider value={showSnackbar}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={3000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={handleClose} severity={state.severity} sx={{ width: "100%" }}>
          {state.message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  );
}

export function useSnackbar() {
  const ctx = React.useContext(SnackbarContext);
  if (!ctx) throw new Error("useSnackbar must be used within a SnackbarProvider");
  return ctx;
}