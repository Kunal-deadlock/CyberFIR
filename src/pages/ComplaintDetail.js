import { Timeline } from "../components/Timeline.js";
import { fmtDate, fmtStatus, escapeHtml } from "../utils/formatters.js";

export function ComplaintDetailPage(payload, profile) {
  if (!payload?.caseItem) {
    return `
      <section class="section container">
        <h2>Case Not Found</h2>
        <a class="btn btn-secondary" href="#/dashboard">Back to cases</a>
      </section>
    `;
  }

  const complaint = payload.caseItem;
  const events = payload.events || [];
  const evidence = payload.evidence || [];
  const isAuthority = profile?.role === "authority" || profile?.role === "super_admin";

  return `
    <section class="section container">
      <h2>${escapeHtml(complaint.case_code)}</h2>
      <div class="summary-grid">
        <div class="card"><div class="muted">Type</div><strong>${escapeHtml(complaint.crime_type || "other")}</strong></div>
        <div class="card"><div class="muted">Status</div><strong>${fmtStatus(complaint.status)}</strong></div>
        <div class="card"><div class="muted">Created</div><strong>${fmtDate(complaint.created_at)}</strong></div>
      </div>

      <div class="card" style="margin-top:12px;">
        <div class="muted">Incident</div>
        <p><strong>${escapeHtml(complaint.title || "")}</strong></p>
        <p>${escapeHtml(complaint.description || "")}</p>
        <p class="muted">Incident date: ${fmtDate(complaint.incident_date)} | Location: ${escapeHtml(complaint.incident_location || "-")}</p>
      </div>

      <div class="card" style="margin-top:12px;">
        <div class="muted">Evidence</div>
        ${
          evidence.length
            ? evidence
                .map(
                  (ev) => `
                <div class="file-item" style="margin-top:10px;">
                  <div class="thumb" style="display:grid;place-items:center;">📎</div>
                  <div><strong>${escapeHtml(ev.file_name)}</strong><div class="muted">${escapeHtml(ev.mime_type || "file")}</div></div>
                  <span class="muted">${Math.round((ev.file_size || 0) / 1024)} KB</span>
                </div>
              `
                )
                .join("")
            : `<p class="muted">No evidence uploaded.</p>`
        }
      </div>

      <div class="card" style="margin-top:12px;">
        <div class="muted">Timeline</div>
        ${Timeline(complaint.status, events)}
      </div>

      ${
        isAuthority
          ? `
      <div class="card" style="margin-top:12px;">
        <div class="muted">Update status</div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <select id="statusUpdateSelect">
            ${["triaged", "under_investigation", "needs_more_info", "action_taken", "closed", "rejected"]
              .map((s) => `<option value="${s}">${fmtStatus(s)}</option>`)
              .join("")}
          </select>
          <input id="statusNoteInput" placeholder="Optional note" />
          <button class="btn btn-primary" id="updateStatusBtn" data-case-id="${complaint.id}">Update</button>
        </div>
      </div>`
          : ""
      }
    </section>
  `;
}
