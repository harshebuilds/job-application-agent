import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: { primary: { main: "#2f5bea" } },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    button: { textTransform: "none" },
  },
});
