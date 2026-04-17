import { useState } from "react";

const C = {
  yellow: "#F9D923",
  blue: "#2E8BC0",
  pink: "#F4A7B9",
  darkBlue: "#1a5f8a",
  dark: "#1a1a2e",
  gray: "#6b7280",
  green: "#27ae60",
  red: "#e55",
  bg: "#0f1117",
  surface: "#1a1d2e",
  border: "rgba(255,255,255,0.08)",
};

// ─────────────────────────────────────────────
// SCHEMA DEFINITION
// ─────────────────────────────────────────────
const TABLES = [
  {
    name: "users",
    color: C.blue,
    icon: "👤",
    description: "All platform users — vendors (guest or registered), organizers, and admins",
    columns: [
      { name: "id", type: "UUID", pk: true, note: "Primary key" },
      { name: "email", type: "TEXT", unique: true, note: "Email — collected at checkout for vendors" },
      { name: "password_hash", type: "TEXT", note: "NULLABLE — vendors have no password until they opt in" },
      { name: "role", type: "ENUM", note: "'vendor' | 'organizer' | 'admin'" },
      { name: "account_type", type: "ENUM", note: "'guest' | 'registered' — guest = checkout-only, no password" },
      { name: "full_name", type: "TEXT", note: "From checkout or signup form" },
      { name: "phone", type: "TEXT", note: "Optional — collected at checkout" },
      { name: "avatar_url", type: "TEXT", note: "Optional — only for registered accounts" },
      { name: "stripe_customer_id", type: "TEXT", note: "Stripe customer ref for repeat bookings" },
      { name: "is_verified", type: "BOOLEAN", note: "Email verified? False for guest accounts" },
      { name: "is_active", type: "BOOLEAN", note: "Account not suspended" },
      { name: "account_claimed", type: "BOOLEAN", note: "Did guest vendor claim/create their account?" },
      { name: "claim_token", type: "TEXT", note: "One-time token sent in confirmation email to claim account" },
      { name: "claim_token_expires", type: "TIMESTAMP", note: "Token expiry — 7 days" },
      { name: "created_at", type: "TIMESTAMP", note: "Auto-set on insert" },
      { name: "updated_at", type: "TIMESTAMP", note: "Auto-updated" },
    ],
  },
  {
    name: "organizer_profiles",
    color: C.pink,
    icon: "🗓️",
    description: "Extra info for organizer accounts — collected during signup",
    columns: [
      { name: "id", type: "UUID", pk: true, note: "" },
      { name: "user_id", type: "UUID", fk: "users.id", note: "FK → users" },
      // ── Personal Info ──
      { name: "first_name", type: "TEXT", note: "From signup form" },
      { name: "last_name", type: "TEXT", note: "From signup form" },
      // ── Business Info ──
      { name: "business_name", type: "TEXT", note: "e.g. The Hall CP" },
      { name: "business_type", type: "ENUM", note: "'flea_market' | 'farmers_market' | 'trade_show' | 'other_event_company'" },
      { name: "city", type: "TEXT", note: "Organizer city" },
      { name: "state", type: "TEXT", note: "e.g. MD" },
      { name: "website", type: "TEXT", note: "Optional business website" },
      // ── Event Info ──
      { name: "event_description", type: "TEXT", note: "What kind of events they run" },
      { name: "how_did_you_hear", type: "TEXT", note: "Referral source" },
      // ── Approval ──
      { name: "approval_status", type: "ENUM", note: "'pending' | 'approved' | 'rejected'" },
      { name: "approved_at", type: "TIMESTAMP", note: "Set when admin approves" },
      { name: "approved_by", type: "UUID", fk: "users.id", note: "Admin who approved" },
      { name: "rejection_reason", type: "TEXT", note: "Optional note if rejected" },
      // ── Stripe ──
      { name: "stripe_account_id", type: "TEXT", note: "Stripe Connect acct ID" },
      { name: "stripe_onboarded", type: "BOOLEAN", note: "Completed Stripe setup?" },
      { name: "platform_fee_pct", type: "DECIMAL", note: "Default 5.0 (5%)" },
      { name: "created_at", type: "TIMESTAMP", note: "" },
      { name: "updated_at", type: "TIMESTAMP", note: "" },
    ],
  },
  {
    name: "vendor_profiles",
    color: C.green,
    icon: "🛍️",
    description: "Vendor info — auto-created from checkout, no signup required",
    columns: [
      { name: "id", type: "UUID", pk: true, note: "" },
      { name: "user_id", type: "UUID", fk: "users.id", note: "FK → users (auto-created at checkout)" },
      // ── Collected at checkout ──
      { name: "business_name", type: "TEXT", note: "From checkout form" },
      { name: "what_they_sell", type: "TEXT", note: "From checkout form" },
      { name: "phone", type: "TEXT", note: "From checkout form" },
      // ── Optional — filled after account claimed ──
      { name: "instagram", type: "TEXT", note: "Optional — added after account created" },
      { name: "bio", type: "TEXT", note: "Optional vendor bio" },
      { name: "logo_url", type: "TEXT", note: "Optional vendor logo" },
      // ── Tracking ──
      { name: "total_bookings", type: "INTEGER", note: "Auto-incremented on each booking" },
      { name: "total_spent", type: "DECIMAL", note: "Lifetime spend on platform" },
      { name: "first_booked_at", type: "TIMESTAMP", note: "First ever checkout timestamp" },
      { name: "last_booked_at", type: "TIMESTAMP", note: "Most recent booking timestamp" },
      { name: "source", type: "TEXT", note: "'checkout' | 'direct_signup' — how they joined" },
      { name: "created_at", type: "TIMESTAMP", note: "" },
      { name: "updated_at", type: "TIMESTAMP", note: "" },
    ],
  },
  {
    name: "events",
    color: C.yellow,
    icon: "📅",
    description: "Every event listed on the platform",
    columns: [
      { name: "id", type: "UUID", pk: true, note: "" },
      { name: "organizer_id", type: "UUID", fk: "users.id", note: "FK → users (organizer)" },
      { name: "name", type: "TEXT", note: "e.g. Rosebud Market" },
      { name: "category", type: "ENUM", note: "'flea_market' | 'farmers_market' | 'festival'" },
      { name: "description", type: "TEXT", note: "About the event" },
      { name: "date", type: "DATE", note: "Event date" },
      { name: "start_time", type: "TIME", note: "e.g. 10:00" },
      { name: "end_time", type: "TIME", note: "e.g. 14:00" },
      { name: "address", type: "TEXT", note: "Full street address" },
      { name: "city", type: "TEXT", note: "For filtering" },
      { name: "state", type: "TEXT", note: "e.g. MD" },
      { name: "lat", type: "DECIMAL", note: "For map/location search" },
      { name: "lng", type: "DECIMAL", note: "For map/location search" },
      { name: "total_booths", type: "INTEGER", note: "Total booth count" },
      { name: "status", type: "ENUM", note: "'draft' | 'published' | 'cancelled'" },
      { name: "registration_open", type: "BOOLEAN", note: "Accepting bookings?" },
      { name: "registration_deadline", type: "TIMESTAMP", note: "Cutoff for booking" },
      { name: "cover_image_url", type: "TEXT", note: "Event card image" },
      { name: "map_data", type: "JSONB", note: "Booth positions + layout" },
      { name: "created_at", type: "TIMESTAMP", note: "" },
      { name: "updated_at", type: "TIMESTAMP", note: "" },
    ],
  },
  {
    name: "booths",
    color: "#f97316",
    icon: "📍",
    description: "Every individual booth spot for every event",
    columns: [
      { name: "id", type: "UUID", pk: true, note: "" },
      { name: "event_id", type: "UUID", fk: "events.id", note: "FK → events" },
      { name: "booth_number", type: "INTEGER", note: "Display number e.g. 7" },
      { name: "x_position", type: "DECIMAL", note: "% position on map" },
      { name: "y_position", type: "DECIMAL", note: "% position on map" },
      { name: "size", type: "TEXT", note: "e.g. '10x10'" },
      { name: "tier", type: "ENUM", note: "'standard' | 'premium' | 'vip'" },
      { name: "price", type: "DECIMAL", note: "Price in USD" },
      { name: "status", type: "ENUM", note: "'available' | 'locked' | 'taken'" },
      { name: "locked_until", type: "TIMESTAMP", note: "Checkout lock expiry" },
      { name: "locked_by", type: "UUID", fk: "users.id", note: "Who locked it" },
      { name: "zone_label", type: "TEXT", note: "e.g. Artisan Alley" },
      { name: "notes", type: "TEXT", note: "Organizer notes" },
      { name: "created_at", type: "TIMESTAMP", note: "" },
    ],
  },
  {
    name: "bookings",
    color: "#a855f7",
    icon: "🎟️",
    description: "Every confirmed booth reservation",
    columns: [
      { name: "id", type: "UUID", pk: true, note: "" },
      { name: "vendor_id", type: "UUID", fk: "users.id", note: "FK → users (vendor)" },
      { name: "booth_id", type: "UUID", fk: "booths.id", note: "FK → booths" },
      { name: "event_id", type: "UUID", fk: "events.id", note: "FK → events" },
      { name: "confirmation_number", type: "TEXT", unique: true, note: "e.g. EH-1234-5678" },
      { name: "status", type: "ENUM", note: "'pending' | 'confirmed' | 'cancelled' | 'refunded'" },
      { name: "amount_paid", type: "DECIMAL", note: "Total charged to vendor" },
      { name: "booth_fee", type: "DECIMAL", note: "Base booth price" },
      { name: "platform_fee", type: "DECIMAL", note: "Event Hopper cut" },
      { name: "stripe_fee", type: "DECIMAL", note: "Stripe processing fee" },
      { name: "stripe_payment_intent_id", type: "TEXT", note: "Stripe ref for refunds" },
      { name: "qr_code_url", type: "TEXT", note: "Generated QR image URL" },
      { name: "qr_code_data", type: "TEXT", note: "Encoded QR payload" },
      { name: "checked_in", type: "BOOLEAN", note: "Scanned day-of?" },
      { name: "checked_in_at", type: "TIMESTAMP", note: "Check-in timestamp" },
      { name: "vendor_notes", type: "TEXT", note: "What they're selling" },
      { name: "cancelled_at", type: "TIMESTAMP", note: "If cancelled" },
      { name: "refunded_at", type: "TIMESTAMP", note: "If refunded" },
      { name: "created_at", type: "TIMESTAMP", note: "" },
    ],
  },
  {
    name: "payments",
    color: "#10b981",
    icon: "💳",
    description: "Full payment ledger for every transaction",
    columns: [
      { name: "id", type: "UUID", pk: true, note: "" },
      { name: "booking_id", type: "UUID", fk: "bookings.id", note: "FK → bookings" },
      { name: "stripe_payment_intent_id", type: "TEXT", note: "Stripe PI id" },
      { name: "stripe_transfer_id", type: "TEXT", note: "Payout to organizer" },
      { name: "amount_total", type: "DECIMAL", note: "Full amount charged" },
      { name: "amount_organizer", type: "DECIMAL", note: "Organizer receives" },
      { name: "amount_platform", type: "DECIMAL", note: "Event Hopper receives" },
      { name: "amount_stripe", type: "DECIMAL", note: "Stripe fee" },
      { name: "currency", type: "TEXT", note: "Default 'usd'" },
      { name: "status", type: "ENUM", note: "'pending' | 'succeeded' | 'failed' | 'refunded'" },
      { name: "paid_at", type: "TIMESTAMP", note: "When payment succeeded" },
      { name: "created_at", type: "TIMESTAMP", note: "" },
    ],
  },
  {
    name: "notifications",
    color: "#ec4899",
    icon: "🔔",
    description: "In-app and email notification log",
    columns: [
      { name: "id", type: "UUID", pk: true, note: "" },
      { name: "user_id", type: "UUID", fk: "users.id", note: "Who receives it" },
      { name: "type", type: "ENUM", note: "'booking_confirmed' | 'new_booking' | 'cancellation' | 'reminder'" },
      { name: "title", type: "TEXT", note: "Short notification title" },
      { name: "message", type: "TEXT", note: "Full message body" },
      { name: "data", type: "JSONB", note: "Extra context (booking_id etc)" },
      { name: "read", type: "BOOLEAN", note: "Has user seen it?" },
      { name: "email_sent", type: "BOOLEAN", note: "Email fired?" },
      { name: "created_at", type: "TIMESTAMP", note: "" },
    ],
  },
  {
    name: "platform_analytics",
    color: "#64748b",
    icon: "📊",
    description: "Your team's dashboard data — daily snapshots",
    columns: [
      { name: "id", type: "UUID", pk: true, note: "" },
      { name: "date", type: "DATE", note: "Snapshot date" },
      { name: "total_bookings", type: "INTEGER", note: "" },
      { name: "total_revenue", type: "DECIMAL", note: "All payments" },
      { name: "platform_revenue", type: "DECIMAL", note: "Event Hopper cut" },
      { name: "new_vendors", type: "INTEGER", note: "" },
      { name: "new_organizers", type: "INTEGER", note: "" },
      { name: "new_events", type: "INTEGER", note: "" },
      { name: "active_events", type: "INTEGER", note: "" },
      { name: "created_at", type: "TIMESTAMP", note: "" },
    ],
  },
];

