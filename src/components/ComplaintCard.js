import { fmtDate, fmtStatus, escapeHtml } from "../utils/formatters.js";

function statusClass(status) {
  return `status-${(status || "").toLowerCase().replace(/\s+/g, "-").replaceAll("_", "-")}`;
}

export function ComplaintCard(complaint) {
  const date = fmtDate(complaint.created_at);
  return `
    <a href="#/case/${complaint.id}" class="complaint-card">
      <div>
        <strong>${escapeHtml(complaint.title || "Untitled Case")}</strong>
        <div class="muted">${escapeHtml(complaint.case_code || "")} - ${escapeHtml(complaint.crime_type || "other")}</div>
      </div>
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <span class="badge ${statusClass(complaint.status)}">${fmtStatus(complaint.status)}</span>
        <span class="muted">${date}</span>
      </div>
    </a>
  `;
}
