export function generateSummary(description = "") {
  const cleaned = description.replace(/\s+/g, " ").trim();
  if (!cleaned) return "No description provided.";
  return cleaned.length > 100 ? `${cleaned.slice(0, 100)}...` : cleaned;
}
