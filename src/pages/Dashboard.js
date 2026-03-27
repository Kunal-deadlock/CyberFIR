import { ComplaintCard } from "../components/ComplaintCard.js";

export function DashboardPage(complaints, filters, profile) {
  const total = complaints.length;
  const active = complaints.filter((c) => c.status !== "closed" && c.status !== "action_taken").length;
  const resolved = complaints.filter((c) => c.status === "closed" || c.status === "action_taken").length;

  const filtered = complaints.filter((c) => {
    const statusMatch = filters.status === "all" || c.status === filters.status;
    const typeMatch = filters.crime_type === "all" || c.crime_type === filters.crime_type;
    return statusMatch && typeMatch;
  });

  return `
    <section class="section container">
      <h2>${profile?.role === "authority" ? "Authority Dashboard" : "My Cases"}</h2>
      <div class="stats-grid">
        <div class="card stat-card"><div class="muted">Total Cases</div><h3>${total}</h3></div>
        <div class="card stat-card"><div class="muted">Active</div><h3>${active}</h3></div>
        <div class="card stat-card"><div class="muted">Resolved</div><h3>${resolved}</h3></div>
      </div>
      <div class="filters">
        <select id="statusFilter">
          ${["all", "submitted", "triaged", "under_investigation", "needs_more_info", "action_taken", "closed", "rejected"]
            .map((s) => `<option value="${s}" ${filters.status === s ? "selected" : ""}>Status: ${s.replaceAll("_", " ")}</option>`)
            .join("")}
        </select>
        <select id="typeFilter">
          ${["all", "fraud", "hacking", "identity_theft", "cyberbullying", "phishing", "ransomware", "impersonation", "data_breach", "harassment", "financial_scam", "other"]
            .map((u) => `<option value="${u}" ${filters.crime_type === u ? "selected" : ""}>Type: ${u.replaceAll("_", " ")}</option>`)
            .join("")}
        </select>
      </div>
      <div class="complaint-list">
        ${filtered.length ? filtered.map((c) => ComplaintCard(c)).join("") : `<div class="card">No cases match current filters.</div>`}
      </div>
    </section>
  `;
}
