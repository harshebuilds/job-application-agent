import { capitalize, Chip } from "@mui/material";
import { STATUS_COLORS } from "../lib/statuses";

export default function StatusChip({ status }) {
  return (
    <Chip
      size="small"
      color={STATUS_COLORS[status] || "default"}
      label={status}
      sx={{ textTransform: "capitalize" }}
    />
  );
}
