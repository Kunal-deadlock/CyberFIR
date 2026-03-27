import { requireSupabase, isSupabaseConfigured } from "./supabase.js";

const FALLBACK_KEYS = {
  session: "cyberfir_session",
  profile: "cyberfir_profile",
  cases: "cyberfir_cases"
};

const fallbackStages = ["submitted", "triaged", "under_investigation", "action_taken", "closed"];

function readJson(key, fallbackValue) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallbackValue));
  } catch (_) {
    return fallbackValue;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function makeCaseCode() {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `CYB-${year}-${random}`;
}

function normalizeStatus(status) {
  return status?.replaceAll("_", " ") || "submitted";
}

function urgencyFromDescription(text = "") {
  const lower = text.toLowerCase();
  if (/(money|bank|stolen|hacked|ransom|threat|child exploitation)/.test(lower)) return "high";
  if (/(scam|phishing|abuse|impersonation|harassment)/.test(lower)) return "medium";
  return "low";
}

async function fallbackAuth(email, fullName) {
  const session = { user: { id: crypto.randomUUID(), email } };
  const profile = { id: session.user.id, full_name: fullName || "Citizen", role: "citizen", email };
  writeJson(FALLBACK_KEYS.session, session);
  writeJson(FALLBACK_KEYS.profile, profile);
  return { session, profile };
}

export async function signUp({ email, password, fullName }) {
  if (!isSupabaseConfigured) return fallbackAuth(email, fullName);
  const db = requireSupabase();
  const { data, error } = await db.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName || "Citizen" }
    }
  });
  if (error) throw error;
  return data;
}

