import {
  Alert,
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
  Divider,
} from "@mui/material";
import { useState } from "react";

function CopyBox({ label, text }) {
  const [value, setValue] = useState(text);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked, the user can still select and copy */
    }
  }

  return (
    <Stack spacing={1}>
      <Typography variant="h6">{label}</Typography>
      <TextField
        multiline
        minRows={5}
        fullWidth
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <Box>
        <Button variant="outlined" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </Button>
      </Box>
    </Stack>
  );
}

export default function Results({ result, onReset }) {
  const { requirements, match, drafts } = result;

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5">{requirements.role_title}</Typography>
        <Typography color="text.secondary">
          {requirements.company || "Unknown company"}
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="subtitle2">Must-have match</Typography>
        <Typography variant="h4">{match.score}%</Typography>
        <LinearProgress
          variant="determinate"
          value={match.score}
          sx={{ my: 1 }}
        />
        <Stack divider={<Divider />} sx={{ mt: 2 }}>
          {match.checks.map((c, i) => (
            <Stack
              key={`${c.requirement}-${i}`}
              direction="row"
              spacing={2}
              sx={{ py: 1.5, alignItems: "flex-start" }}
            >
              <Chip
                size="small"
                color={c.covered ? "success" : "default"}
                label={c.covered ? "Covered" : "Gap"}
                sx={{ minWidth: 72 }}
              />
              <Box>
                <Typography sx={{ fontWeight: 600 }}>
                  {c.requirement}
                </Typography>
                {c.covered && c.evidence && (
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", mt: 0.5 }}
                  >
                    <strong>Proof:</strong> {c.evidence}
                  </Typography>
                )}
              </Box>
            </Stack>
          ))}
        </Stack>
      </Paper>

      <CopyBox label="Tailored summary" text={drafts.tailored_summary} />
      <CopyBox label="Cover note" text={drafts.cover_note} />

      {result.warnings?.length > 0 && (
        <Alert severity="warning">
          <strong>Check these before sending:</strong>
          <ul style={{ margin: 0 }}>
            {result.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Alert>
      )}

      <Alert severity="info">
        AI-written drafts. Check every claim against your resume before sending.
      </Alert>
      {onReset && (
        <Box>
          <Button variant="contained" onClick={onReset}>
            Analyse another job
          </Button>
        </Box>
      )}
    </Stack>
  );
}
