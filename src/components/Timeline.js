import { fmtStatus, fmtDate, escapeHtml } from "../utils/formatters.js";

const stages = ["submitted", "triaged", "under_investigation", "action_taken", "closed"];

export function Timeline(currentStage, events = []) {
  const currentIndex = Math.max(stages.indexOf(currentStage), 0);

  return `
    <div class="timeline">
      ${stages
        .map((stage, index) => {
          const active = index <= currentIndex ? "active" : "";
          const line = index < stages.length - 1 ? `<div class="line"></div>` : "";
          return `
            <div>
              <div class="timeline-item ${active}">
                <div class="dot">${index + 1}</div>
                <div>
                  <strong>${fmtStatus(stage)}</strong>
                  <div class="muted">${index <= currentIndex ? "Completed / Current" : "Pending"}</div>
                </div>
              </div>
              ${line}
            </div>
          `;
        })
        .join("")}
      ${
        events.length
          ? `<div style="margin-top:8px">${events
              .map(
                (ev) => `<p class="muted">${fmtDate(ev.created_at)} - ${fmtStatus(ev.to_status || ev.event_type)} ${ev.note ? `(${escapeHtml(ev.note)})` : ""}</p>`
              )
              .join("")}</div>`
          : ""
      }
    </div>
  `;
}