const RELATIONSHIPS = [
  { from: "users", to: "organizer_profiles", label: "1 → 1", desc: "One user has one organizer profile" },
  { from: "users", to: "vendor_profiles", label: "1 → 1", desc: "One user has one vendor profile" },
  { from: "users", to: "events", label: "1 → Many", desc: "One organizer runs many events" },
  { from: "events", to: "booths", label: "1 → Many", desc: "One event has many booths" },
  { from: "users", to: "bookings", label: "1 → Many", desc: "One vendor has many bookings" },
  { from: "booths", to: "bookings", label: "1 → 1", desc: "One booth has one active booking" },
  { from: "bookings", to: "payments", label: "1 → 1", desc: "One booking has one payment record" },
  { from: "users", to: "notifications", label: "1 → Many", desc: "One user receives many notifications" },
];

// ─────────────────────────────────────────────
// TABLE CARD
// ─────────────────────────────────────────────
function TableCard({ table, isActive, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: isActive ? C.surface : "rgba(255,255,255,0.03)",
      border: `2px solid ${isActive ? table.color : C.border}`,
      borderRadius: 12, padding: "14px 16px", cursor: "pointer",
      transition: "all 0.2s ease",
      boxShadow: isActive ? `0 0 0 3px ${table.color}33, 0 4px 20px rgba(0,0,0,0.3)` : "none",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
        <span style={{ fontSize: 18 }}>{table.icon}</span>
        <span style={{ fontSize: 13, fontWeight: 800, color: isActive ? table.color : "#fff", fontFamily: "'Courier New', monospace", letterSpacing: 0.5 }}>{table.name}</span>
        <span style={{ fontSize: 9, background: `${table.color}22`, color: table.color, padding: "2px 8px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, marginLeft: "auto" }}>
          {table.columns.length} cols
        </span>
      </div>
      <p style={{ fontSize: 10, color: "#6b7280", fontFamily: "'Courier New', monospace", margin: 0, lineHeight: 1.5 }}>{table.description}</p>
    </div>
  );
}

// ─────────────────────────────────────────────
// COLUMN ROW
// ─────────────────────────────────────────────
function ColumnRow({ col, tableColor }) {
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "180px 110px 1fr",
      gap: 12, padding: "8px 12px", borderRadius: 7,
      background: col.pk ? `${tableColor}11` : "transparent",
      borderLeft: col.pk ? `3px solid ${tableColor}` : col.fk ? `3px solid #f97316` : "3px solid transparent",
      marginBottom: 2, alignItems: "center",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {col.pk && <span style={{ fontSize: 9, background: tableColor, color: "#fff", padding: "1px 6px", borderRadius: 4, fontFamily: "'Courier New', monospace", fontWeight: 800 }}>PK</span>}
        {col.fk && <span style={{ fontSize: 9, background: "#f97316", color: "#fff", padding: "1px 6px", borderRadius: 4, fontFamily: "'Courier New', monospace", fontWeight: 800 }}>FK</span>}
        {col.unique && <span style={{ fontSize: 9, background: "#a855f7", color: "#fff", padding: "1px 6px", borderRadius: 4, fontFamily: "'Courier New', monospace", fontWeight: 800 }}>UQ</span>}
        <span style={{ fontSize: 12, fontWeight: 700, color: "#f0f0f0", fontFamily: "'Courier New', monospace" }}>{col.name}</span>
      </div>
      <span style={{ fontSize: 10, color: C.blue, fontFamily: "'Courier New', monospace", background: `${C.blue}15`, padding: "2px 8px", borderRadius: 5, textAlign: "center" }}>{col.type}</span>
      <span style={{ fontSize: 10, color: "#6b7280", fontFamily: "'Courier New', monospace" }}>{col.fk ? `→ ${col.fk}` : col.note}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// SQL VIEW
// ─────────────────────────────────────────────
function SQLView({ table }) {
  const [copied, setCopied] = useState(false);

  const sql = `-- ${table.name.toUpperCase()} TABLE
CREATE TABLE ${table.name} (
${table.columns.map(c => {
  let line = `  ${c.name.padEnd(32)} ${c.type}`;
  if (c.pk) line += " PRIMARY KEY DEFAULT gen_random_uuid()";
  if (c.unique) line += " UNIQUE";
  if (c.name === "created_at") line += " DEFAULT NOW()";
  if (c.name === "updated_at") line += " DEFAULT NOW()";
  if (c.name === "is_verified" || c.name === "is_active" || c.name === "stripe_onboarded" || c.name === "registration_open" || c.name === "checked_in" || c.name === "read" || c.name === "email_sent") line += " DEFAULT FALSE";
  if (c.name === "currency") line += " DEFAULT 'usd'";
  if (c.name === "platform_fee_pct") line += " DEFAULT 5.0";
  return line;
}).join(",\n")}
);

${table.columns.filter(c => c.fk).map(c =>
  `ALTER TABLE ${table.name}\n  ADD CONSTRAINT fk_${table.name}_${c.name}\n  FOREIGN KEY (${c.name}) REFERENCES ${c.fk.split(".")[0]}(${c.fk.split(".")[1]});`
).join("\n\n")}`;

  const copy = () => {
    navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#6b7280", letterSpacing: 1 }}>SQL / POSTGRESQL</span>
        <button onClick={copy} style={{ background: copied ? C.green : "rgba(255,255,255,0.06)", border: `1px solid ${copied ? C.green : C.border}`, borderRadius: 6, padding: "4px 12px", fontSize: 10, fontFamily: "'Courier New', monospace", color: copied ? "#fff" : "#9ca3af", cursor: "pointer", transition: "all 0.2s" }}>
          {copied ? "✓ Copied!" : "Copy SQL"}
        </button>
      </div>
      <pre style={{ background: "#0d1117", border: `1px solid ${C.border}`, borderRadius: 10, padding: "16px", fontSize: 10, fontFamily: "'Courier New', monospace", color: "#e2e8f0", overflowX: "auto", margin: 0, lineHeight: 1.7, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {sql.split("\n").map((line, i) => {
          let color = "#e2e8f0";
          if (line.trim().startsWith("--")) color = "#6b7280";
          else if (line.includes("CREATE TABLE") || line.includes("ALTER TABLE") || line.includes("ADD CONSTRAINT") || line.includes("FOREIGN KEY") || line.includes("REFERENCES")) color = C.blue;
          else if (["UUID","TEXT","INTEGER","BOOLEAN","DECIMAL","TIMESTAMP","DATE","TIME","ENUM","JSONB"].some(t => line.includes(t))) color = C.yellow;
          else if (line.includes("PRIMARY KEY") || line.includes("DEFAULT") || line.includes("UNIQUE")) color = "#a78bfa";
          return <span key={i} style={{ color }}>{line}{"\n"}</span>;
        })}
      </pre>
    </div>
  );
}

// ─────────────────────────────────────────────
// RELATIONSHIP MAP
// ─────────────────────────────────────────────
function RelationshipMap() {
  return (
    <div style={{ background: C.surface, borderRadius: 14, padding: "20px", border: `1px solid ${C.border}` }}>
      <h3 style={{ fontSize: 13, fontWeight: 800, fontFamily: "'Courier New', monospace", color: "#9ca3af", textTransform: "uppercase", letterSpacing: 1, margin: "0 0 16px" }}>Table Relationships</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {RELATIONSHIPS.map(rel => (
          <div key={rel.desc} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 8, border: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 220 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: C.blue, fontFamily: "'Courier New', monospace", background: `${C.blue}15`, padding: "3px 10px", borderRadius: 6 }}>{rel.from}</span>
              <span style={{ color: "#f97316", fontSize: 12, fontWeight: 700 }}>→</span>
              <span style={{ fontSize: 11, fontWeight: 800, color: C.green, fontFamily: "'Courier New', monospace", background: `${C.green}15`, padding: "3px 10px", borderRadius: 6 }}>{rel.to}</span>
            </div>
            <span style={{ fontSize: 9, background: "rgba(255,255,255,0.06)", color: "#9ca3af", padding: "2px 10px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, whiteSpace: "nowrap" }}>{rel.label}</span>
            <span style={{ fontSize: 11, color: "#6b7280", fontFamily: "'Courier New', monospace" }}>{rel.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────
export default function DatabaseSchema() {
  const [activeTable, setActiveTable] = useState(TABLES[0]);
  const [view, setView] = useState("columns"); // "columns" | "sql"
  const [tab, setTab] = useState("tables"); // "tables" | "relationships"

  const totalColumns = TABLES.reduce((s, t) => s + t.columns.length, 0);

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'Georgia', serif", color: "#f0f0f0" }}>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${C.dark}, #0f1117)`, borderBottom: `2px solid ${C.border}`, padding: "24px 28px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
            <div style={{ width: 42, height: 42, borderRadius: "50%", background: C.blue, border: `2.5px solid ${C.dark}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🦗</div>
            <div>
              <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.blue, letterSpacing: 2, textTransform: "uppercase" }}>Event Hopper</div>
              <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0, color: "#fff", letterSpacing: -0.5 }}>Database Schema</h1>
            </div>
          </div>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {[
              { num: TABLES.length, label: "Tables" },
              { num: totalColumns, label: "Total Columns" },
              { num: RELATIONSHIPS.length, label: "Relationships" },
              { num: "PostgreSQL", label: "Database" },
              { num: "Supabase", label: "Host" },
            ].map(({ num, label }) => (
              <div key={label} style={{ background: "rgba(255,255,255,0.05)", borderRadius: 8, padding: "8px 16px", border: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: C.yellow, fontFamily: "'Courier New', monospace" }}>{num}</div>
                <div style={{ fontSize: 9, color: "#6b7280", fontFamily: "'Courier New', monospace", textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: `1px solid ${C.border}`, padding: "0 28px", background: C.surface }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", gap: 0 }}>
          {[{ key: "tables", label: "🗄️ Tables" }, { key: "relationships", label: "🔗 Relationships" }].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{ padding: "14px 20px", background: "transparent", border: "none", borderBottom: `3px solid ${tab === t.key ? C.blue : "transparent"}`, color: tab === t.key ? C.blue : "#6b7280", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace", transition: "all 0.15s" }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 28px" }}>

        {tab === "relationships" && <RelationshipMap />}

        {tab === "tables" && (
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>

            {/* Left — table list */}
            <div style={{ flex: "0 0 280px", display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#6b7280", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Select a table</div>
              {TABLES.map(t => (
                <TableCard key={t.name} table={t} isActive={activeTable.name === t.name} onClick={() => setActiveTable(t)} />
              ))}
            </div>

            {/* Right — table detail */}
            <div style={{ flex: "1 1 500px" }}>
              <div style={{ background: C.surface, borderRadius: 14, padding: "20px", border: `2px solid ${activeTable.color}44` }}>

                {/* Table header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 28 }}>{activeTable.icon}</span>
                    <div>
                      <h2 style={{ fontSize: 20, fontWeight: 800, color: activeTable.color, margin: 0, fontFamily: "'Courier New', monospace" }}>{activeTable.name}</h2>
                      <p style={{ fontSize: 11, color: "#6b7280", fontFamily: "'Courier New', monospace", margin: "3px 0 0" }}>{activeTable.description}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {["columns", "sql"].map(v => (
                      <button key={v} onClick={() => setView(v)} style={{ padding: "6px 14px", borderRadius: 7, border: `1.5px solid ${view === v ? activeTable.color : C.border}`, background: view === v ? `${activeTable.color}18` : "transparent", color: view === v ? activeTable.color : "#6b7280", fontSize: 10, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace", textTransform: "uppercase" }}>
                        {v === "columns" ? "📋 Columns" : "💻 SQL"}
                      </button>
                    ))}
                  </div>
                </div>

                {view === "columns" && (
                  <div>
                    {/* Column header */}
                    <div style={{ display: "grid", gridTemplateColumns: "180px 110px 1fr", gap: 12, padding: "6px 12px", marginBottom: 6 }}>
                      {["Column", "Type", "Notes"].map(h => (
                        <span key={h} style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: "#6b7280", textTransform: "uppercase", letterSpacing: 1, fontWeight: 800 }}>{h}</span>
                      ))}
                    </div>
                    {/* Legend */}
                    <div style={{ display: "flex", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
                      {[{ color: activeTable.color, label: "PK Primary Key" }, { color: "#f97316", label: "FK Foreign Key" }, { color: "#a855f7", label: "UQ Unique" }].map(({ color, label }) => (
                        <div key={label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 9, fontFamily: "'Courier New', monospace", color: "#6b7280" }}>
                          <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />{label}
                        </div>
                      ))}
                    </div>
                    {activeTable.columns.map(col => <ColumnRow key={col.name} col={col} tableColor={activeTable.color} />)}
                  </div>
                )}

                {view === "sql" && <SQLView table={activeTable} />}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
