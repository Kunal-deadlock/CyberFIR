export function Navbar(session, profile) {
  const userLabel = session?.user?.email ? profile?.full_name || session.user.email : "Not signed in";
  const isAuthority = profile?.role === "authority" || profile?.role === "super_admin";

  return `
    <nav class="navbar container">
      <a href="#/" class="brand">
        <span class="brand-badge">C</span>
        <span>CyberFIR</span>
      </a>
      <div class="nav-links">
        <a href="#/dashboard">Dashboard</a>
        <a href="#/report">Report</a>
        ${isAuthority ? `<a href="#/admin">Admin</a>` : ""}
        <a href="#/auth" id="signOutLink">${session?.user ? "Sign out" : "Sign in"}</a>
        <span class="muted">${userLabel}</span>
      </div>
    </nav>
  `;
}
