export function fmtDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString();
}

export function fmtStatus(value) {
  return (value || "submitted").replaceAll("_", " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export function escapeHtml(value = "") {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
