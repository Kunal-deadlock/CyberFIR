import { Navbar } from "./components/Navbar.js";
import { bindStepFormEvents } from "./components/StepForm.js";
import { LandingPage } from "./pages/Landing.js";
import { AuthPage } from "./pages/Auth.js";
import { ReportPage } from "./pages/Report.js";
import { DashboardPage } from "./pages/Dashboard.js";
import { ComplaintDetailPage } from "./pages/ComplaintDetail.js";
import {
  signIn,
  signUp,
  signOut,
  getSession,
  getProfile,
  listCases,
  getCaseById,
  createCase,
  updateCaseStatus
} from "./lib/api.js";
import { isSupabaseConfigured } from "./lib/supabase.js";

const defaultDraft = () => ({
  crime_type: "fraud",
  title: "",
  description: "",
  incident_date: "",
  incident_location: "",
  evidence_files: [],
  is_anonymous: false
});

const state = {
  session: null,
  profile: null,
  complaints: [],
  activeCase: null,
  authMode: "login",
  reportStep: 0,
  reportDraft: defaultDraft(),
  filters: { status: "all", crime_type: "all" },
  loading: true,
  notice: ""
};

function setState(partial) {
  Object.assign(state, partial);
}

function path() {
  return window.location.hash.replace(/^#/, "") || "/";
}

async function loadBootstrapData() {
  setState({ loading: true });
  try {
    const session = await getSession();
    let profile = null;
    if (session?.user?.id) {
      profile = await getProfile(session.user.id);
    }
    const complaints = session?.user?.id ? await listCases({ id: session.user.id, role: profile?.role || "citizen" }, state.filters) : [];
    setState({ session, profile, complaints, loading: false });
  } catch (error) {
    setState({ loading: false, notice: error.message || "Failed to initialize app." });
  }
}

async function appContent() {
  const current = path();

  if (current === "/") return LandingPage();
  if (current === "/auth") return AuthPage(state.authMode);
  if (!state.session?.user) return AuthPage(state.authMode);

  if (current === "/report") return ReportPage(state, saveComplaint);
  if (current === "/dashboard" || current === "/track" || current === "/admin") {
    if (current === "/admin" && state.profile?.role !== "authority" && state.profile?.role !== "super_admin") {
      return `<section class="section container"><h2>Access denied</h2><p class="muted">Only authority users can access the admin workspace.</p></section>`;
    }
    const refreshed = await listCases({ id: state.session.user.id, role: state.profile?.role || "citizen" }, state.filters);
    setState({ complaints: refreshed });
    return DashboardPage(state.complaints, state.filters, state.profile);
  }
  if (current.startsWith("/case/")) {
    const id = current.split("/")[2];
    const complaint = await getCaseById(id);
    setState({ activeCase: complaint });
    return ComplaintDetailPage(complaint, state.profile);
  }

  return `<section class="section container"><h2>Page Not Found</h2><a class="btn btn-secondary" href="#/">Back Home</a></section>`;
}

async function render() {
  const app = document.querySelector("#app");
  const content = state.loading ? `<section class="section container"><p>Loading...</p></section>` : await appContent();

  app.innerHTML = `
    ${Navbar(state.session, state.profile)}
    ${state.notice ? `<section class="section container"><div class="warning">${state.notice}</div></section>` : ""}
    ${!isSupabaseConfigured ? `<section class="section container"><div class="warning">Supabase config missing. Running in local fallback mode.</div></section>` : ""}
    ${content}
    <div class="footer-note">CyberFIR: secure reporting, evidence, and tracking.</div>
  `;
  bindEvents();
}

function bindEvents() {
  const tabLogin = document.querySelector("#tabLogin");
  const tabSignup = document.querySelector("#tabSignup");
  const authSubmit = document.querySelector("#authSubmit");
  const guestBtn = document.querySelector("#guestBtn");
  const signOutLink = document.querySelector("#signOutLink");

  if (tabLogin)
    tabLogin.addEventListener("click", () => {
      setState({ authMode: "login" });
      render();
    });
  if (tabSignup)
    tabSignup.addEventListener("click", () => {
      setState({ authMode: "signup" });
      render();
    });

  if (authSubmit) {
    authSubmit.addEventListener("click", async () => {
      const fullName = document.querySelector("#nameInput")?.value.trim() || "User";
      const email = document.querySelector("#emailInput")?.value.trim();
      const password = document.querySelector("#passwordInput")?.value;
      if (!email) {
        alert("Please enter an email.");
        return;
      }
      if (!password || password.length < 8) {
        alert("Password must be at least 8 characters.");
        return;
      }
      setState({ loading: true, notice: "" });
      try {
        if (state.authMode === "signup") {
          await signUp({ email, password, fullName });
        }
        await signIn({ email, password });
        await loadBootstrapData();
      } catch (error) {
        setState({ notice: error.message || "Authentication failed." });
      } finally {
        setState({ loading: false });
      }
      window.location.hash = "/dashboard";
    });
  }

  if (guestBtn) {
    guestBtn.addEventListener("click", async () => {
      try {
        await signIn({ email: "citizen@example.com", password: "password123" });
      } catch (_) {
        await signUp({ email: "citizen@example.com", password: "password123", fullName: "Demo Citizen" });
        await signIn({ email: "citizen@example.com", password: "password123" });
      }
      await loadBootstrapData();
      window.location.hash = "/dashboard";
    });
  }

  if (signOutLink && state.session?.user) {
    signOutLink.addEventListener("click", async (event) => {
      event.preventDefault();
      await signOut();
      setState({ session: null, profile: null, complaints: [] });
      window.location.hash = "/auth";
      render();
    });
  }

  if (path() === "/report") {
    bindStepFormEvents(state, setState, render, saveComplaint);
  }

  const statusFilter = document.querySelector("#statusFilter");
  const typeFilter = document.querySelector("#typeFilter");
  if (statusFilter) {
    statusFilter.addEventListener("change", async (e) => {
      setState({ filters: { ...state.filters, status: e.target.value } });
      await render();
    });
  }
  if (typeFilter) {
    typeFilter.addEventListener("change", async (e) => {
      setState({ filters: { ...state.filters, crime_type: e.target.value } });
      await render();
    });
  }

  const updateStatusBtn = document.querySelector("#updateStatusBtn");
  if (updateStatusBtn) {
    updateStatusBtn.addEventListener("click", async () => {
      const caseId = updateStatusBtn.dataset.caseId;
      const status = document.querySelector("#statusUpdateSelect")?.value;
      const note = document.querySelector("#statusNoteInput")?.value || "";
      try {
        await updateCaseStatus(caseId, status, note);
        await render();
      } catch (error) {
        alert(error.message || "Unable to update case status.");
      }
    });
  }
}

async function saveComplaint() {
  const draft = state.reportDraft;
  if (!state.session?.user?.id) {
    alert("Please sign in first.");
    return;
  }
  if (!draft.title.trim() || !draft.description.trim()) {
    alert("Please provide case title and description.");
    return;
  }
  try {
    setState({ loading: true });
    const created = await createCase(state.session.user.id, draft);
    setState({ reportStep: 0, reportDraft: defaultDraft(), loading: false });
    window.location.hash = `/case/${created.id}`;
  } catch (error) {
    setState({ loading: false, notice: error.message || "Failed to create case." });
  }
}

window.addEventListener("hashchange", render);

if (!window.location.hash) window.location.hash = "/";
loadBootstrapData().then(render);
