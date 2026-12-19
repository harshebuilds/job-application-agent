import { useEffect, useState } from "react";
import { api } from "../api";
import ResumeEditor, {
  fromResumeForm,
  toResumeForm,
} from "../components/ResumeEditor";
import {
  Alert,
  Button,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

export default function ResumePage() {
  const [form, setForm] = useState(null);
  const [isDefault, setIsDefault] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [busy, setBusy] = useState("loading"); // loading | idle | parsing | saving
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false; // ignore the answer if we left the page meanwhile
    api("GET", "/resume")
      .then((data) => {
        if (cancelled) return;
        setForm(toResumeForm(data.profile));
        setIsDefault(data.is_default);
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setBusy("idle"));
    return () => {
      cancelled = true;
    };
  }, []);

  async function parse() {
    setError("");
    setMessage("");
    setBusy("parsing");
    try {
      const profile = await api("POST", "/resume/parse", {
        resume_text: pasteText,
      });
      setForm(toResumeForm(profile)); // NOT saved yet: the user reviews it first
      setMessage("Parsed. Check every field below, then save.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("idle");
    }
  }

  async function save() {
    setError("");
    setMessage("");
    setBusy("saving");
    try {
      const data = await api("PUT", "/resume", {
        profile: fromResumeForm(form),
      });
      setForm(toResumeForm(data.profile));
      setIsDefault(false);
      setMessage("Saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("idle");
    }
  }

  async function useSample() {
    if (
      !window.confirm(
        "Go back to the sample resume? Your saved resume will be deleted.",
      )
    )
      return;
    setError("");
    setMessage("");
    try {
      await api("DELETE", "/resume");
      const data = await api("GET", "/resume");
      setForm(toResumeForm(data.profile));
      setIsDefault(true);
      setMessage("Back to the sample resume.");
    } catch (err) {
      setError(err.message);
    }
  }

  const resume = form && fromResumeForm(form);
  const canSave = resume && resume.name && resume.skills.length > 0;

  if (busy === "loading") return <CircularProgress />;

  return (
    <Stack spacing={3}>
      <Typography variant="h5">My resume</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="info">{message}</Alert>}

      {isDefault && (
        <Alert severity="info">
          You're using a <strong>sample resume</strong>. Paste yours below or
          edit the fields, then save.
        </Alert>
      )}
      <Alert severity="warning" variant="outlined">
        Demo notice: saved data is stored on the server under an anonymous id,
        is not private, and is deleted automatically after 7 days. Don't include
        anything you wouldn't want stored.
      </Alert>

      <TextField
        label="Paste your resume text to fill the fields automatically"
        multiline
        minRows={8}
        fullWidth
        value={pasteText}
        onChange={(e) => setPasteText(e.target.value)}
        slotProps={{ htmlInput: { maxLength: 20000 } }}
        helperText={`${pasteText.length} / 20000`}
      />
      <Button
        variant="contained"
        sx={{ alignSelf: "flex-start" }}
        onClick={parse}
        disabled={!pasteText.trim() || busy !== "idle"}
      >
        {busy === "parsing" ? "Reading your resume…" : "Fill fields from text"}
      </Button>

      {form && (
        <>
          <Typography variant="h6">Review and edit</Typography>
          <ResumeEditor form={form} onChange={setForm} />
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              onClick={save}
              disabled={!canSave || busy !== "idle"}
            >
              {busy === "saving" ? "Saving…" : "Save resume"}
            </Button>
            <Button variant="outlined" onClick={useSample} disabled={isDefault}>
              Use sample resume
            </Button>
          </Stack>
        </>
      )}
    </Stack>
  );
}
