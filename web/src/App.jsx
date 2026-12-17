import { AppBar, Button, Container, Toolbar, Typography } from "@mui/material";
import { NavLink, Route, Routes } from "react-router-dom";
import { useAnalysisFlow } from "./hooks/useAnalysisFlow";
import NewApplication from "./pages/NewApplication";
import ResumePage from "./pages/ResumePage";

const navSx = { "&.active": { fontWeight: 700, textDecoration: "underline" } };

export default function App() {
  // Lives here, above the routes, so it survives page changes.
  const flow = useAnalysisFlow();

  return (
    <>
      <AppBar
        position="static"
        color="default"
        elevation={0}
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Job Application Assistant
          </Typography>
          <Button component={NavLink} to="/" color="inherit" sx={navSx}>
            New application
          </Button>
          <Button component={NavLink} to="/resume" color="inherit" sx={navSx}>
            My resume
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Routes>
          <Route path="/" element={<NewApplication flow={flow} />} />
          <Route path="/resume" element={<ResumePage />} />
        </Routes>
      </Container>
    </>
  );
}