export async function signIn({ email, password }) {
  if (!isSupabaseConfigured) return fallbackAuth(email);
  const db = requireSupabase();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  if (!isSupabaseConfigured) {
    localStorage.removeItem(FALLBACK_KEYS.session);
    localStorage.removeItem(FALLBACK_KEYS.profile);
    return;
  }
  const db = requireSupabase();
  const { error } = await db.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  if (!isSupabaseConfigured) {
    return readJson(FALLBACK_KEYS.session, null);
  }
  const db = requireSupabase();
  const { data, error } = await db.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getProfile(userId) {
  if (!isSupabaseConfigured) {
    return readJson(FALLBACK_KEYS.profile, null);
  }
  const db = requireSupabase();
  const { data, error } = await db
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}

export async function listCases(user, filters = {}) {
  if (!isSupabaseConfigured) {
    const items = readJson(FALLBACK_KEYS.cases, []);
    return items.filter((item) => {
      if (filters.status && filters.status !== "all" && item.status !== filters.status) return false;
      if (filters.crime_type && filters.crime_type !== "all" && item.crime_type !== filters.crime_type) return false;
      if (user?.role === "authority") return true;
      return item.reporter_id === user?.id;
    });
  }

  const db = requireSupabase();
  let query = db
    .from("cases")
    .select("id, case_code, crime_type, title, description, status, priority, created_at, incident_date, reporter_id")
    .order("created_at", { ascending: false });

  if (filters.status && filters.status !== "all") query = query.eq("status", filters.status);
  if (filters.crime_type && filters.crime_type !== "all") query = query.eq("crime_type", filters.crime_type);
  if (user?.role !== "authority") query = query.eq("reporter_id", user?.id);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getCaseById(id) {
  if (!isSupabaseConfigured) {
    const caseItem = readJson(FALLBACK_KEYS.cases, []).find((item) => item.id === id);
    return { caseItem, events: caseItem?.events || [], evidence: caseItem?.evidence_files || [] };
  }

  const db = requireSupabase();
  const [{ data: caseItem, error: caseError }, { data: events, error: eventsError }, { data: evidence, error: evError }] =
    await Promise.all([
      db
        .from("cases")
        .select("id, case_code, crime_type, title, description, status, priority, created_at, incident_date, incident_location")
        .eq("id", id)
        .single(),
      db
        .from("case_events")
        .select("id, event_type, from_status, to_status, note, created_at")
        .eq("case_id", id)
        .order("created_at", { ascending: true }),
      db
        .from("evidence_files")
        .select("id, file_name, mime_type, file_size, file_path, created_at")
        .eq("case_id", id)
        .order("created_at", { ascending: false })
    ]);
  if (caseError) throw caseError;
  if (eventsError) throw eventsError;
  if (evError) throw evError;
  return { caseItem, events: events || [], evidence: evidence || [] };
}

async function uploadEvidence(caseId, files) {
  const db = requireSupabase();
  const rows = [];
  for (const file of files) {
    const path = `${caseId}/${crypto.randomUUID()}-${file.name}`;
    const { error: uploadErr } = await db.storage.from("evidence-prod").upload(path, file, { upsert: false });
    if (uploadErr) throw uploadErr;
    rows.push({
      case_id: caseId,
      file_path: path,
      file_name: file.name,
      file_size: file.size || 0,
      mime_type: file.type || "application/octet-stream"
    });
  }
  if (rows.length) {
    const { error } = await db.from("evidence_files").insert(rows);
    if (error) throw error;
  }
}

export async function createCase(userId, draft) {
  const payload = {
    case_code: makeCaseCode(),
    reporter_id: draft.is_anonymous ? null : userId,
    is_anonymous: Boolean(draft.is_anonymous),
    crime_type: draft.crime_type,
    title: draft.title,
    description: draft.description,
    incident_date: draft.incident_date || null,
    incident_location: draft.incident_location || null,
    status: "submitted",
    priority: urgencyFromDescription(draft.description)
  };

  if (!isSupabaseConfigured) {
    const items = readJson(FALLBACK_KEYS.cases, []);
    const caseItem = {
      ...payload,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      events: [
        {
          id: crypto.randomUUID(),
          event_type: "status_change",
          from_status: null,
          to_status: "submitted",
          note: "Case submitted by reporter",
          created_at: new Date().toISOString()
        }
      ],
      evidence_files: (draft.evidence_files || []).map((file) => ({
        id: crypto.randomUUID(),
        file_name: file.name,
        file_size: file.size || 0,
        mime_type: file.type || "application/octet-stream",
        file_path: `local/${file.name}`,
        created_at: new Date().toISOString()
      }))
    };
    writeJson(FALLBACK_KEYS.cases, [caseItem, ...items]);
    return caseItem;
  }

  const db = requireSupabase();
  const { data, error } = await db.from("cases").insert(payload).select("*").single();
  if (error) throw error;
  await db.from("case_events").insert({
    case_id: data.id,
    event_type: "status_change",
    from_status: null,
    to_status: "submitted",
    note: "Case submitted by reporter"
  });
  await uploadEvidence(data.id, draft.evidence_files || []);
  return data;
}

export async function updateCaseStatus(caseId, toStatus, note = "") {
  if (!fallbackStages.includes(toStatus)) throw new Error("Invalid status transition target.");

  if (!isSupabaseConfigured) {
    const items = readJson(FALLBACK_KEYS.cases, []);
    const item = items.find((entry) => entry.id === caseId);
    if (!item) throw new Error("Case not found");
    const from = item.status;
    item.status = toStatus;
    item.events = item.events || [];
    item.events.push({
      id: crypto.randomUUID(),
      event_type: "status_change",
      from_status: from,
      to_status: toStatus,
      note: note || `Status changed to ${normalizeStatus(toStatus)}`,
      created_at: new Date().toISOString()
    });
    writeJson(FALLBACK_KEYS.cases, items);
    return item;
  }

  const db = requireSupabase();
  const { data: current, error: currentErr } = await db.from("cases").select("status").eq("id", caseId).single();
  if (currentErr) throw currentErr;

  const { error: updateErr } = await db.from("cases").update({ status: toStatus }).eq("id", caseId);
  if (updateErr) throw updateErr;

  const { error: eventErr } = await db.from("case_events").insert({
    case_id: caseId,
    event_type: "status_change",
    from_status: current.status,
    to_status: toStatus,
    note: note || `Status changed to ${normalizeStatus(toStatus)}`
  });
  if (eventErr) throw eventErr;
}
