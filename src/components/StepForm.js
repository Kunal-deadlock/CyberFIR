import { FileUploader } from "./FileUploader.js";
import { escapeHtml } from "../utils/formatters.js";

const incidentOptions = ["fraud", "hacking", "identity_theft", "cyberbullying", "phishing", "ransomware", "impersonation", "data_breach", "harassment", "financial_scam", "other"];

export function StepForm(state, onSubmit) {
  const step = state.reportStep;
  const form = state.reportDraft;

  const stepLabel = ["Incident", "Details", "Evidence", "Review"];
  const stepper = `
    <div class="stepper">
      ${stepLabel
        .map((label, i) => `<span class="step-chip ${i === step ? "active" : ""}">${i + 1}. ${label}</span>`)
        .join("")}
    </div>
  `;

  const stepContent = [
    `
      <h3>Incident Type and Title</h3>
      <div class="field">
        <label>Crime type</label>
        <select id="crimeTypeInput">
          ${incidentOptions.map((option) => `<option value="${option}" ${form.crime_type === option ? "selected" : ""}>${option.replaceAll("_", " ")}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label>Case title</label>
        <input id="titleInput" value="${escapeHtml(form.title || "")}" placeholder="Short and clear case title" />
      </div>
    `,
    `
      <h3>Incident Details</h3>
      <div class="field">
        <label>Incident date</label>
        <input id="incidentDateInput" type="datetime-local" value="${form.incident_date || ""}" />
      </div>
      <div class="field">
        <label>Incident location / platform</label>
        <input id="incidentLocationInput" value="${escapeHtml(form.incident_location || "")}" placeholder="e.g., Telegram, Delhi, Instagram" />
      </div>
      <div class="field">
        <label>Description</label>
        <textarea id="descInput" rows="6" placeholder="What happened, timeline, affected accounts, losses...">${escapeHtml(form.description || "")}</textarea>
      </div>
    `,
    `
      <h3>Upload Evidence</h3>
      ${FileUploader()}
      <p class="muted">Allowed formats: images, pdf, doc, txt. Maximum 10 files.</p>
    `,
    `
      <h3>Review Before Submit</h3>
      <div class="summary-grid">
        <div class="card"><div class="muted">Type</div><strong>${escapeHtml(form.crime_type || "other")}</strong></div>
        <div class="card"><div class="muted">Title</div><strong>${escapeHtml(form.title || "-")}</strong></div>
        <div class="card"><div class="muted">Anonymous</div><strong>${form.is_anonymous ? "Yes" : "No"}</strong></div>
      </div>
      <div class="card" style="margin-top:10px;">
        <div class="muted">Description</div>
        <p>${escapeHtml(form.description || "No description provided.")}</p>
      </div>
    `
  ][step];

  return `
    <section class="section container">
      <h2>Report a Cybercrime</h2>
      ${stepper}
      ${stepContent}
      <div class="switch-row">
        <label>
          <input type="checkbox" id="anonymousToggle" ${form.is_anonymous ? "checked" : ""} />
          Submit anonymously
        </label>
        <span class="muted">Reporter identity is hidden from authority side.</span>
      </div>
      <div style="display:flex; gap:8px;">
        ${step > 0 ? `<button class="btn btn-secondary" id="prevStep">Back</button>` : ""}
        ${step < 3 ? `<button class="btn btn-primary" id="nextStep">Continue</button>` : `<button class="btn btn-primary" id="submitComplaint">Submit Complaint</button>`}
      </div>
    </section>
  `;
}

export function bindStepFormEvents(state, setState, rerender, saveComplaint) {
  const crimeTypeInput = document.querySelector("#crimeTypeInput");
  if (crimeTypeInput) {
    crimeTypeInput.addEventListener("change", (e) => {
      setState({ reportDraft: { ...state.reportDraft, crime_type: e.target.value } });
    });
  }
  const titleInput = document.querySelector("#titleInput");
  if (titleInput) {
    titleInput.addEventListener("input", (e) => {
      setState({ reportDraft: { ...state.reportDraft, title: e.target.value } });
    });
  }
  const incidentDateInput = document.querySelector("#incidentDateInput");
  if (incidentDateInput) {
    incidentDateInput.addEventListener("change", (e) => {
      setState({ reportDraft: { ...state.reportDraft, incident_date: e.target.value } });
    });
  }
  const incidentLocationInput = document.querySelector("#incidentLocationInput");
  if (incidentLocationInput) {
    incidentLocationInput.addEventListener("input", (e) => {
      setState({ reportDraft: { ...state.reportDraft, incident_location: e.target.value } });
    });
  }
  const descInput = document.querySelector("#descInput");
  if (descInput) {
    descInput.addEventListener("input", (e) => {
      setState({ reportDraft: { ...state.reportDraft, description: e.target.value } });
    });
  }

  const anonymousToggle = document.querySelector("#anonymousToggle");
  if (anonymousToggle) {
    anonymousToggle.addEventListener("change", (e) => {
      setState({
        reportDraft: { ...state.reportDraft, is_anonymous: e.target.checked }
      });
    });
  }

  const nextStep = document.querySelector("#nextStep");
  if (nextStep) {
    nextStep.addEventListener("click", () => {
      setState({ reportStep: Math.min(state.reportStep + 1, 3) });
      rerender();
    });
  }

  const prevStep = document.querySelector("#prevStep");
  if (prevStep) {
    prevStep.addEventListener("click", () => {
      setState({ reportStep: Math.max(state.reportStep - 1, 0) });
      rerender();
    });
  }

  bindFileUploader(state, setState, rerender);

  const submit = document.querySelector("#submitComplaint");
  if (submit) {
    submit.addEventListener("click", () => saveComplaint());
  }
}

function bindFileUploader(state, setState, rerender) {
  const dropzone = document.querySelector("#dropzone");
  const input = document.querySelector("#fileInput");
  const list = document.querySelector("#fileList");
  if (!dropzone || !input || !list) return;

  const renderFiles = () => {
    list.innerHTML = state.reportDraft.evidence_files
      .map(
        (file) => `
      <div class="card file-item">
        <div class="thumb" style="display:grid;place-items:center;">📎</div>
        <div>
          <strong>${escapeHtml(file.name)}</strong>
          <div class="muted">${Math.round((file.size || 0) / 1024)} KB</div>
        </div>
        <span class="muted">${escapeHtml(file.type || "file")}</span>
      </div>
    `
      )
      .join("");
  };

  const addFiles = (files) => {
    const accepted = Array.from(files).filter((file) => {
      const allowed = /(image\/|application\/pdf|text\/plain|application\/msword|application\/vnd.openxmlformats-officedocument.wordprocessingml.document)/.test(
        file.type
      );
      return allowed && file.size <= 10 * 1024 * 1024;
    });
    setState({
      reportDraft: { ...state.reportDraft, evidence_files: [...state.reportDraft.evidence_files, ...accepted].slice(0, 10) }
    });
    rerender();
  };

  dropzone.addEventListener("click", () => input.click());
  input.addEventListener("change", (e) => addFiles(e.target.files));
  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("drag");
  });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("drag");
    addFiles(e.dataTransfer.files);
  });

  renderFiles();
}
