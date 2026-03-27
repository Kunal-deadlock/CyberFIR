export function AuthPage(sessionMode = "login") {
  return `
    <section class="auth-wrap">
      <h2>Welcome to CyberFIR</h2>
      <p class="muted">Sign in to report incidents and track status updates.</p>
      <div class="tabs">
        <button class="btn tab ${sessionMode === "login" ? "active" : ""}" id="tabLogin">Login</button>
        <button class="btn tab ${sessionMode === "signup" ? "active" : ""}" id="tabSignup">Sign Up</button>
      </div>
      <div class="field"><label>Name</label><input id="nameInput" placeholder="Your name" /></div>
      <div class="field"><label>Email</label><input id="emailInput" type="email" placeholder="you@domain.com" /></div>
      <div class="field"><label>Password</label><input id="passwordInput" type="password" placeholder="Minimum 8 characters" /></div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-primary" id="authSubmit">${sessionMode === "login" ? "Login" : "Create Account"}</button>
        <button class="btn btn-secondary" id="guestBtn">Demo citizen login</button>
      </div>
      <p class="muted" id="authNotice"></p>
    </section>
  `;
}
