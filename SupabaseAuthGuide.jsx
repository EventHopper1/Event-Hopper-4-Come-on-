import { useState } from "react";

const C = {
  yellow: "#F9D923", blue: "#2E8BC0", pink: "#F4A7B9",
  dark: "#1a1a2e", gray: "#6b7280", green: "#27ae60",
  red: "#e55555", orange: "#f97316", purple: "#a855f7",
  bg: "#0f1117", surface: "#1a1d2e", border: "rgba(255,255,255,0.08)",
};

const FILES = [
  {
    key: "supabaseClient",
    icon: "🔌", title: "supabaseClient.js",
    badge: "Core", badgeColor: C.blue,
    path: "src/lib/supabaseClient.js",
    desc: "Single Supabase client shared across the whole app. Session persistence enabled.",
    usedIn: ["AuthProvider.jsx", "authService.js", "all hooks"],
    code: `import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,      // Stay logged in on refresh
    autoRefreshToken: true,    // Auto-refresh expired tokens
    detectSessionInUrl: true,  // Handle password reset links
  },
});`,
  },
  {
    key: "authProvider",
    icon: "🌐", title: "AuthProvider.jsx",
    badge: "Core", badgeColor: C.blue,
    path: "src/context/AuthProvider.jsx",
    desc: "Wraps the whole app. Listens for auth changes, loads user + organizer profile from the database.",
    usedIn: ["App.jsx (wrap root)"],
    code: `import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession]       = useState(null);
  const [user, setUser]             = useState(null);
  const [orgProfile, setOrgProfile] = useState(null);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    // Get session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) fetchProfile(session.user.id);
      else setLoading(false);
    });

    // Listen for login / logout / token refresh
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        if (session?.user) await fetchProfile(session.user.id);
        else { setUser(null); setOrgProfile(null); setLoading(false); }
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    const { data: userRow } = await supabase
      .from("users").select("*").eq("id", userId).single();
    setUser(userRow);
    if (userRow?.role === "organizer") {
      const { data: org } = await supabase
        .from("organizer_profiles").select("*").eq("user_id", userId).single();
      setOrgProfile(org);
    }
    setLoading(false);
  }

  return (
    <AuthContext.Provider value={{
      session, user, orgProfile, loading,
      isLoggedIn: !!session,
      isOrganizer: user?.role === "organizer",
      isAdmin: user?.role === "admin",
      isApproved: orgProfile?.approval_status === "approved",
      isPending: orgProfile?.approval_status === "pending",
      refetch: () => session?.user && fetchProfile(session.user.id),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside <AuthProvider>");
  return ctx;
}`,
  },
  {
    key: "authService",
    icon: "⚙️", title: "authService.js",
    badge: "Core", badgeColor: C.blue,
    path: "src/lib/authService.js",
    desc: "All auth actions in one place — login, signup, logout, password reset, guest vendor creation.",
    usedIn: ["OrgLogin", "OrgSignUp", "ForgotPassword", "Checkout"],
    code: `import { supabase } from "./supabaseClient";

// ── ORGANIZER SIGNUP ─────────────────────────────────────────────
export async function signUpOrganizer({ email, password, firstName,
  lastName, businessName, businessType, city, state, website,
  eventDescription, howDidYouHear }) {

  // 1. Create Supabase Auth user
  const { data: auth, error } = await supabase.auth.signUp({
    email, password,
    options: { emailRedirectTo: \`\${window.location.origin}/auth/callback\` }
  });
  if (error) throw error;

  // 2. Create our users table row
  await supabase.from("users").insert({
    id: auth.user.id, email,
    full_name: \`\${firstName} \${lastName}\`,
    role: "organizer", account_type: "registered",
    is_active: true, account_claimed: true,
  });

  // 3. Create organizer profile — starts as "pending"
  await supabase.from("organizer_profiles").insert({
    user_id: auth.user.id, first_name: firstName, last_name: lastName,
    business_name: businessName, business_type: businessType,
    city, state, website, event_description: eventDescription,
    how_did_you_hear: howDidYouHear, approval_status: "pending",
  });

  return { userId: auth.user.id };
}

// ── LOGIN ────────────────────────────────────────────────────────
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

// ── LOGOUT ───────────────────────────────────────────────────────
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// ── PASSWORD RESET ───────────────────────────────────────────────
export async function sendPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: \`\${window.location.origin}/auth/reset-password\`,
  });
  if (error) throw error;
}

// ── GUEST VENDOR (from checkout — no password needed) ────────────
export async function findOrCreateGuestVendor({ email, fullName,
  businessName, phone, whatTheySell }) {
  const res = await fetch(\`\${import.meta.env.VITE_API_URL}/api/vendors/find-or-create\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, fullName, businessName, phone, whatTheySell }),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error);
  return result; // { vendorId, isReturning, claimToken }
}`,
  },
  {
    key: "protectedRoute",
    icon: "🛡️", title: "ProtectedRoute.jsx",
    badge: "Security", badgeColor: C.red,
    path: "src/components/ProtectedRoute.jsx",
    desc: "Blocks pages by role. Handles loading state, wrong role, and pending approval.",
    usedIn: ["OrgDashboard", "OrgCreate", "AdminMapStudio"],
    code: `import { useAuth } from "../context/AuthProvider";

// Usage:
//   <ProtectedRoute role="organizer" requireApproved>
//     <OrgDashboard />
//   </ProtectedRoute>

export function ProtectedRoute({ children, role, requireApproved, onUnauthorized }) {
  const { loading, isLoggedIn, user, isApproved, isPending } = useAuth();

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center",
      justifyContent:"center", minHeight:"100vh", background:"#0f1117" }}>
      <span style={{ color:"#F9D923", fontFamily:"monospace" }}>Loading...</span>
    </div>
  );

  if (!isLoggedIn) { onUnauthorized?.("login"); return null; }
  if (role && user?.role !== role) { onUnauthorized?.("wrong_role"); return null; }
  if (requireApproved && isPending) { onUnauthorized?.("pending"); return null; }

  return children;
}`,
  },
  {
    key: "boothHook",
    icon: "🗺️", title: "useBoothAvailability.js",
    badge: "Real-time", badgeColor: C.orange,
    path: "src/hooks/useBoothAvailability.js",
    desc: "Live booth updates. When Vendor A books booth 7, Vendor B sees it go red instantly.",
    usedIn: ["BoothMap component — replace makeBooths()"],
    code: `import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export function useBoothAvailability(eventId) {
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    // 1. Fetch initial booth data from database
    async function fetchBooths() {
      const { data } = await supabase
        .from("booths")
        .select("id, booth_number, x_position, y_position, tier, price, status")
        .eq("event_id", eventId)
        .order("booth_number");

      setBooths(data?.map(b => ({
        id: b.booth_number, dbId: b.id,
        x: b.x_position, y: b.y_position,
        tier: b.tier, price: b.price,
        status: b.status === "taken" ? "taken" : "available",
      })) || []);
      setLoading(false);
    }

    fetchBooths();

    // 2. Real-time subscription — updates instantly when booth is booked
    const channel = supabase
      .channel(\`booths_\${eventId}\`)
      .on("postgres_changes", {
        event: "UPDATE", schema: "public", table: "booths",
        filter: \`event_id=eq.\${eventId}\`,
      }, (payload) => {
        setBooths(prev => prev.map(b =>
          b.dbId === payload.new.id
            ? { ...b, status: payload.new.status === "taken" ? "taken" : "available" }
            : b
        ));
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [eventId]);

  return { booths, loading };
}`,
  },
  {
    key: "orgData",
    icon: "📊", title: "useOrganizerData.js",
    badge: "Real-time", badgeColor: C.orange,
    path: "src/hooks/useOrganizerData.js",
    desc: "Replaces mock orgEvents array in OrgDashboard. Fetches events + bookings + revenue live.",
    usedIn: ["OrgDashboard — replace MOCK_BOOKINGS + orgEvents"],
    code: `import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthProvider";

export function useOrganizerEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    fetchEvents();

    // Real-time — dashboard updates when new bookings come in
    const channel = supabase
      .channel("organizer_bookings")
      .on("postgres_changes", {
        event: "INSERT", schema: "public", table: "bookings",
      }, () => fetchEvents())
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [user?.id]);

  async function fetchEvents() {
    const { data } = await supabase
      .from("events")
      .select(\`*, bookings(status, amount_paid)\`)
      .eq("organizer_id", user.id)
      .order("date", { ascending: true });

    setEvents((data || []).map(ev => ({
      id: ev.id, name: ev.name,
      date: new Date(ev.date).toLocaleDateString("en-US",
        { month:"short", day:"numeric", year:"numeric" }),
      location: \`\${ev.city}, \${ev.state}\`,
      status: ev.status === "published" ? "live" : ev.status,
      totalSpots: ev.total_booths,
      bookings: ev.bookings?.filter(b => b.status === "confirmed").length || 0,
      revenue: ev.bookings?.filter(b => b.status === "confirmed")
        .reduce((s, b) => s + (b.amount_paid || 0), 0) || 0,
    })));
    setLoading(false);
  }

  return { events, loading };
}`,
  },
  {
    key: "rlsPolicies",
    icon: "🔒", title: "rls_policies.sql",
    badge: "Security", badgeColor: C.red,
    path: "Supabase SQL Editor → paste & run",
    desc: "Row Level Security policies. Vendors see only their bookings. Organizers see only their events. Admins see everything.",
    usedIn: ["Run once in Supabase Dashboard → SQL Editor"],
    code: `-- Enable RLS on all tables
ALTER TABLE users              ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE events             ENABLE ROW LEVEL SECURITY;
ALTER TABLE booths             ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings           ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments           ENABLE ROW LEVEL SECURITY;

-- Helper: check if current user is admin
CREATE OR REPLACE FUNCTION is_admin() RETURNS BOOLEAN AS $$
  SELECT EXISTS(SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin');
$$ LANGUAGE SQL SECURITY DEFINER;

-- USERS: read own row only
CREATE POLICY "users_select_own" ON users FOR SELECT
  USING (id = auth.uid() OR is_admin());

-- EVENTS: anyone can read published events
CREATE POLICY "events_select_public" ON events FOR SELECT
  USING (status = 'published' OR organizer_id = auth.uid() OR is_admin());

-- EVENTS: only approved organizers can create
CREATE POLICY "events_insert_organizer" ON events FOR INSERT
  WITH CHECK (organizer_id = auth.uid() AND EXISTS(
    SELECT 1 FROM organizer_profiles
    WHERE user_id = auth.uid() AND approval_status = 'approved'
  ));

-- BOOTHS: anyone can read booth availability
CREATE POLICY "booths_select_public" ON booths FOR SELECT
  USING (event_id IN (SELECT id FROM events WHERE status = 'published')
    OR is_admin());

-- BOOKINGS: vendors see own, organizers see their events
CREATE POLICY "bookings_select_vendor" ON bookings FOR SELECT
  USING (vendor_id = auth.uid() OR is_admin());

CREATE POLICY "bookings_select_organizer" ON bookings FOR SELECT
  USING (event_id IN (SELECT id FROM events WHERE organizer_id = auth.uid()));

-- BOOKINGS: vendors can create bookings
CREATE POLICY "bookings_insert" ON bookings FOR INSERT
  WITH CHECK (vendor_id = auth.uid());

-- PAYMENTS: vendors see own payments only
CREATE POLICY "payments_select_own" ON payments FOR SELECT
  USING (booking_id IN (SELECT id FROM bookings WHERE vendor_id = auth.uid())
    OR is_admin());`,
  },
  {
    key: "appWiring",
    icon: "🔧", title: "App.jsx wiring",
    badge: "Setup", badgeColor: C.green,
    path: "src/App.jsx",
    desc: "One change to your root file. Wrap everything in AuthProvider and replace mock signIn/signOut calls.",
    usedIn: ["Root App.jsx"],
    code: `import { AuthProvider } from "./context/AuthProvider";
import EventHopperPlatform from "./pages/EventHopperPlatform";

// Wrap your whole app in AuthProvider — that's it!
export default function App() {
  return (
    <AuthProvider>
      <EventHopperPlatform />
    </AuthProvider>
  );
}

// ── Then in OrgLogin — replace mock handleLogin: ─────────────────
import { signIn } from "../lib/authService";

const handleLogin = async () => {
  try {
    setLoading(true);
    await signIn(email, password);
    // AuthProvider's onAuthStateChange fires automatically
    // Updates user/profile → ProtectedRoute lets them through
  } catch (err) {
    setErr(err.message.includes("Invalid")
      ? "Invalid email or password." : err.message);
  } finally { setLoading(false); }
};

// ── In OrgSignUp — replace mock handleSignUp: ────────────────────
import { signUpOrganizer } from "../lib/authService";

const handleSignUp = async () => {
  await signUpOrganizer({ email, password, firstName, ...rest });
  onSuccess({ email, businessName, firstName });
};

// ── In nav Sign Out button: ──────────────────────────────────────
import { signOut } from "../lib/authService";
<button onClick={signOut}>Sign Out</button>`,
  },
];

