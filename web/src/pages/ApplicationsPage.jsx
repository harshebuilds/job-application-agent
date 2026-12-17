import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { api } from "../api";
import StatusChip from "../components/StatusChip";

export default function ApplicationsPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("GET", "/applications")
      .then((data) => !cancelled && setItems(data))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!items) return <CircularProgress />;

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Applications</Typography>

      {items.length === 0 && (
        <Alert
          severity="info"
          action={
            <Button component={RouterLink} to="/" color="inherit" size="small">
              Analyse a job
            </Button>
          }
        >
          Nothing here yet.
        </Alert>
      )}

      {items.map((a) => (
        <Card key={a._id} variant="outlined">
          <CardActionArea component={RouterLink} to={`/applications/${a._id}`}>
            <CardContent>
              <Stack
                direction="row"
                spacing={2}
                sx={{ justifyContent: "space-between", alignItems: "center" }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>
                    {a.role_title || "Untitled role"}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {a.company || "Unknown company"} ·{" "}
                    {new Date(a.created_at).toLocaleDateString()}
                  </Typography>
                </Box>
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: "center" }}
                >
                  {a.match?.score !== undefined ? (
                    <Typography sx={{ fontWeight: 600 }}>
                      {a.match.score}%
                    </Typography>
                  ) : (
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      Unfinished
                    </Typography>
                  )}
                  <StatusChip status={a.status} />
                </Stack>
              </Stack>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </Stack>
  );
}
