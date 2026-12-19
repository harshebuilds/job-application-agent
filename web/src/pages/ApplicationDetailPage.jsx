import {
  Alert,
  Button,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import Results from "../components/Results";
import { STATUSES } from "../lib/statuses";

export default function ApplicationDetailPage({ onDeleted }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setApp(null);
    setError("");
    api("GET", `/applications/${id}`)
      .then((data) => !cancelled && setApp(data))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function changeStatus(status) {
    setError("");
    try {
      const updated = await api("PATCH", `/applications/${id}`, { status });
      setApp((prev) => ({ ...prev, status: updated.status }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this application? This can't be undone."))
      return;
    try {
      await api("DELETE", `/applications/${id}`);
      onDeleted?.(id);
      navigate("/applications");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!app) {
    return error ? (
      <Stack spacing={2}>
        <Alert severity="error">{error}</Alert>
        <Button
          component={RouterLink}
          to="/applications"
          sx={{ alignSelf: "flex-start" }}
        >
          Back to applications
        </Button>
      </Stack>
    ) : (
      <CircularProgress />
    );
  }

  const finished = app.match?.checks?.length > 0 && app.drafts?.cover_note;

  return (
    <Stack spacing={3}>
      <Button
        component={RouterLink}
        to="/applications"
        sx={{ alignSelf: "flex-start" }}
      >
        ← All applications
      </Button>
      {error && <Alert severity="error">{error}</Alert>}

      <Stack
        direction="row"
        spacing={2}
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <TextField
          select
          size="small"
          label="Status"
          value={app.status}
          onChange={(e) => changeStatus(e.target.value)}
          sx={{ minWidth: 160 }}
        >
          {STATUSES.map((s) => (
            <MenuItem key={s} value={s} sx={{ textTransform: "capitalize" }}>
              {s}
            </MenuItem>
          ))}
        </TextField>
        <Button color="error" onClick={remove}>
          Delete
        </Button>
      </Stack>

      {finished ? (
        <Results result={app} />
      ) : (
        <>
          <Typography variant="h5">
            {app.role_title || "Untitled role"}
          </Typography>
          <Alert severity="warning">
            This analysis wasn't finished, so there is no match or drafts. Start
            a new analysis from "New application".
          </Alert>
        </>
      )}
    </Stack>
  );
}