const SETUP_STEPS = [
  { n: 1, icon: "🌐", label: "Create Supabase project", detail: "supabase.com → New Project → copy your URL + anon key", color: C.blue },
  { n: 2, icon: "🗄️", label: "Run database schema SQL", detail: "Open DatabaseSchema.jsx → switch to SQL view → paste into Supabase SQL Editor → Run", color: C.blue },
  { n: 3, icon: "🔒", label: "Run RLS policies SQL", detail: "Copy rls_policies.sql from File 7 below → paste into Supabase SQL Editor → Run", color: C.red },
  { n: 4, icon: "📝", label: "Create .env file", detail: "VITE_SUPABASE_URL=https://xxxx.supabase.co\nVITE_SUPABASE_ANON_KEY=eyJ...", color: C.yellow },
  { n: 5, icon: "📦", label: "Install Supabase package", detail: "npm install @supabase/supabase-js", color: C.green },
  { n: 6, icon: "📁", label: "Copy the 8 files below into src/", detail: "Create each file at the path shown — paste the code snippet", color: C.orange },
  { n: 7, icon: "🔧", label: "Wrap App.jsx in AuthProvider", detail: "See File 8 — one import + one wrapper tag", color: C.green },
];

const AUTH_FLOW = [
  { step: "App loads", detail: "AuthProvider → getSession() checks localStorage", color: C.blue },
  { step: "Session found", detail: "fetchProfile() loads users + organizer_profiles rows", color: C.green },
  { step: "No session", detail: "user = null → vendor landing page renders freely", color: C.gray },
  { step: "Organizer logs in", detail: "signIn() → onAuthStateChange → fetchProfile() → dashboard", color: C.yellow },
  { step: "Organizer signs up", detail: "signUpOrganizer() creates auth + users + organizer_profiles (pending)", color: C.purple },
  { step: "Pending approval", detail: "approval_status = 'pending' → ProtectedRoute blocks dashboard", color: C.red },
  { step: "Admin approves", detail: "approval_status = 'approved' → organizer can access dashboard", color: C.green },
  { step: "Vendor at checkout", detail: "findOrCreateGuestVendor() → guest user, no password required", color: C.orange },
  { step: "Vendor claims account", detail: "claimGuestAccount() → sets password, account_type = 'registered'", color: C.blue },
  { step: "Logout", detail: "signOut() → onAuthStateChange → clears all state", color: C.gray },
];

