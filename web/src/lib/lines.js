export const toLines = (arr) => arr.join("\n");
export const fromLines = (text) => [
  ...new Set(
    text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
  ),
];
