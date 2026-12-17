import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import RequirementsEditor from "../components/RequirementsEditor";
import Results from "../components/Results";

export default function NewApplication({ flow }) {
  const {
    step,
    jobDescription,
    setJobDescription,
    form,
    setForm,
    result,
    error,
    canApprove,
    analyse,
    approve,
    reset,
  } = flow;

  return (
    <Stack spacing={3}>
      {error && <Alert severity="error">{error}</Alert>}

      {step === "input" && (
        <>
          <Typography variant="h5">New application</Typography>
          <TextField
            label="Paste the job description"
            multiline
            minRows={10}
            fullWidth
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 10000 } }}
            helperText={`${jobDescription.length} / 10000`}
          />
          <Box>
            <Button
              variant="contained"
              onClick={analyse}
              disabled={!jobDescription.trim()}
            >
              Analyse
            </Button>
          </Box>
        </>
      )}

      {(step === "running" || step === "finishing") && (
        <Box>
          <Typography>
            {step === "running"
              ? "Reading the job description…"
              : "Comparing with your resume and writing drafts…"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This can take a minute on the free server.
          </Typography>
          <LinearProgress sx={{ mt: 2 }} />
        </Box>
      )}

      {step === "review" && (
        <>
          <Typography variant="h5">Check what the agent found</Typography>
          <Typography color="text.secondary">
            Fix anything wrong. Your edited list is what your resume is compared
            against.
          </Typography>
          <RequirementsEditor form={form} onChange={setForm} />
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              onClick={approve}
              disabled={!canApprove}
            >
              Approve and continue
            </Button>
            <Button onClick={reset}>Start over</Button>
          </Stack>
        </>
      )}

      {step === "done" && (
        <>
          <Alert
            severity="success"
            action={
              <Button
                component={RouterLink}
                to={`/applications/${result.application_id}`}
                color="inherit"
                size="small"
              >
                View
              </Button>
            }
          >
            Saved to your applications.
          </Alert>
          <Results result={result} onReset={reset} />
        </>
      )}
    </Stack>
  );
}