export default function SupabaseAuthGuide() {
  const [activeFile, setActiveFile] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [tab, setTab] = useState("setup");

  const copyCode = (key, code) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'Georgia', serif", color: "#f0f0f0" }}>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${C.dark}, #0a0d18)`, borderBottom: `3px solid ${C.yellow}`, padding: "20px 24px" }}>
        <div style={{ maxWidth: 920, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: C.yellow, border: `2.5px solid ${C.dark}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🦗</div>
            <div>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.yellow, letterSpacing: 2, textTransform: "uppercase" }}>Event Hopper · Admin</div>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: "#fff" }}>Supabase Auth Integration</h1>
            </div>
            <span style={{ fontSize: 9, background: `${C.red}20`, color: C.red, padding: "3px 10px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, border: `1px solid ${C.red}33`, marginLeft: 6 }}>🔒 Dev Reference</span>
          </div>
          <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0, lineHeight: 1.7 }}>
            8 files that wire real Supabase authentication into every part of the platform. Follow the setup steps, copy each file, and your auth is live.
          </p>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 24px" }}>
        <div style={{ maxWidth: 920, margin: "0 auto", display: "flex", gap: 0 }}>
          {[["setup", "⚡ Setup Steps"], ["files", "📁 Code Files"], ["flow", "🔄 Auth Flow"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{ padding: "12px 20px", background: "transparent", border: "none", borderBottom: `3px solid ${tab === key ? C.yellow : "transparent"}`, color: tab === key ? C.yellow : C.gray, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace", transition: "all 0.15s" }}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 920, margin: "0 auto", padding: "24px 22px 60px" }}>

        {/* ── SETUP TAB ── */}
        {tab === "setup" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 18px", fontFamily: "'Georgia', serif" }}>Complete these 7 steps before writing any code</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {SETUP_STEPS.map(({ n, icon, label, detail, color }) => (
                <div key={n} style={{ background: C.surface, borderRadius: 12, padding: "16px 20px", border: `1.5px solid ${C.border}`, display: "flex", gap: 16, alignItems: "flex-start" }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0, border: `2px solid ${C.dark}` }}>{icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color, fontWeight: 800 }}>STEP {n}</span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif", marginBottom: 4 }}>{label}</div>
                    <pre style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{detail}</pre>
                  </div>
                </div>
              ))}
            </div>

            {/* Env variables box */}
            <div style={{ marginTop: 20, background: "#0d1117", borderRadius: 12, padding: "18px", border: `1.5px solid ${C.yellow}33` }}>
              <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.yellow, fontWeight: 800, marginBottom: 10, letterSpacing: 1 }}>📝 .ENV FILE — Create this in your project root</div>
              <pre style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#a5b4c8", margin: 0, lineHeight: 2 }}>
                <span style={{ color: C.blue }}>VITE_SUPABASE_URL</span>=https://xxxx.supabase.co{"\n"}
                <span style={{ color: C.blue }}>VITE_SUPABASE_ANON_KEY</span>=eyJhbGciOiJIUzI1NiIs...{"\n"}
                <span style={{ color: C.green }}>VITE_STRIPE_PUBLISHABLE_KEY</span>=pk_live_...{"\n"}
                <span style={{ color: C.green }}>VITE_API_URL</span>=https://your-api.railway.app{"\n"}
                <span style={{ color: C.orange }}># Server side only — never expose these to frontend</span>{"\n"}
                <span style={{ color: C.red }}>STRIPE_SECRET_KEY</span>=sk_live_...{"\n"}
                <span style={{ color: C.red }}>STRIPE_WEBHOOK_SECRET</span>=whsec_...{"\n"}
                <span style={{ color: C.red }}>SUPABASE_SERVICE_KEY</span>=eyJhbGciOiJIUzI1NiIs...{"\n"}
                <span style={{ color: C.red }}>RESEND_API_KEY</span>=re_...
              </pre>
            </div>
          </div>
        )}

        {/* ── FILES TAB ── */}
        {tab === "files" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px", fontFamily: "'Georgia', serif" }}>8 files to create in your src/ folder</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Click any file to expand its code. Hit Copy to grab it.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {FILES.map(file => {
                const isOpen = activeFile === file.key;
                return (
                  <div key={file.key} style={{ background: C.surface, borderRadius: 12, border: `1.5px solid ${isOpen ? file.badgeColor : C.border}`, overflow: "hidden", transition: "border 0.2s", boxShadow: isOpen ? `0 0 0 3px ${file.badgeColor}15` : "none" }}>
                    {/* Header row */}
                    <div onClick={() => setActiveFile(isOpen ? null : file.key)}
                      style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", flexWrap: "wrap", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{ fontSize: 20 }}>{file.icon}</span>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                            <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace" }}>{file.title}</span>
                            <span style={{ fontSize: 9, background: `${file.badgeColor}20`, color: file.badgeColor, padding: "2px 8px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700 }}>{file.badge}</span>
                          </div>
                          <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>📁 {file.path}</span>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>{file.desc}</span>
                        <span style={{ fontSize: 16, color: isOpen ? file.badgeColor : C.gray, transition: "transform 0.2s", transform: isOpen ? "rotate(180deg)" : "none", display: "inline-block" }}>▼</span>
                      </div>
                    </div>

                    {/* Expanded code */}
                    {isOpen && (
                      <div>
                        {/* Used in */}
                        <div style={{ padding: "0 18px 12px", display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray }}>Used in:</span>
                          {file.usedIn.map(u => (
                            <span key={u} style={{ fontSize: 9, background: "rgba(255,255,255,0.05)", color: "#9ca3af", padding: "2px 8px", borderRadius: 20, fontFamily: "'Courier New', monospace" }}>{u}</span>
                          ))}
                        </div>

                        {/* Code block */}
                        <div style={{ position: "relative", margin: "0 18px 18px" }}>
                          <div style={{ position: "absolute", top: 10, right: 10, zIndex: 10 }}>
                            <button onClick={() => copyCode(file.key, file.code)}
                              style={{ background: copiedKey === file.key ? `${C.green}20` : "rgba(255,255,255,0.08)", border: `1px solid ${copiedKey === file.key ? C.green : "rgba(255,255,255,0.1)"}`, borderRadius: 7, padding: "5px 12px", fontSize: 10, cursor: "pointer", fontFamily: "'Courier New', monospace", color: copiedKey === file.key ? C.green : "#9ca3af", fontWeight: 700, transition: "all 0.2s" }}>
                              {copiedKey === file.key ? "✓ Copied!" : "Copy"}
                            </button>
                          </div>
                          <pre style={{ background: "#0d1117", borderRadius: 9, padding: "16px 14px", fontSize: 10, fontFamily: "'Courier New', monospace", color: "#e2e8f0", overflowX: "auto", margin: 0, lineHeight: 1.75, border: `1px solid ${C.border}`, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                            {file.code.split("\n").map((line, i) => {
                              let color = "#e2e8f0";
                              if (line.trim().startsWith("//") || line.trim().startsWith("--")) color = "#4b5563";
                              else if (line.includes("import ") || line.includes("export ")) color = C.blue;
                              else if (line.includes("async ") || line.includes("await ") || line.includes("const ") || line.includes("return ")) color = "#c084fc";
                              else if (line.includes("CREATE ") || line.includes("ALTER ") || line.includes("POLICY")) color = C.yellow;
                              return <span key={i} style={{ color }}>{line}{"\n"}</span>;
                            })}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── FLOW TAB ── */}
        {tab === "flow" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px", fontFamily: "'Georgia', serif" }}>How auth flows through the platform</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Every auth event and what happens in the app as a result.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 0, background: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, overflow: "hidden" }}>
              {AUTH_FLOW.map(({ step, detail, color }, i) => (
                <div key={step} style={{ display: "flex", gap: 16, padding: "14px 20px", borderBottom: i < AUTH_FLOW.length - 1 ? `1px solid ${C.border}` : "none", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: color, border: `2px solid ${color}44`, flexShrink: 0 }} />
                    {i < AUTH_FLOW.length - 1 && <div style={{ width: 2, height: 28, background: `${color}22`, marginTop: 3 }} />}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif", marginBottom: 3 }}>{step}</div>
                    <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, lineHeight: 1.6 }}>{detail}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Key relationships */}
            <div style={{ marginTop: 20, background: C.surface, borderRadius: 14, padding: "20px", border: `1px solid ${C.border}` }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: C.yellow, margin: "0 0 14px", fontFamily: "'Georgia', serif" }}>🔑 Key Relationships</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 10 }}>
                {[
                  { from: "auth.users", to: "users table", desc: "id must match — Supabase auth creates the auth row, we create the users row", color: C.blue },
                  { from: "users.role", to: "ProtectedRoute", desc: "'organizer' | 'vendor' | 'admin' — determines what screens they can see", color: C.green },
                  { from: "approval_status", to: "Dashboard access", desc: "'pending' blocks dashboard, 'approved' unlocks it", color: C.red },
                  { from: "account_type", to: "Checkout flow", desc: "'guest' = no password (checkout only), 'registered' = full account", color: C.orange },
                ].map(({ from, to, desc, color }) => (
                  <div key={from} style={{ background: "rgba(0,0,0,0.2)", borderRadius: 9, padding: "12px", border: `1px solid ${color}33` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                      <span style={{ fontSize: 10, fontWeight: 800, fontFamily: "'Courier New', monospace", color }}>{from}</span>
                      <span style={{ color: C.gray, fontSize: 10 }}>→</span>
                      <span style={{ fontSize: 10, fontWeight: 800, fontFamily: "'Courier New', monospace", color }}>{to}</span>
                    </div>
                    <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, lineHeight: 1.5 }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
