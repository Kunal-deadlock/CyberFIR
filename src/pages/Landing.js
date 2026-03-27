export function LandingPage() {
  return `
    <section class="hero container">
      <h1>Report Cybercrime Securely</h1>
      <p>
        CyberFIR helps citizens report incidents, attach evidence, and track case progress with clear, transparent updates.
      </p>
      <div class="hero-actions">
        <a href="#/report" class="btn btn-primary">Report a Crime</a>
        <a href="#/dashboard" class="btn btn-secondary">Track Cases</a>
      </div>
    </section>

    <section class="section container">
      <h2>How It Works</h2>
      <div class="grid-3">
        <div class="card"><strong>1. Submit</strong><p class="muted">Complete the guided complaint form.</p></div>
        <div class="card"><strong>2. Review</strong><p class="muted">Authorities verify incident details and evidence.</p></div>
        <div class="card"><strong>3. Update</strong><p class="muted">Follow your case timeline from submission to closure.</p></div>
      </div>
    </section>

    <section class="section container">
      <h2>Key Features</h2>
      <div class="grid-3">
        <div class="card">Role-based citizen and authority workflows</div>
        <div class="card">Evidence uploads with secure storage design</div>
        <div class="card">Case timelines, status filtering, and audit events</div>
      </div>
    </section>
  `;
}
