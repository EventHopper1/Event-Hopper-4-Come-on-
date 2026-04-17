import { useState, useRef } from "react";

// ─────────────────────────────────────────────
// BRAND
// ─────────────────────────────────────────────
const C = {
  yellow: "#F9D923",
  blue: "#2E8BC0",
  pink: "#F4A7B9",
  darkBlue: "#1a5f8a",
  offWhite: "#FFF8E7",
  dark: "#1a1a2e",
  gray: "#6b7280",
  green: "#27ae60",
  darkGreen: "#1e8449",
  red: "#e55555",
};

// ─────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────
const ALL_EVENTS = [
  { id: 1, name: "Rosebud Market", date: "Apr 19", day: "Sat", fullDate: "Saturday, April 19, 2025", time: "10:00 AM – 2:00 PM", location: "College Park, MD", address: "4656 Hotel Dr, College Park, MD 20742", organizer: "The Hall CP", spots: 12, total: 36, price: 45, maxPrice: 75, tag: "🛍️ Flea Market", color: "#e8f4d4", description: "College Park's favorite community flea market hosted at The Hall CP. Dozens of local vendors selling vintage goods, handmade crafts, clothing, art, food, and so much more." },
  { id: 2, name: "Silver Spring Swap", date: "Apr 26", day: "Sat", fullDate: "Saturday, April 26, 2025", time: "9:00 AM – 1:00 PM", location: "Silver Spring, MD", address: "8661 Colesville Rd, Silver Spring, MD", organizer: "SS Events Co.", spots: 5, total: 30, price: 50, maxPrice: 50, tag: "🛍️ Flea Market", color: "#fde8d4", description: "A beloved Silver Spring tradition. Bring your vintage treasures and handmade goods to one of the DMV's most popular swap events." },
  { id: 3, name: "Takoma Treasure Hunt", date: "May 3", day: "Sun", fullDate: "Sunday, May 3, 2025", time: "10:00 AM – 3:00 PM", location: "Takoma Park, MD", address: "7500 Maple Ave, Takoma Park, MD", organizer: "Takoma Arts", spots: 18, total: 35, price: 40, maxPrice: 40, tag: "🛍️ Flea Market", color: "#d4e8f4", description: "Takoma Park's artisan flea market celebrating local makers, vintage collectors, and community vendors." },
  { id: 4, name: "Charm City Finds", date: "May 10", day: "Sat", fullDate: "Saturday, May 10, 2025", time: "11:00 AM – 4:00 PM", location: "Baltimore, MD", address: "301 W 29th St, Baltimore, MD 21211", organizer: "Charm City Co.", spots: 22, total: 50, price: 55, maxPrice: 55, tag: "🛍️ Flea Market", color: "#f4d4e8", description: "Baltimore's biggest flea market event. High foot traffic, prime vendor spots, and a lively community atmosphere." },
  { id: 5, name: "Towson Fresh Market", date: "Apr 20", day: "Sun", fullDate: "Sunday, April 20, 2025", time: "8:00 AM – 12:00 PM", location: "Towson, MD", address: "40 W Chesapeake Ave, Towson, MD", organizer: "Rosebud Retro", spots: 9, total: 25, price: 35, maxPrice: 35, tag: "🌽 Farmers Market", color: "#d4f4d4", description: "Fresh local produce, artisan goods and homemade food at Towson's go-to Sunday farmers market inside Rosebud Retro." },
  { id: 6, name: "Bethesda Green Market", date: "Apr 27", day: "Sun", fullDate: "Sunday, April 27, 2025", time: "9:00 AM – 1:00 PM", location: "Bethesda, MD", address: "7700 Wisconsin Ave, Bethesda, MD", organizer: "Green Market DC", spots: 3, total: 20, price: 40, maxPrice: 40, tag: "🌽 Farmers Market", color: "#f4e8d4", description: "Bethesda's premier sustainable farmers market. Organic produce, local honey, fresh baked goods and more." },
  { id: 7, name: "Annapolis Harvest", date: "May 4", day: "Sat", fullDate: "Saturday, May 4, 2025", time: "9:00 AM – 2:00 PM", location: "Annapolis, MD", address: "1 Dock St, Annapolis, MD 21401", organizer: "Bay Harvest Co.", spots: 16, total: 32, price: 38, maxPrice: 38, tag: "🌽 Farmers Market", color: "#d4eef4", description: "Fresh from the Chesapeake Bay region — seasonal produce, seafood vendors, and artisan food makers." },
  { id: 8, name: "Columbia Farm Stand", date: "May 11", day: "Sat", fullDate: "Saturday, May 11, 2025", time: "8:00 AM – 1:00 PM", location: "Columbia, MD", address: "10300 Little Patuxent Pkwy, Columbia, MD", organizer: "Columbia Events", spots: 11, total: 28, price: 35, maxPrice: 35, tag: "🌽 Farmers Market", color: "#ead4f4", description: "Columbia's friendly neighborhood farmers market. Hyperlocal vendors, family-friendly atmosphere, live music." },
];

const POPULAR = [ALL_EVENTS[0], ALL_EVENTS[4], ALL_EVENTS[3], ALL_EVENTS[6], ALL_EVENTS[1], ALL_EVENTS[5]];
const FLEA = ALL_EVENTS.filter(e => e.tag.includes("Flea"));
const FARMERS = ALL_EVENTS.filter(e => e.tag.includes("Farmers"));

const MOCK_BOOKINGS = [
  { id: 1, vendor: "Maya's Vintage", booth: 7, tier: "premium", amount: 75, date: "Apr 12", status: "confirmed", email: "maya@vintage.com", selling: "Vintage clothing & accessories" },
  { id: 2, vendor: "Green Thumb Goods", booth: 14, tier: "standard", amount: 45, date: "Apr 13", status: "confirmed", email: "info@greenthumb.com", selling: "Plants and gardening" },
  { id: 3, vendor: "Crafted by Caro", booth: 32, tier: "premium", amount: 75, date: "Apr 14", status: "confirmed", email: "caro@crafted.com", selling: "Handmade jewelry and art" },
  { id: 4, vendor: "The Bread Basket", booth: 5, tier: "standard", amount: 45, date: "Apr 15", status: "confirmed", email: "bread@basket.com", selling: "Homemade baked goods" },
  { id: 5, vendor: "Retro Finds DC", booth: 40, tier: "premium", amount: 75, date: "Apr 15", status: "confirmed", email: "retro@findsdc.com", selling: "Vintage records and collectibles" },
];

const makeBooths = () => [
  { id: 1, x: 90, y: 22 }, { id: 2, x: 90, y: 27 }, { id: 3, x: 90, y: 32 },
  { id: 4, x: 91, y: 42 }, { id: 5, x: 91, y: 52 }, { id: 6, x: 91, y: 57 },
  { id: 7, x: 91, y: 61 }, { id: 8, x: 91, y: 65 }, { id: 9, x: 91, y: 69 },
  { id: 10, x: 91, y: 73 }, { id: 11, x: 91, y: 77 }, { id: 12, x: 91, y: 81 },
  { id: 13, x: 91, y: 85 }, { id: 14, x: 78, y: 91 }, { id: 15, x: 73, y: 91 },
  { id: 16, x: 65, y: 93 }, { id: 17, x: 59, y: 93 }, { id: 18, x: 53, y: 92 },
  { id: 19, x: 46, y: 92 }, { id: 20, x: 40, y: 92 }, { id: 21, x: 34, y: 92 },
  { id: 22, x: 28, y: 92 }, { id: 23, x: 28, y: 86 }, { id: 24, x: 28, y: 80 },
  { id: 25, x: 28, y: 74 }, { id: 32, x: 60, y: 65 }, { id: 33, x: 60, y: 70 },
  { id: 34, x: 60, y: 75 }, { id: 35, x: 60, y: 80 }, { id: 36, x: 60, y: 85 },
  { id: 37, x: 66, y: 85 }, { id: 38, x: 66, y: 80 }, { id: 39, x: 66, y: 75 },
  { id: 40, x: 66, y: 70 }, { id: 41, x: 66, y: 65 },
].map(b => {
  const isPremium = [1,2,3,4,14,15,16,32,33,34,35,36,37,38,39,40,41].includes(b.id);
  return { ...b, tier: isPremium ? "premium" : "standard", price: isPremium ? 75 : 45, status: [3,7,12,15,22,33,38,41].includes(b.id) ? "taken" : "available" };
});

const makeGenericBooths = (ev) => Array.from({ length: Math.min(ev.total, 30) }, (_, i) => ({
  id: i + 1, x: 12 + (i % 7) * 12, y: 15 + Math.floor(i / 7) * 18,
  tier: i % 4 === 0 ? "premium" : "standard", price: i % 4 === 0 ? ev.maxPrice : ev.price,
  status: Math.random() < (1 - ev.spots / ev.total) ? "taken" : "available",
}));

// ─────────────────────────────────────────────
// SHARED UI COMPONENTS
// ─────────────────────────────────────────────
function Btn({ label, onClick, variant = "primary", size = "md", disabled, loading, icon, full }) {
  const styles = {
    primary: { bg: C.blue, color: "#fff", border: C.dark },
    yellow: { bg: C.yellow, color: C.dark, border: C.dark },
    green: { bg: C.green, color: "#fff", border: C.darkGreen },
    ghost: { bg: "transparent", color: C.gray, border: "rgba(0,0,0,0.15)" },
    danger: { bg: C.red, color: "#fff", border: "#c0392b" },
    outline: { bg: "transparent", color: C.blue, border: C.blue },
  };
  const s = styles[variant] || styles.primary;
  const pad = size === "sm" ? "6px 14px" : size === "lg" ? "14px 32px" : "10px 20px";
  const fs = size === "sm" ? 11 : size === "lg" ? 15 : 13;
  return (
    <button onClick={onClick} disabled={disabled || loading} style={{
      background: disabled ? "rgba(0,0,0,0.06)" : s.bg,
      color: disabled ? C.gray : s.color,
      border: `2px solid ${disabled ? "rgba(0,0,0,0.1)" : s.border}`,
      borderRadius: 10, padding: pad, fontSize: fs, fontWeight: 800,
      cursor: disabled || loading ? "not-allowed" : "pointer",
      fontFamily: variant === "ghost" || variant === "outline" ? "'Courier New', monospace" : "'Georgia', serif",
      boxShadow: disabled || variant === "ghost" || variant === "outline" ? "none" : `3px 3px 0 ${s.border}`,
      transition: "all 0.15s", display: "inline-flex", alignItems: "center",
      gap: 6, whiteSpace: "nowrap", width: full ? "100%" : "auto",
      justifyContent: full ? "center" : "flex-start",
    }}>
      {loading ? "..." : <>{icon && <span style={{ fontSize: fs + 2 }}>{icon}</span>}{label}</>}
    </button>
  );
}

function Card({ children, style, onClick }) {
  return (
    <div onClick={onClick} style={{ background: "#fff", borderRadius: 14, padding: "20px", border: "1.5px solid rgba(0,0,0,0.08)", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", cursor: onClick ? "pointer" : "default", ...style }}>
      {children}
    </div>
  );
}

function FInput({ label, type = "text", value, onChange, placeholder, error, required, hint }) {
  const [focused, setFocused] = useState(false);
  const [show, setShow] = useState(false);
  const isPass = type === "password";
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>
        {label}{required && <span style={{ color: C.red }}> *</span>}
      </label>}
      <div style={{ position: "relative" }}>
        <input type={isPass && show ? "text" : type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ width: "100%", padding: "11px 14px", paddingRight: isPass ? 42 : 14, borderRadius: 9, fontSize: 13, fontFamily: "'Courier New', monospace", outline: "none", background: "#fff", color: C.dark, boxSizing: "border-box", transition: "all 0.15s", border: `2px solid ${error ? C.red : focused ? C.blue : value ? C.blue + "44" : "rgba(0,0,0,0.12)"}`, boxShadow: focused ? `0 0 0 3px ${C.blue}15` : "none" }} />
        {isPass && <button type="button" onClick={() => setShow(p => !p)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 15 }}>{show ? "🙈" : "👁️"}</button>}
      </div>
      {hint && !error && <p style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, margin: "4px 0 0" }}>{hint}</p>}
      {error && <p style={{ fontSize: 10, color: C.red, fontFamily: "'Courier New', monospace", margin: "4px 0 0" }}>⚠️ {error}</p>}
    </div>
  );
}

function PassStrength({ pw }) {
  const checks = [pw.length >= 8, /[A-Z]/.test(pw), /[0-9]/.test(pw), /[^A-Za-z0-9]/.test(pw)];
  const score = checks.filter(Boolean).length;
  const colors = [C.red, "#f97316", C.yellow, C.green];
  const labels = ["Weak", "Fair", "Good", "Strong"];
  if (!pw) return null;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", gap: 3, marginBottom: 4 }}>
        {[0,1,2,3].map(i => <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < score ? colors[score-1] : "rgba(0,0,0,0.08)", transition: "background 0.3s" }} />)}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["8+ chars","Uppercase","Number","Special"].map((l, i) => (
            <span key={l} style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: checks[i] ? C.green : C.gray }}>{checks[i] ? "✓" : "○"} {l}</span>
          ))}
        </div>
        {score > 0 && <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: colors[score-1], fontWeight: 800 }}>{labels[score-1]}</span>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// GLOBAL NAV
// ─────────────────────────────────────────────
function GlobalNav({ appState, dispatch }) {
  const { screen, organizer } = appState;
  const isOrgAuth = ["org-login","org-signup","org-pending","org-forgot"].includes(screen);
  const isVendorFlow = ["event-detail","map","checkout","confirm"].includes(screen);
  const isOrgArea = ["org-dashboard","org-create","org-manage","org-settings"].includes(screen);

  return (
    <nav style={{ background: C.yellow, borderBottom: `3px solid ${C.dark}`, padding: "0 22px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60, position: "sticky", top: 0, zIndex: 200, boxShadow: "0 2px 10px rgba(0,0,0,0.08)", gap: 12, flexWrap: "wrap" }}>

      {/* Logo — always clickable home */}
      <div onClick={() => dispatch({ type: "GO_HOME" })} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", flexShrink: 0 }}>
        <div style={{ width: 38, height: 38, borderRadius: "50%", background: C.blue, border: `2.5px solid ${C.dark}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🦗</div>
        <span style={{ fontSize: 18, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif" }}>Event Hopper</span>
      </div>

      {/* Breadcrumb for vendor flow */}
      {isVendorFlow && appState.currentEvent && (
        <div style={{ display: "flex", gap: 5, fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, alignItems: "center", flexWrap: "wrap" }}>
          <span onClick={() => dispatch({ type: "GO_HOME" })} style={{ cursor: "pointer", color: C.darkBlue, fontWeight: 700 }}>Home</span>
          <span>›</span>
          <span style={{ cursor: "pointer", color: C.darkBlue }}>{appState.currentEvent.tag.split(" ").slice(1).join(" ")}</span>
          <span>›</span>
          <span style={{ fontWeight: 700, color: C.dark }}>{appState.currentEvent.name}</span>
          {screen === "map" && <><span>›</span><span style={{ color: C.blue, fontWeight: 700 }}>Select Booth</span></>}
          {screen === "checkout" && <><span>›</span><span style={{ color: C.blue, fontWeight: 700 }}>Checkout</span></>}
        </div>
      )}

      {/* Organizer portal badge */}
      {isOrgAuth && <span style={{ fontSize: 10, background: "rgba(0,0,0,0.08)", color: C.dark, padding: "3px 12px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700 }}>Organizer Portal</span>}

      {/* Organizer logged-in nav */}
      {isOrgArea && organizer && (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 10, background: C.blue, color: "#fff", padding: "3px 10px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700 }}>Organizer</span>
          <span style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: C.darkBlue, fontWeight: 700 }}>{organizer.businessName}</span>
          <Btn label="Sign Out" onClick={() => dispatch({ type: "ORG_LOGOUT" })} variant="ghost" size="sm" />
        </div>
      )}

      {/* Landing page nav */}
      {screen === "landing" && (
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: -6, marginRight: 8 }}>
          <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.darkBlue }}>Are you an organizer?</span>
          <Btn label="Organizer Login" onClick={() => dispatch({ type: "GO_ORG_LOGIN" })} variant="ghost" size="sm" />
          <Btn label="List Your Event →" onClick={() => dispatch({ type: "GO_ORG_LOGIN" })} variant="primary" size="sm" />
        </div>
      )}
    </nav>
  );
}

// ─────────────────────────────────────────────
// STEP BAR (vendor flow)
// ─────────────────────────────────────────────
function StepBar({ step }) {
  return (
    <div style={{ background: "#fff", borderBottom: "1px solid rgba(0,0,0,0.06)", padding: "12px 0" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0 }}>
        {["Event Details","Select Booth","Checkout","Confirmation"].map((label, i) => {
          const n = i + 1;
          const active = step === n, done = step > n;
          return (
            <div key={label} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: done ? C.green : active ? C.blue : "rgba(0,0,0,0.06)", border: `2px solid ${done ? C.darkGreen : active ? C.darkBlue : "rgba(0,0,0,0.1)"}`, color: done || active ? "#fff" : C.gray, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", transition: "all 0.3s" }}>
                  {done ? "✓" : n}
                </div>
                <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: active ? C.blue : done ? C.green : C.gray, fontWeight: active ? 800 : 400, whiteSpace: "nowrap" }}>{label}</span>
              </div>
              {i < 3 && <div style={{ width: 48, height: 2, margin: "0 5px 16px", background: done ? C.green : "rgba(0,0,0,0.08)", transition: "background 0.3s" }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// LANDING PAGE
// ─────────────────────────────────────────────
function Landing({ onSelectEvent, onOrgLogin }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [focused, setFocused] = useState(false);
  const fleaRef = useRef(null);
  const farmRef = useRef(null);
  const scroll = (ref, d) => ref.current?.scrollBy({ left: d * 270, behavior: "smooth" });

  const filtered = (events) => {
    if (!search) return events;
    return events.filter(e => e.name.toLowerCase().includes(search.toLowerCase()) || e.location.toLowerCase().includes(search.toLowerCase()));
  };

  const EventCard = ({ event, featured }) => {
    const [hov, setHov] = useState(false);
    const pct = Math.round((event.total - event.spots) / event.total * 100);
    const almostFull = event.spots <= 5;
    return (
      <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} onClick={() => onSelectEvent(event)}
        style={{ minWidth: featured ? 286 : 224, maxWidth: featured ? 286 : 224, background: event.color, borderRadius: 16, padding: "18px 16px 14px", cursor: "pointer", border: `2.5px solid ${hov ? C.blue : "transparent"}`, boxShadow: hov ? `0 8px 28px rgba(46,139,192,0.2)` : "0 2px 8px rgba(0,0,0,0.06)", transform: hov ? "translateY(-4px)" : "none", transition: "all 0.2s", flexShrink: 0, position: "relative", overflow: "hidden" }}>
        {almostFull && <div style={{ position: "absolute", top: 10, right: 10, background: C.red, color: "#fff", fontSize: 9, fontWeight: 800, padding: "2px 8px", borderRadius: 20, fontFamily: "'Courier New', monospace" }}>🔥 ALMOST FULL</div>}
        <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.darkBlue, marginBottom: 7, fontWeight: 700 }}>{event.tag}</div>
        <h3 style={{ fontSize: featured ? 17 : 15, fontWeight: 800, color: C.dark, margin: "0 0 5px", fontFamily: "'Georgia', serif", lineHeight: 1.2 }}>{event.name}</h3>
        <div style={{ fontSize: 11, color: "#555", fontFamily: "'Courier New', monospace", marginBottom: 10 }}><span style={{ fontWeight: 700, color: C.darkBlue }}>{event.day} {event.date}</span> · {event.location}</div>
        <div style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, fontFamily: "'Courier New', monospace", color: "#777", marginBottom: 3 }}>
            <span>{event.spots} spots left</span><span>{pct}% filled</span>
          </div>
          <div style={{ height: 5, background: "rgba(0,0,0,0.1)", borderRadius: 10, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${pct}%`, background: almostFull ? C.red : C.blue, borderRadius: 10 }} />
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div><span style={{ fontSize: 17, fontWeight: 800, color: C.dark }}>${event.price}</span><span style={{ fontSize: 9, color: "#888", fontFamily: "'Courier New', monospace" }}>/booth</span></div>
          <div style={{ background: hov ? C.blue : C.yellow, color: hov ? "#fff" : C.dark, padding: "5px 12px", borderRadius: 20, fontSize: 10, fontWeight: 800, fontFamily: "'Courier New', monospace", transition: "all 0.2s", border: `2px solid ${hov ? C.blue : C.dark}` }}>Book →</div>
        </div>
      </div>
    );
  };

  const Row = ({ title, events, emoji, rowRef }) => (
    <div style={{ marginBottom: 38 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0, color: C.dark, fontFamily: "'Georgia', serif", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ background: C.yellow, border: `2px solid ${C.dark}`, borderRadius: 7, padding: "2px 8px", fontSize: 15 }}>{emoji}</span>{title}
        </h2>
        <div style={{ display: "flex", gap: 5 }}>
          {["←","→"].map((a, i) => <button key={a} onClick={() => scroll(rowRef, i === 0 ? -1 : 1)} style={{ width: 30, height: 30, borderRadius: "50%", border: `2px solid ${C.dark}`, background: C.yellow, fontSize: 12, cursor: "pointer", fontWeight: 700 }}>{a}</button>)}
        </div>
      </div>
      <div ref={rowRef} style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 10, scrollbarWidth: "none" }}>
        {filtered(events).map(e => <EventCard key={e.id} event={e} />)}
      </div>
    </div>
  );

  return (
    <div style={{ background: C.offWhite, minHeight: "100vh" }}>
      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg, ${C.blue}, ${C.darkBlue})`, padding: "52px 24px 60px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.05, backgroundImage: `radial-gradient(${C.yellow} 1.5px, transparent 1.5px)`, backgroundSize: "28px 28px" }} />
        {[{s:260,t:-60,r:-50},{s:150,t:30,r:180},{s:100,b:-30,l:60}].map((c,i) => <div key={i} style={{ position: "absolute", width: c.s, height: c.s, borderRadius: "50%", background: C.yellow, top: c.t, right: c.r, bottom: c.b, left: c.l, opacity: 0.07, pointerEvents: "none" }} />)}
        <div style={{ maxWidth: 820, margin: "0 auto", position: "relative" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.yellow, border: `2px solid ${C.dark}`, borderRadius: 20, padding: "4px 14px", marginBottom: 16 }}>
            <span>🦗</span><span style={{ fontSize: 10, fontWeight: 800, color: C.dark, fontFamily: "'Courier New', monospace", letterSpacing: 1 }}>YOUR LOCAL EVENT MARKETPLACE</span>
          </div>
          <h1 style={{ fontSize: 46, fontWeight: 800, color: "#fff", margin: "0 0 12px", lineHeight: 1.1, fontFamily: "'Georgia', serif", letterSpacing: -1 }}>
            Find your booth.<br /><span style={{ color: C.yellow }}>Hop into the market.</span>
          </h1>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.8)", margin: "0 0 8px", fontFamily: "'Courier New', monospace", maxWidth: 440, lineHeight: 1.7 }}>
            Book vendor booths at flea markets & farmers markets near you — in minutes.
          </p>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,0.12)", borderRadius: 20, padding: "5px 14px", marginBottom: 22 }}>
            <span>✅</span><span style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "rgba(255,255,255,0.9)" }}>No account needed — just find a booth and book it</span>
          </div>
          {/* Search */}
          <div style={{ display: "flex", maxWidth: 500, border: `3px solid ${focused ? C.yellow : C.dark}`, borderRadius: 50, overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.2)", background: "#fff" }}>
            <input value={search} onChange={e => setSearch(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} placeholder="Search events, cities, markets..." style={{ flex: 1, padding: "12px 18px", border: "none", outline: "none", fontSize: 13, fontFamily: "'Courier New', monospace", background: "transparent", color: C.dark }} />
            <button style={{ padding: "0 20px", background: C.blue, border: "none", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "'Georgia', serif" }}>Search</button>
          </div>
          <div style={{ display: "flex", gap: 26, marginTop: 28, flexWrap: "wrap" }}>
            {[{ num: "120+", label: "Active Events" }, { num: "2,400+", label: "Vendors Booked" }, { num: "18", label: "Cities & Growing" }].map(({ num, label }) => (
              <div key={label}><div style={{ fontSize: 22, fontWeight: 800, color: C.yellow, lineHeight: 1 }}>{num}</div><div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", fontFamily: "'Courier New', monospace", marginTop: 2 }}>{label}</div></div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ background: "#fff", borderBottom: `2px solid rgba(0,0,0,0.06)`, padding: "11px 24px", display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none" }}>
        {["All","This Weekend","Near Me","Flea Markets","Farmers Markets"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "6px 16px", borderRadius: 20, fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "'Courier New', monospace", background: filter === f ? C.blue : "transparent", color: filter === f ? "#fff" : C.gray, border: `2px solid ${filter === f ? C.blue : "rgba(0,0,0,0.1)"}`, transition: "all 0.15s" }}>{f}</button>
        ))}
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1060, margin: "0 auto", padding: "34px 22px 60px" }}>
        {/* Popular */}
        <div style={{ marginBottom: 38 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 14px", color: C.dark, fontFamily: "'Georgia', serif", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ background: C.pink, border: `2px solid ${C.dark}`, borderRadius: 7, padding: "2px 8px", fontSize: 15 }}>⭐</span>Popular This Weekend
          </h2>
          <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 10, scrollbarWidth: "none" }}>
            {filtered(POPULAR).map(e => <EventCard key={e.id} event={e} featured />)}
          </div>
        </div>
        <Row title="Flea Markets Near You" events={FLEA} emoji="🛍️" rowRef={fleaRef} />
        <Row title="Farmers Markets Near You" events={FARMERS} emoji="🌽" rowRef={farmRef} />

        {/* Organizer CTA */}
        <div style={{ background: C.yellow, border: `3px solid ${C.dark}`, borderRadius: 18, padding: "30px 34px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 18, boxShadow: `5px 5px 0 ${C.dark}` }}>
          <div>
            <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", fontWeight: 800, color: C.darkBlue, letterSpacing: 1.5, marginBottom: 6 }}>FOR EVENT ORGANIZERS</div>
            <h3 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 6px", color: C.dark, fontFamily: "'Georgia', serif" }}>Running an event?</h3>
            <p style={{ fontSize: 12, color: "#555", fontFamily: "'Courier New', monospace", margin: "0 0 10px", maxWidth: 360, lineHeight: 1.6 }}>Upload your venue map, set booth prices, and let vendors book themselves. Zero spreadsheets. Zero chasing payments.</p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              {["✅ Vendors book & pay instantly","✅ Auto confirmations","✅ Real-time revenue"].map(item => (
                <span key={item} style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.darkBlue }}>{item}</span>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Btn label="List Your Event →" onClick={onOrgLogin} variant="primary" size="lg" />
            <span onClick={onOrgLogin} style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.darkBlue, textAlign: "center", cursor: "pointer", textDecoration: "underline" }}>Organizer Login</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{ background: C.dark, color: "rgba(255,255,255,0.5)", padding: "26px", textAlign: "center", fontFamily: "'Courier New', monospace", fontSize: 11, borderTop: `3px solid ${C.blue}` }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.blue, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🦗</div>
          <span style={{ fontSize: 14, fontWeight: 800, color: C.yellow, fontFamily: "'Georgia', serif" }}>Event Hopper</span>
        </div>
        <p style={{ margin: "0 0 4px" }}>Your local community event marketplace · Flea Markets · Farmers Markets</p>
        <p style={{ margin: "0 0 4px", opacity: 0.6 }}>Vendors — no account needed · browse, pick a booth, and pay in minutes</p>
        <p style={{ margin: 0, opacity: 0.3 }}>© 2025 Event Hopper. All rights reserved.</p>
      </footer>
    </div>
  );
}

// ─────────────────────────────────────────────
// EVENT DETAIL
// ─────────────────────────────────────────────
function EventDetail({ event, onNext, onBack }) {
  const [faqOpen, setFaqOpen] = useState(null);
  const pct = Math.round((event.total - event.spots) / event.total * 100);
  const faqs = [
    { q: "What's included with my booth?", a: "Each booth is a 10×10 ft space. Vendors bring their own tables, chairs, and display materials." },
    { q: "Can I cancel my booking?", a: "Cancellations 7+ days before the event are eligible for a full refund. No refunds within 7 days." },
    { q: "Is this indoors or outdoors?", a: event.id === 5 ? "This is an indoor event inside Rosebud Retro." : "This is an outdoor event. Please prepare for weather conditions." },
  ];
  return (
    <div style={{ background: C.offWhite, minHeight: "100vh" }}>
      <div style={{ background: `linear-gradient(135deg, ${C.blue}, ${C.darkBlue})`, padding: "40px 24px 48px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.05, backgroundImage: `radial-gradient(${C.yellow} 1.5px, transparent 1.5px)`, backgroundSize: "26px 26px" }} />
        <div style={{ maxWidth: 820, margin: "0 auto", position: "relative" }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            <span style={{ background: C.yellow, border: `2px solid ${C.dark}`, borderRadius: 20, padding: "3px 12px", fontSize: 10, fontWeight: 800, fontFamily: "'Courier New', monospace" }}>{event.tag}</span>
            <span style={{ background: C.pink, border: `2px solid ${C.dark}`, borderRadius: 20, padding: "3px 12px", fontSize: 10, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark }}>Hosted by {event.organizer}</span>
          </div>
          <h1 style={{ fontSize: 40, fontWeight: 800, color: "#fff", margin: "0 0 12px", fontFamily: "'Georgia', serif", letterSpacing: -0.5 }}>{event.name}</h1>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            {[{ icon: "📅", text: event.fullDate }, { icon: "🕙", text: event.time }, { icon: "📍", text: event.address }].map(({ icon, text }) => (
              <div key={text} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontFamily: "'Courier New', monospace", color: "rgba(255,255,255,0.88)" }}>
                <span>{icon}</span><span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ maxWidth: 820, margin: "0 auto", padding: "28px 22px 120px", display: "flex", gap: 24, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 420px" }}>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: C.dark, margin: "0 0 10px", fontFamily: "'Georgia', serif", borderBottom: `2px solid ${C.yellow}`, paddingBottom: 7, display: "inline-block" }}>About This Event</h2>
            <p style={{ fontSize: 13, color: "#555", fontFamily: "'Courier New', monospace", lineHeight: 1.8, margin: 0 }}>{event.description}</p>
          </div>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: C.dark, margin: "0 0 10px", fontFamily: "'Georgia', serif", borderBottom: `2px solid ${C.yellow}`, paddingBottom: 7, display: "inline-block" }}>Event Details</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[{ icon: "📅", label: "Date", value: event.fullDate }, { icon: "🕙", label: "Time", value: event.time }, { icon: "🏪", label: "Total Vendor Spots", value: `${event.total} vendors` }].map(({ icon, label, value }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff", borderRadius: 9, padding: "10px 14px", border: "1.5px solid rgba(0,0,0,0.07)" }}>
                  <span style={{ fontSize: 20 }}>{icon}</span>
                  <div><div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 1 }}>{label}</div><div style={{ fontSize: 12, fontWeight: 700, color: C.dark, fontFamily: "'Georgia', serif" }}>{value}</div></div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: C.dark, margin: "0 0 10px", fontFamily: "'Georgia', serif", borderBottom: `2px solid ${C.yellow}`, paddingBottom: 7, display: "inline-block" }}>FAQs</h2>
            {faqs.map((faq, i) => (
              <div key={i} style={{ borderBottom: "1px solid rgba(0,0,0,0.07)", padding: "10px 0" }}>
                <div onClick={() => setFaqOpen(faqOpen === i ? null : i)} style={{ display: "flex", justifyContent: "space-between", cursor: "pointer" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.dark, fontFamily: "'Georgia', serif" }}>{faq.q}</span>
                  <span style={{ fontSize: 17, color: C.blue, transform: faqOpen === i ? "rotate(45deg)" : "none", transition: "transform 0.2s" }}>+</span>
                </div>
                {faqOpen === i && <p style={{ fontSize: 12, color: C.gray, fontFamily: "'Courier New', monospace", margin: "7px 0 0", lineHeight: 1.7 }}>{faq.a}</p>}
              </div>
            ))}
          </div>
        </div>
        {/* Booking card */}
        <div style={{ flex: "0 0 240px" }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: "20px", border: `2.5px solid ${C.dark}`, boxShadow: `5px 5px 0 ${C.dark}`, position: "sticky", top: 72 }}>
            <div style={{ marginBottom: 10 }}>
              <span style={{ fontSize: 26, fontWeight: 800, color: C.dark }}>${event.price}</span>
              {event.maxPrice > event.price && <span style={{ fontSize: 11, color: C.gray, fontFamily: "'Courier New', monospace" }}> – ${event.maxPrice}</span>}
              <span style={{ fontSize: 10, color: C.gray, fontFamily: "'Courier New', monospace" }}> / booth</span>
            </div>
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 4 }}>
                <span style={{ color: event.spots <= 5 ? C.red : C.darkBlue, fontWeight: 700 }}>{event.spots <= 5 ? `🔥 Only ${event.spots} left!` : `${event.spots} spots available`}</span>
                <span>{pct}% filled</span>
              </div>
              <div style={{ height: 6, background: "rgba(0,0,0,0.07)", borderRadius: 10, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: event.spots <= 5 ? C.red : C.blue, borderRadius: 10 }} />
              </div>
            </div>
            {[{ icon: "📅", text: `${event.day} ${event.date}` }, { icon: "🕙", text: event.time.split("–")[0].trim() }, { icon: "📐", text: "All booths 10×10 ft" }].map(({ icon, text }) => (
              <div key={text} style={{ display: "flex", gap: 7, alignItems: "center", padding: "5px 0", borderBottom: "1px solid rgba(0,0,0,0.05)" }}>
                <span style={{ fontSize: 12 }}>{icon}</span><span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#555" }}>{text}</span>
              </div>
            ))}
            <Btn label="Select Your Booth →" onClick={onNext} variant="primary" full size="lg" />
            <p style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray, textAlign: "center", marginTop: 8, lineHeight: 1.5 }}>You won't be charged until you confirm.</p>
          </div>
        </div>
      </div>
      {/* Sticky bottom bar */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff", borderTop: `3px solid ${C.dark}`, padding: "11px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 100, boxShadow: "0 -4px 14px rgba(0,0,0,0.07)", flexWrap: "wrap", gap: 10 }}>
        <div><span style={{ fontSize: 20, fontWeight: 800, color: C.dark }}>${event.price}</span><span style={{ fontSize: 11, color: C.gray, fontFamily: "'Courier New', monospace" }}>{event.maxPrice > event.price ? ` – $${event.maxPrice}` : ""} / booth · {event.spots} spots left</span></div>
        <Btn label="Select Your Booth →" onClick={onNext} variant="primary" />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// BOOTH MAP
// ─────────────────────────────────────────────
function BoothMap({ event, booths, selected, setSelected, onNext, onBack }) {
  const [tooltip, setTooltip] = useState(null);
  const available = booths.filter(b => b.status === "available").length;
  const taken = booths.filter(b => b.status === "taken").length;
  const isRosebud = event.id === 1;

  return (
    <div style={{ background: "linear-gradient(150deg, #1a2a0a, #2a3a1a)", minHeight: "100vh" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "20px 18px 110px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#a0c870", letterSpacing: 2, textTransform: "uppercase", marginBottom: 3 }}>🌹 {event.name} · {event.organizer}</div>
            <h2 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: "#f0ead8", fontFamily: "'Georgia', serif" }}>Pick Your Booth</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#8a9870", margin: "3px 0 0" }}>{event.fullDate} · {event.time}</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {[{ color: C.green, num: available, label: "Available" }, { color: C.red, num: taken, label: "Taken" }].map(({ color, num, label }) => (
              <div key={label} style={{ background: "rgba(255,255,255,0.07)", borderRadius: 9, padding: "8px 13px", display: "flex", alignItems: "center", gap: 7, border: "1px solid rgba(255,255,255,0.1)" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
                <div><div style={{ fontSize: 14, fontWeight: 800, color: "#f0ead8", lineHeight: 1 }}>{num}</div><div style={{ fontSize: 8, fontFamily: "'Courier New', monospace", color: "#8a9870", textTransform: "uppercase" }}>{label}</div></div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: "relative", borderRadius: 14, overflow: "hidden", boxShadow: "0 6px 32px rgba(0,0,0,0.5)", border: "2px solid rgba(242,201,76,0.2)", marginBottom: 12 }}>
          {isRosebud ? (
            <svg viewBox="0 0 900 900" style={{ width: "100%", height: "auto", display: "block" }} xmlns="http://www.w3.org/2000/svg">
              <rect width="900" height="900" fill="#5a8a3a" />
              <rect x="240" y="150" width="640" height="730" rx="4" fill="#b8b0a0" />
              <rect x="0" y="100" width="230" height="800" fill="#4a4a4a" />
              <rect x="100" y="110" width="28" height="780" fill="#555" />
              {[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i => <rect key={i} x="112" y={120+i*58} width="4" height="30" fill="#f2c94c" opacity="0.7" />)}
              {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => <rect key={`l${i}`} x="8" y={112+i*65} width="90" height="60" rx="2" fill="#3a3a3a" stroke="white" strokeWidth="1.5" opacity="0.9" />)}
              {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => <rect key={`r${i}`} x="130" y={112+i*65} width="90" height="60" rx="2" fill="#3a3a3a" stroke="white" strokeWidth="1.5" opacity="0.9" />)}
              {[0,1,2,3,4,5,6,7,8,9].map(i => <g key={i}><rect x="14" y={118+i*65} width="78" height="46" rx="6" fill="#6a7a8a" opacity="0.85" /><circle cx="26" cy={158+i*65} r="6" fill="#222" /><circle cx="82" cy={158+i*65} r="6" fill="#222" /></g>)}
              <rect x="4" y="870" width="220" height="26" rx="4" fill="#f2c94c" opacity="0.9" />
              <text x="114" y="888" textAnchor="middle" fill="#1a0f00" fontSize="13" fontWeight="bold" fontFamily="Georgia, serif">PARKING</text>
              <rect x="240" y="150" width="340" height="390" rx="6" fill="#c87840" />
              <rect x="255" y="165" width="310" height="360" rx="4" fill="#b86830" />
              {[0,1,2,3,4,5,6,7,8,9].map(i => <line key={i} x1="255" y1={165+i*37} x2="565" y2={165+i*37} stroke="#a05820" strokeWidth="1" opacity="0.5" />)}
              <rect x="268" y="195" width="286" height="54" rx="8" fill="#2a1a08" opacity="0.72" />
              <text x="411" y="226" textAnchor="middle" fill="#f2c94c" fontSize="26" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="3">THE HALL CP</text>
              <rect x="580" y="150" width="160" height="160" rx="4" fill="#d4a870" opacity="0.7" />
              {[0,1,2,3,4,5,6].map(i => <rect key={i} x="582" y={152+i*22} width="156" height="3" fill="#b88040" opacity="0.5" />)}
              <circle cx="620" cy="190" r="18" fill="#ff6b6b" opacity="0.8" />
              <circle cx="660" cy="220" r="18" fill="#ff6b6b" opacity="0.8" />
              <pattern id="asp" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 L40 20 M20 0 L20 40" stroke="#a8a098" strokeWidth="0.5" opacity="0.3" /></pattern>
              <rect x="240" y="540" width="640" height="340" fill="url(#asp)" />
              <rect x="262" y="612" width="122" height="26" rx="6" fill="#1a0f00" opacity="0.92" />
              <rect x="264" y="614" width="118" height="22" rx="5" fill="none" stroke="#f2c94c" strokeWidth="1.5" />
              <text x="323" y="629" textAnchor="middle" fill="#f2c94c" fontSize="11" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="1.8">MAIN ENTRANCE</text>
              <circle cx="309" cy="660" r="24" fill="none" stroke="#f2c94c" strokeWidth="2" opacity="0.45" />
              <polygon points="322,662 344,666 322,670" fill="#f2c94c" />
            </svg>
          ) : (
            <svg viewBox="0 0 800 550" style={{ width: "100%", height: "auto", display: "block" }} xmlns="http://www.w3.org/2000/svg">
              <rect width="800" height="550" fill="#5a8a3a" />
              <rect x="60" y="40" width="680" height="470" rx="8" fill="#b8b0a0" />
              <pattern id="asp2" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 L40 20 M20 0 L20 40" stroke="#a8a098" strokeWidth="0.5" opacity="0.3" /></pattern>
              <rect x="62" y="42" width="676" height="466" fill="url(#asp2)" />
              <rect x="280" y="210" width="240" height="32" rx="6" fill="#2a1a08" opacity="0.7" />
              <text x="400" y="231" textAnchor="middle" fill="#f2c94c" fontSize="16" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="2">{event.organizer.toUpperCase()}</text>
              <text x="400" y="530" textAnchor="middle" fill="#f2c94c" fontSize="10" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="1.5">↑ ENTRANCE</text>
            </svg>
          )}
          {booths.map(booth => {
            const isTaken = booth.status === "taken", isSel = selected?.id === booth.id, isHov = tooltip === booth.id;
            return (
              <div key={booth.id} onClick={e => { e.stopPropagation(); if (!isTaken) setSelected(p => p?.id === booth.id ? null : booth); }}
                onMouseEnter={() => setTooltip(booth.id)} onMouseLeave={() => setTooltip(null)}
                style={{ position: "absolute", left: `${booth.x}%`, top: `${booth.y}%`, transform: `translate(-50%,-50%)${isSel ? " scale(1.2)" : isHov && !isTaken ? " scale(1.07)" : ""}`, width: 30, height: 30, borderRadius: 6, background: isTaken ? C.red : isSel ? C.yellow : C.green, border: `2px solid ${isSel ? "#b08020" : isTaken ? "#962d22" : C.darkGreen}`, cursor: isTaken ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: isSel ? `0 0 0 3px rgba(249,217,35,0.4)` : "0 2px 6px rgba(0,0,0,0.3)", transition: "all 0.15s", zIndex: isSel ? 20 : isHov ? 15 : 10 }}>
                <span style={{ fontSize: 8, fontWeight: 800, color: isTaken ? "#ffaaaa" : isSel ? C.dark : "#fff", fontFamily: "'Courier New', monospace", userSelect: "none" }}>{booth.id}</span>
                {isHov && (
                  <div style={{ position: "absolute", bottom: "calc(100% + 6px)", left: "50%", transform: "translateX(-50%)", background: isTaken ? "#3a0a0a" : C.dark, color: isTaken ? "#ffaaaa" : "#f5e6c8", padding: "4px 8px", borderRadius: 6, fontSize: 9, fontFamily: "'Courier New', monospace", whiteSpace: "nowrap", border: `1px solid ${isTaken ? C.red : C.yellow}`, zIndex: 30, pointerEvents: "none" }}>
                    {isTaken ? `Booth #${booth.id} · Reserved` : `Booth #${booth.id} · ${booth.tier === "premium" ? "⭐ Premium" : "Standard"} · $${booth.price}`}
                    <div style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: `4px solid ${isTaken ? C.red : C.yellow}` }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 14, marginBottom: 12, flexWrap: "wrap" }}>
          {[{ bg: C.green, border: C.darkGreen, label: "Available" }, { bg: C.red, border: "#962d22", label: "Reserved" }, { bg: C.yellow, border: "#b08020", label: "Your Pick" }].map(({ bg, border, label }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontFamily: "'Courier New', monospace", color: "#8a9870" }}>
              <div style={{ width: 12, height: 12, borderRadius: 3, background: bg, border: `2px solid ${border}` }} />{label}
            </div>
          ))}
          <div style={{ marginLeft: "auto", fontSize: 10, fontFamily: "'Courier New', monospace", color: "#8a9870" }}>Standard ${event.price} · Premium ${event.maxPrice}</div>
        </div>
      </div>

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#0a1505", borderTop: `3px solid rgba(242,201,76,0.3)`, padding: "12px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 100, flexWrap: "wrap", gap: 10 }}>
        <Btn label="← Back" onClick={onBack} variant="ghost" />
        {selected ? (
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#b0c890" }}>
              Booth #{selected.id} · {selected.tier === "premium" ? "⭐ Premium" : "Standard"} · <span style={{ fontSize: 18, fontWeight: 800, color: C.yellow }}>${selected.price}</span>
            </div>
            <Btn label="Continue to Checkout →" onClick={onNext} variant="yellow" />
          </div>
        ) : (
          <p style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: "#6a7860", margin: 0 }}>Tap an available booth to select it</p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CHECKOUT
// ─────────────────────────────────────────────
function Checkout({ event, selected, onBack, onConfirm }) {
  const [form, setForm] = useState({ name: "", business: "", email: "", phone: "", selling: "" });
  const [card, setCard] = useState({ num: "", exp: "", cvc: "" });
  const [cardFocused, setCardFocused] = useState(null);
  const total = selected.price + 2.50 + 1.75;
  const formatCard = v => v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  const formatExp = v => { const c = v.replace(/\D/g,"").slice(0,4); return c.length >= 3 ? `${c.slice(0,2)}/${c.slice(2)}` : c; };
  const cardComplete = card.num.replace(/\s/g,"").length === 16 && card.exp.length === 5 && card.cvc.length >= 3;
  const formValid = form.name && form.email && form.selling && cardComplete;

  return (
    <div style={{ background: C.offWhite, minHeight: "100vh" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "26px 20px 60px", display: "flex", gap: 22, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 360px" }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: C.dark, margin: "0 0 4px", fontFamily: "'Georgia', serif" }}>Complete Your Booking</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: `${C.green}12`, border: `1.5px solid ${C.green}33`, borderRadius: 8, padding: "7px 12px", marginBottom: 18 }}>
            <span>✅</span><span style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.darkGreen }}>No account needed — fill in your details and pay.</span>
          </div>

          {/* Vendor info */}
          <div style={{ background: "#fff", borderRadius: 12, padding: "18px", border: "1.5px solid rgba(0,0,0,0.08)", marginBottom: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.gray, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Your Information</div>
            {[{ k: "name", l: "Full Name", p: "Jane Smith", req: true }, { k: "business", l: "Business Name", p: "Jane's Vintage" }, { k: "email", l: "Email Address", p: "jane@example.com", req: true }, { k: "phone", l: "Phone", p: "(555) 000-0000" }, { k: "selling", l: "What are you selling?", p: "Vintage clothing, handmade jewelry...", req: true }].map(({ k, l, p, req }) => (
              <FInput key={k} label={l} value={form[k]} onChange={v => setForm(f => ({ ...f, [k]: v }))} placeholder={p} required={req} />
            ))}
          </div>

          {/* Card */}
          <div style={{ background: "#fff", borderRadius: 12, padding: "18px", border: "1.5px solid rgba(0,0,0,0.08)", marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.gray, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Payment Details</div>
            <div style={{ marginBottom: 10 }}>
              <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Card Number</label>
              <input value={card.num} onChange={e => setCard(c => ({ ...c, num: formatCard(e.target.value) }))} placeholder="1234 5678 9012 3456" onFocus={() => setCardFocused("num")} onBlur={() => setCardFocused(null)}
                style={{ width: "100%", padding: "11px 14px", borderRadius: 9, fontSize: 13, fontFamily: "'Courier New', monospace", outline: "none", background: "#fff", color: C.dark, boxSizing: "border-box", border: `2px solid ${cardFocused === "num" ? C.blue : "rgba(0,0,0,0.12)"}` }} />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Expiry</label>
                <input value={card.exp} onChange={e => setCard(c => ({ ...c, exp: formatExp(e.target.value) }))} placeholder="MM/YY" onFocus={() => setCardFocused("exp")} onBlur={() => setCardFocused(null)}
                  style={{ width: "100%", padding: "11px 14px", borderRadius: 9, fontSize: 13, fontFamily: "'Courier New', monospace", outline: "none", background: "#fff", color: C.dark, boxSizing: "border-box", border: `2px solid ${cardFocused === "exp" ? C.blue : "rgba(0,0,0,0.12)"}` }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>CVC</label>
                <input value={card.cvc} onChange={e => setCard(c => ({ ...c, cvc: e.target.value.replace(/\D/g,"").slice(0,4) }))} placeholder="123" type="password" onFocus={() => setCardFocused("cvc")} onBlur={() => setCardFocused(null)}
                  style={{ width: "100%", padding: "11px 14px", borderRadius: 9, fontSize: 13, fontFamily: "'Courier New', monospace", outline: "none", background: "#fff", color: C.dark, boxSizing: "border-box", border: `2px solid ${cardFocused === "cvc" ? C.blue : "rgba(0,0,0,0.12)"}` }} />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
              <span style={{ fontSize: 12 }}>🔒</span>
              <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray }}>Secured by Stripe · PCI DSS compliant</span>
            </div>
          </div>

          <p style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 14, lineHeight: 1.6 }}>
            By completing you agree to the <span style={{ color: C.blue, textDecoration: "underline", cursor: "pointer" }}>Event Hopper Vendor Terms</span>.
          </p>

          <div style={{ display: "flex", gap: 10 }}>
            <Btn label="← Back" onClick={onBack} variant="ghost" />
            <button onClick={onConfirm} disabled={!formValid} style={{ flex: 1, background: formValid ? C.blue : "rgba(0,0,0,0.07)", color: formValid ? "#fff" : C.gray, border: `2.5px solid ${formValid ? C.dark : "rgba(0,0,0,0.1)"}`, borderRadius: 10, padding: "13px", fontSize: 14, fontWeight: 800, cursor: formValid ? "pointer" : "not-allowed", fontFamily: "'Georgia', serif", boxShadow: formValid ? `3px 3px 0 ${C.dark}` : "none" }}>
              {formValid ? `Complete Booking · $${total.toFixed(2)}` : "Fill in required fields to continue"}
            </button>
          </div>
        </div>

        {/* Summary */}
        <div style={{ flex: "0 0 230px" }}>
          <div style={{ background: "#fff", borderRadius: 14, padding: "18px", border: `2.5px solid ${C.dark}`, boxShadow: `4px 4px 0 ${C.dark}`, position: "sticky", top: 72 }}>
            <div style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.gray, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12, borderBottom: "1px solid rgba(0,0,0,0.07)", paddingBottom: 9 }}>Order Summary</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 3 }}>{event.name}</div>
            <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 3 }}>Booth #{selected.id} · {selected.tier === "premium" ? "⭐ Premium" : "Standard"}</div>
            <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 12 }}>{event.fullDate}</div>
            {[{ l: "Booth fee", v: `$${selected.price}` }, { l: "Platform fee", v: "$2.50" }, { l: "Processing", v: "$1.75" }].map(({ l, v }) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 5 }}><span>{l}</span><span>{v}</span></div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 800, color: C.dark, borderTop: "1px solid rgba(0,0,0,0.07)", paddingTop: 9, marginTop: 3 }}><span>Total</span><span>${total.toFixed(2)}</span></div>
            <div style={{ marginTop: 12, padding: "8px", background: `${C.green}12`, borderRadius: 7, border: `1px solid ${C.green}44` }}>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.darkGreen, fontWeight: 700, textAlign: "center" }}>🔒 Secure checkout by Stripe</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CONFIRMATION
// ─────────────────────────────────────────────
function Confirmation({ event, selected, onReset }) {
  const [claimedAccount, setClaimedAccount] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const total = selected.price + 2.50 + 1.75;
  const confirmNum = `EH-${event.id}${selected.id}${Date.now().toString().slice(-4)}`;

  return (
    <div style={{ background: C.offWhite, minHeight: "100vh" }}>
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "36px 20px 60px" }}>
        {/* Success */}
        <div style={{ background: "#fff", borderRadius: 20, padding: "36px 32px", textAlign: "center", border: `2.5px solid ${C.dark}`, boxShadow: `6px 6px 0 ${C.dark}`, marginBottom: 18 }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: C.green, color: "#fff", fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", boxShadow: `0 4px 16px ${C.green}44` }}>✓</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: C.dark, margin: "0 0 4px", fontFamily: "'Georgia', serif" }}>You're Booked!</h2>
          <p style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 20px" }}>{event.name} · {event.fullDate}</p>
          <div style={{ background: "#f8f8f8", borderRadius: 8, padding: "7px 14px", marginBottom: 16, display: "inline-block", border: "1px solid rgba(0,0,0,0.07)" }}>
            <div style={{ fontSize: 8, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 1 }}>CONFIRMATION #</div>
            <div style={{ fontSize: 13, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark }}>{confirmNum}</div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 14 }}>
            <div style={{ background: "#f0fff4", border: `2px solid ${C.green}`, borderRadius: 9, padding: "9px 20px", fontWeight: 800, fontSize: 19, color: C.dark }}>Booth #{selected.id}</div>
            <div style={{ background: "#f0f8ff", border: `2px solid ${C.blue}`, borderRadius: 9, padding: "9px 14px", fontSize: 11, color: C.darkBlue, fontFamily: "'Courier New', monospace", display: "flex", alignItems: "center" }}>
              {selected.tier === "premium" ? "⭐ Premium" : "Standard"} · 10×10
            </div>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: C.dark, marginBottom: 16 }}>
            <span style={{ color: C.blue }}>${total.toFixed(2)}</span> <span style={{ fontSize: 12, color: C.gray, fontWeight: 400, fontFamily: "'Courier New', monospace" }}>paid</span>
          </div>
          {/* QR code */}
          <div style={{ background: "#f8f8f8", border: `2px dashed rgba(0,0,0,0.12)`, borderRadius: 10, padding: "18px", marginBottom: 14 }}>
            <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 7 }}>YOUR CHECK-IN QR CODE</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 3, width: 112, margin: "0 auto 7px" }}>
              {Array.from({ length: 64 }, (_, i) => <div key={i} style={{ width: 11, height: 11, background: Math.random() > 0.5 ? C.dark : "transparent", borderRadius: 1 }} />)}
            </div>
            <div style={{ fontSize: 8, fontFamily: "'Courier New', monospace", color: C.gray }}>{confirmNum}</div>
          </div>
          <p style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, lineHeight: 1.7, margin: 0 }}>
            📧 Confirmation email with QR code and event details has been sent.
          </p>
        </div>

        {/* Soft account CTA */}
        {!dismissed && !claimedAccount && (
          <div style={{ background: `linear-gradient(135deg, ${C.blue}12, ${C.blue}06)`, border: `2px solid ${C.blue}33`, borderRadius: 14, padding: "18px 20px", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <span style={{ fontSize: 26, flexShrink: 0 }}>🦗</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 4 }}>Save your booking history</div>
                <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 10px", lineHeight: 1.6 }}>
                  Create a free account to view all your bookings, get event reminders, and book faster next time — your info is already saved.
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button onClick={() => setClaimedAccount(true)} style={{ background: C.blue, color: "#fff", border: `2px solid ${C.dark}`, borderRadius: 8, padding: "7px 16px", fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: "'Georgia', serif", boxShadow: `2px 2px 0 ${C.dark}` }}>
                    Create Free Account →
                  </button>
                  <button onClick={() => setDismissed(true)} style={{ background: "transparent", border: "none", color: C.gray, fontSize: 11, cursor: "pointer", fontFamily: "'Courier New', monospace", textDecoration: "underline", padding: "7px 4px" }}>
                    No thanks
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Account claimed success */}
        {claimedAccount && (
          <div style={{ background: `${C.green}12`, border: `2px solid ${C.green}`, borderRadius: 12, padding: "14px 18px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>✅</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.darkGreen, fontFamily: "'Georgia', serif" }}>Account created!</div>
              <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray }}>Check your email to set your password and access your bookings.</div>
            </div>
          </div>
        )}

        {/* Event logistics */}
        <div style={{ background: "#fff", borderRadius: 14, padding: "20px", border: "1.5px solid rgba(0,0,0,0.08)", marginBottom: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.gray, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>📋 Event Day Info</div>
          {[{ icon: "📅", label: "Date", value: event.fullDate }, { icon: "🕙", label: "Time", value: event.time }, { icon: "📍", label: "Address", value: event.address }, { icon: "🏪", label: "Booth", value: `#${selected.id} · ${selected.tier === "premium" ? "Premium" : "Standard"} · 10×10 ft` }, { icon: "👤", label: "Organizer", value: event.organizer }].map(({ icon, label, value }) => (
            <div key={label} style={{ display: "flex", gap: 10, padding: "7px 0", borderBottom: "1px solid rgba(0,0,0,0.05)" }}>
              <span style={{ fontSize: 14 }}>{icon}</span>
              <div><div style={{ fontSize: 8, fontFamily: "'Courier New', monospace", color: C.gray, textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</div><div style={{ fontSize: 11, fontWeight: 700, color: C.dark, fontFamily: "'Courier New', monospace", marginTop: 1 }}>{value}</div></div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button style={{ flex: 1, background: C.blue, color: "#fff", border: `2.5px solid ${C.dark}`, borderRadius: 10, padding: "12px", fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "'Georgia', serif", boxShadow: `3px 3px 0 ${C.dark}` }}>
            📥 Download Ticket
          </button>
          <button onClick={onReset} style={{ flex: 1, background: "transparent", border: `2px solid rgba(0,0,0,0.12)`, borderRadius: 10, padding: "12px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace", color: C.gray }}>
            Browse More Events
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ORGANIZER AUTH
// ─────────────────────────────────────────────
function OrgLogin({ onSignUp, onForgot, onSuccess }) {
  const [email, setEmail] = useState(""); const [pass, setPass] = useState(""); const [err, setErr] = useState(null); const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (!email || !pass) return setErr("Please enter your email and password");
    setLoading(true); setErr(null);
    await new Promise(r => setTimeout(r, 1000));
    if (email === "pending@test.com") { setErr("Your account is pending approval."); setLoading(false); return; }
    onSuccess({ email, businessName: email.includes("hall") ? "The Hall CP" : "My Event Co", firstName: "Alex" });
    setLoading(false);
  };
  return (
    <div style={{ background: C.offWhite, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", backgroundImage: `radial-gradient(${C.yellow}44 1px, transparent 1px)`, backgroundSize: "28px 28px" }}>
      <div style={{ width: "100%", maxWidth: 440, background: "#fff", borderRadius: 20, border: `2.5px solid ${C.dark}`, boxShadow: `6px 6px 0 ${C.dark}`, overflow: "hidden" }}>
        <div style={{ background: `linear-gradient(135deg, ${C.blue}, ${C.darkBlue})`, padding: "24px 28px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.05, backgroundImage: `radial-gradient(${C.yellow} 1.5px, transparent 1.5px)`, backgroundSize: "22px 22px" }} />
          <div style={{ position: "relative" }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#fff", margin: "0 0 4px", fontFamily: "'Georgia', serif" }}>Welcome back</h2>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.75)", margin: 0, fontFamily: "'Courier New', monospace" }}>Sign in to your Event Hopper organizer account</p>
          </div>
        </div>
        <div style={{ padding: "24px 26px 28px" }}>
          {err && <div style={{ background: "#fff5f5", border: `2px solid ${C.red}`, borderRadius: 9, padding: "8px 12px", marginBottom: 14, fontSize: 12, fontFamily: "'Courier New', monospace", color: C.red }}>⚠️ {err}</div>}
          <FInput label="Email Address" type="email" value={email} onChange={setEmail} placeholder="you@business.com" />
          <FInput label="Password" type="password" value={pass} onChange={setPass} placeholder="Your password" />
          <div style={{ textAlign: "right", margin: "-6px 0 14px" }}>
            <span onClick={onForgot} style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.blue, cursor: "pointer", textDecoration: "underline" }}>Forgot password?</span>
          </div>
          <Btn label={loading ? "Signing in..." : "Sign In →"} onClick={submit} variant="primary" full size="lg" loading={loading} disabled={!email || !pass} />
          <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "16px 0" }}>
            <div style={{ flex: 1, height: 1, background: "rgba(0,0,0,0.1)" }} />
            <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>NEW HERE?</span>
            <div style={{ flex: 1, height: 1, background: "rgba(0,0,0,0.1)" }} />
          </div>
          <Btn label="Apply to List Events →" onClick={onSignUp} variant="yellow" full size="lg" />
          <p style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, textAlign: "center", marginTop: 12 }}>
            Looking to book a booth? <span onClick={() => {}} style={{ color: C.blue, cursor: "pointer", textDecoration: "underline" }}>Browse events →</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function OrgSignUp({ onLogin, onSuccess }) {
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "", businessName: "", businessType: "", city: "", state: "", website: "", eventDescription: "", howDidYouHear: "" });
  const [errs, setErrs] = useState({}); const [agreed, setAgreed] = useState(false); const [loading, setLoading] = useState(false);
  const set = (k, v) => { setF(p => ({ ...p, [k]: v })); setErrs(p => ({ ...p, [k]: null })); };
  const validate = () => {
    const e = {};
    if (!f.firstName) e.firstName = "Required"; if (!f.lastName) e.lastName = "Required";
    if (!f.email || !/\S+@\S+\.\S+/.test(f.email)) e.email = "Valid email required";
    if (!f.password || f.password.length < 8) e.password = "Min 8 characters";
    if (f.password !== f.confirmPassword) e.confirmPassword = "Passwords don't match";
    if (!f.businessName) e.businessName = "Required"; if (!f.businessType) e.businessType = "Required";
    if (!f.city) e.city = "Required"; if (!f.eventDescription) e.eventDescription = "Required";
    if (!agreed) e.agreed = "Required";
    setErrs(e); return Object.keys(e).length === 0;
  };
  const submit = async () => {
    if (!validate()) return;
    setLoading(true); await new Promise(r => setTimeout(r, 1500));
    onSuccess({ email: f.email, businessName: f.businessName, firstName: f.firstName });
    setLoading(false);
  };
  const strong = f.password.length >= 8 && /[A-Z]/.test(f.password) && /[0-9]/.test(f.password);
  const bTypes = [["flea_market","🛍️ Flea Market"],["farmers_market","🌽 Farmer Market"],["trade_show","🏢 Trade Show"],["other_event_company","🎪 Other Event Company"]];
  const selStyle = { width: "100%", padding: "11px 14px", borderRadius: 9, fontSize: 13, fontFamily: "'Courier New', monospace", outline: "none", background: "#fff", border: "2px solid rgba(0,0,0,0.12)", cursor: "pointer", color: C.dark };

  return (
    <div style={{ background: C.offWhite, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px", backgroundImage: `radial-gradient(${C.yellow}44 1px, transparent 1px)`, backgroundSize: "28px 28px" }}>
      <div style={{ width: "100%", maxWidth: 500, background: "#fff", borderRadius: 20, border: `2.5px solid ${C.dark}`, boxShadow: `6px 6px 0 ${C.dark}`, overflow: "hidden" }}>
        <div style={{ background: `linear-gradient(135deg, ${C.blue}, ${C.darkBlue})`, padding: "22px 28px" }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#fff", margin: "0 0 4px", fontFamily: "'Georgia', serif" }}>Apply to list events</h2>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.75)", margin: 0, fontFamily: "'Courier New', monospace" }}>We'll review and approve your account within 24 hours</p>
        </div>
        <div style={{ padding: "22px 26px 26px", maxHeight: "65vh", overflowY: "auto" }}>
          {/* Personal */}
          <div style={{ background: "#fafafa", borderRadius: 10, padding: "14px", border: "1.5px solid rgba(0,0,0,0.07)", marginBottom: 12 }}>
            <div style={{ fontSize: 10, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>👤 Your Information</div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}><FInput label="First Name" value={f.firstName} onChange={v => set("firstName", v)} placeholder="Jane" required error={errs.firstName} /></div>
              <div style={{ flex: 1 }}><FInput label="Last Name" value={f.lastName} onChange={v => set("lastName", v)} placeholder="Smith" required error={errs.lastName} /></div>
            </div>
            <FInput label="Email" type="email" value={f.email} onChange={v => set("email", v)} placeholder="jane@business.com" required error={errs.email} />
            <FInput label="Password" type="password" value={f.password} onChange={v => set("password", v)} placeholder="Create a strong password" required error={errs.password} />
            {f.password && <PassStrength pw={f.password} />}
            <FInput label="Confirm Password" type="password" value={f.confirmPassword} onChange={v => set("confirmPassword", v)} placeholder="Re-enter password" required error={errs.confirmPassword} />
          </div>
          {/* Business */}
          <div style={{ background: "#fafafa", borderRadius: 10, padding: "14px", border: "1.5px solid rgba(0,0,0,0.07)", marginBottom: 12 }}>
            <div style={{ fontSize: 10, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>🏢 Business Information</div>
            <FInput label="Business Name" value={f.businessName} onChange={v => set("businessName", v)} placeholder="The Hall CP" required error={errs.businessName} />
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Business Type <span style={{ color: C.red }}>*</span></label>
              <select value={f.businessType} onChange={e => set("businessType", e.target.value)} style={{ ...selStyle, color: f.businessType ? C.dark : C.gray, border: `2px solid ${errs.businessType ? C.red : "rgba(0,0,0,0.12)"}` }}>
                <option value="">Select your business type...</option>
                {bTypes.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              {errs.businessType && <p style={{ fontSize: 10, color: C.red, fontFamily: "'Courier New', monospace", margin: "4px 0 0" }}>⚠️ Required</p>}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 2 }}><FInput label="City" value={f.city} onChange={v => set("city", v)} placeholder="College Park" required error={errs.city} /></div>
              <div style={{ flex: 1 }}><FInput label="State" value={f.state} onChange={v => set("state", v)} placeholder="MD" /></div>
            </div>
            <FInput label="Website (optional)" value={f.website} onChange={v => set("website", v)} placeholder="https://yourbusiness.com" />
          </div>
          {/* Events */}
          <div style={{ background: "#fafafa", borderRadius: 10, padding: "14px", border: "1.5px solid rgba(0,0,0,0.07)", marginBottom: 12 }}>
            <div style={{ fontSize: 10, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>📅 About Your Events</div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Describe your events <span style={{ color: C.red }}>*</span></label>
              <textarea value={f.eventDescription} onChange={e => set("eventDescription", e.target.value)} rows={3} placeholder="We host monthly flea markets with 30-50 vendor spots..."
                style={{ width: "100%", padding: "10px 13px", borderRadius: 9, fontSize: 12, fontFamily: "'Courier New', monospace", outline: "none", background: "#fff", color: C.dark, boxSizing: "border-box", resize: "vertical", lineHeight: 1.6, border: `2px solid ${errs.eventDescription ? C.red : "rgba(0,0,0,0.12)"}` }} />
              {errs.eventDescription && <p style={{ fontSize: 10, color: C.red, fontFamily: "'Courier New', monospace", margin: "4px 0 0" }}>⚠️ Required</p>}
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>How did you hear about us?</label>
              <select value={f.howDidYouHear} onChange={e => set("howDidYouHear", e.target.value)} style={{ ...selStyle, color: f.howDidYouHear ? C.dark : C.gray }}>
                <option value="">Select one...</option>
                {[["social","📱 Social Media"],["friend","🤝 Friend or Colleague"],["google","🔍 Google Search"],["vendor","🛍️ I was a vendor first"],["other","📋 Other"]].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>
          {/* Terms */}
          <div onClick={() => { setAgreed(p => !p); setErrs(p => ({ ...p, agreed: null })); }} style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", marginBottom: 6 }}>
            <div style={{ width: 17, height: 17, borderRadius: 5, flexShrink: 0, marginTop: 1, background: agreed ? C.blue : "#fff", border: `2px solid ${errs.agreed ? C.red : agreed ? C.blue : "rgba(0,0,0,0.2)"}`, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}>
              {agreed && <span style={{ color: "#fff", fontSize: 10, fontWeight: 800 }}>✓</span>}
            </div>
            <span style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#555", lineHeight: 1.6 }}>
              I agree to Event Hopper's <span style={{ color: C.blue, textDecoration: "underline" }}>Terms</span> and <span style={{ color: C.blue, textDecoration: "underline" }}>Privacy Policy</span>. I understand my account requires approval before listing events.
            </span>
          </div>
          {errs.agreed && <p style={{ fontSize: 10, color: C.red, fontFamily: "'Courier New', monospace", margin: "0 0 10px" }}>⚠️ {errs.agreed}</p>}
          <Btn label={loading ? "Submitting..." : "Submit Application →"} onClick={submit} variant="primary" full size="lg" disabled={!strong || !agreed} loading={loading} />
          <div style={{ textAlign: "center", marginTop: 12 }}>
            <span onClick={onLogin} style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.blue, cursor: "pointer", textDecoration: "underline" }}>Already have an account? Sign In</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function OrgPending({ organizer, onApprove, onLogin }) {
  return (
    <div style={{ background: C.offWhite, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", backgroundImage: `radial-gradient(${C.yellow}44 1px, transparent 1px)`, backgroundSize: "28px 28px" }}>
      <div style={{ width: "100%", maxWidth: 460, background: "#fff", borderRadius: 20, border: `2.5px solid ${C.dark}`, boxShadow: `6px 6px 0 ${C.dark}`, padding: "40px 32px", textAlign: "center" }}>
        <div style={{ width: 68, height: 68, borderRadius: "50%", background: C.yellow, border: `3px solid ${C.dark}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 30 }}>⏳</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: C.dark, margin: "0 0 8px", fontFamily: "'Georgia', serif" }}>Application Submitted!</h2>
        <p style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 22px", lineHeight: 1.7 }}>
          Thanks <strong>{organizer?.firstName}</strong>! We're reviewing <strong>{organizer?.businessName}</strong>'s application. We'll get back to you at <strong style={{ color: C.darkBlue }}>{organizer?.email}</strong> within 24 hours.
        </p>
        <div style={{ background: C.offWhite, borderRadius: 12, padding: "16px", border: "1.5px solid rgba(0,0,0,0.08)", textAlign: "left", marginBottom: 20 }}>
          <div style={{ fontSize: 10, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>What happens next</div>
          {[["📧","Check your email","Confirmation sent to your inbox"],["🔍","We review your application","Usually within 24 hours"],["✅","You get approved","Activation link sent to your email"],["🚀","List your first event","Start taking bookings immediately"]].map(([icon,title,desc],i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: i < 3 ? 10 : 0 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#fff", border: `2px solid ${C.dark}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>{icon}</div>
              <div><div style={{ fontSize: 11, fontWeight: 800, color: C.dark, fontFamily: "'Courier New', monospace" }}>{title}</div><div style={{ fontSize: 10, color: C.gray, fontFamily: "'Courier New', monospace", marginTop: 1 }}>{desc}</div></div>
            </div>
          ))}
        </div>
        <div style={{ background: `${C.blue}10`, border: `1.5px dashed ${C.blue}`, borderRadius: 9, padding: "11px", marginBottom: 14 }}>
          <p style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.darkBlue, margin: "0 0 8px", fontWeight: 700 }}>🎮 DEMO MODE — Skip the wait</p>
          <Btn label="✓ Approve My Account & Continue" onClick={onApprove} variant="primary" size="sm" />
        </div>
        <span onClick={onLogin} style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, cursor: "pointer", textDecoration: "underline" }}>← Back to Sign In</span>
      </div>
    </div>
  );
}

function OrgForgot({ onLogin }) {
  const [email, setEmail] = useState(""); const [sent, setSent] = useState(false); const [loading, setLoading] = useState(false);
  const submit = async () => { if (!email) return; setLoading(true); await new Promise(r => setTimeout(r, 900)); setSent(true); setLoading(false); };
  return (
    <div style={{ background: C.offWhite, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", backgroundImage: `radial-gradient(${C.yellow}44 1px, transparent 1px)`, backgroundSize: "28px 28px" }}>
      <div style={{ width: "100%", maxWidth: 400, background: "#fff", borderRadius: 20, border: `2.5px solid ${C.dark}`, boxShadow: `6px 6px 0 ${C.dark}`, overflow: "hidden" }}>
        <div style={{ background: `linear-gradient(135deg, ${C.blue}, ${C.darkBlue})`, padding: "22px 28px" }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#fff", margin: "0 0 4px", fontFamily: "'Georgia', serif" }}>Reset your password</h2>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.75)", margin: 0, fontFamily: "'Courier New', monospace" }}>Enter your email for a reset link</p>
        </div>
        <div style={{ padding: "22px 26px 26px" }}>
          {sent ? (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 42, marginBottom: 12 }}>📬</div>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: C.dark, margin: "0 0 8px", fontFamily: "'Georgia', serif" }}>Check your inbox</h3>
              <p style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 20px", lineHeight: 1.7 }}>Reset link sent to <strong>{email}</strong></p>
              <Btn label="Back to Sign In" onClick={onLogin} variant="primary" />
            </div>
          ) : (
            <>
              <FInput label="Email Address" type="email" value={email} onChange={setEmail} placeholder="you@business.com" />
              <Btn label={loading ? "Sending..." : "Send Reset Link →"} onClick={submit} variant="primary" full size="lg" disabled={!email} loading={loading} />
              <div style={{ textAlign: "center", marginTop: 12 }}>
                <span onClick={onLogin} style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.blue, cursor: "pointer", textDecoration: "underline" }}>← Back to Sign In</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ORGANIZER DASHBOARD
// ─────────────────────────────────────────────
function OrgDashboard({ organizer, events, onCreateEvent, onManageEvent }) {
  const totalRevenue = events.reduce((s, e) => s + e.revenue, 0);
  const totalBookings = events.reduce((s, e) => s + e.bookings, 0);
  return (
    <div style={{ background: C.offWhite, minHeight: "100vh" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 20px 60px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>Organizer Dashboard</div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: C.dark, margin: "0 0 3px", fontFamily: "'Georgia', serif" }}>Welcome back, {organizer.firstName}! 👋</h1>
            <p style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0 }}>{organizer.businessName}</p>
          </div>
          <Btn label="+ Create New Event" onClick={onCreateEvent} variant="primary" size="lg" icon="📅" />
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          {[{ icon: "💰", label: "Total Revenue", value: `$${totalRevenue.toLocaleString()}`, color: C.green }, { icon: "🎟️", label: "Total Bookings", value: totalBookings, color: C.blue }, { icon: "📅", label: "Active Events", value: events.filter(e => e.status === "live").length, color: C.pink }, { icon: "🏪", label: "Booth Spots", value: events.reduce((s,e) => s+e.totalSpots, 0), color: "#f97316" }].map(({ icon, label, value, color }) => (
            <Card key={label} style={{ flex: "1 1 150px", textAlign: "center" }}>
              <div style={{ fontSize: 24, marginBottom: 7 }}>{icon}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color, fontFamily: "'Courier New', monospace" }}>{value}</div>
              <div style={{ fontSize: 9, color: C.gray, fontFamily: "'Courier New', monospace", textTransform: "uppercase", letterSpacing: 0.8, marginTop: 2 }}>{label}</div>
            </Card>
          ))}
        </div>

        {/* Events list */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: C.dark, margin: 0, fontFamily: "'Georgia', serif" }}>Your Events</h2>
            <Btn label="+ New Event" onClick={onCreateEvent} variant="yellow" size="sm" />
          </div>
          {events.length === 0 ? (
            <Card style={{ textAlign: "center", padding: "44px 24px" }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>📅</div>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: C.dark, margin: "0 0 7px", fontFamily: "'Georgia', serif" }}>No events yet</h3>
              <p style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Create your first event and start taking vendor bookings</p>
              <Btn label="Create Your First Event →" onClick={onCreateEvent} variant="primary" />
            </Card>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {events.map(event => {
                const pct = Math.round(event.bookings / event.totalSpots * 100);
                return (
                  <Card key={event.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div style={{ flex: "1 1 280px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                        <h3 style={{ fontSize: 15, fontWeight: 800, color: C.dark, margin: 0, fontFamily: "'Georgia', serif" }}>{event.name}</h3>
                        <span style={{ fontSize: 9, background: event.status === "live" ? `${C.green}20` : `${C.yellow}80`, color: event.status === "live" ? C.green : "#7a5a00", padding: "2px 9px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 800, border: `1px solid ${event.status === "live" ? C.green : "#c8a030"}` }}>
                          {event.status === "live" ? "● LIVE" : "UPCOMING"}
                        </span>
                      </div>
                      <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 8 }}>📅 {event.date} · 📍 {event.location}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ flex: 1, height: 5, background: "rgba(0,0,0,0.07)", borderRadius: 10, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${pct}%`, background: pct > 80 ? C.red : C.blue, borderRadius: 10 }} />
                        </div>
                        <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray, whiteSpace: "nowrap" }}>{event.bookings}/{event.totalSpots}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: C.green, fontFamily: "'Courier New', monospace" }}>${event.revenue.toLocaleString()}</div>
                        <div style={{ fontSize: 9, color: C.gray, fontFamily: "'Courier New', monospace", textTransform: "uppercase" }}>Revenue</div>
                      </div>
                      <Btn label="Manage →" onClick={() => onManageEvent(event)} variant="primary" size="sm" />
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <Card>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 9, display: "inline-block" }}>⚡ Quick Actions</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {[{ icon: "📤", label: "Submit Venue Map", desc: "Send us your layout" }, { icon: "📊", label: "Export Vendor List", desc: "Download CSV" }, { icon: "💳", label: "Connect Stripe", desc: "Set up payouts" }, { icon: "⚙️", label: "Account Settings", desc: "Update profile" }].map(({ icon, label, desc }) => (
              <div key={label} style={{ flex: "1 1 150px", background: C.offWhite, borderRadius: 9, padding: "12px", border: "1.5px solid rgba(0,0,0,0.07)", cursor: "pointer" }}>
                <div style={{ fontSize: 18, marginBottom: 5 }}>{icon}</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 10, color: C.gray, fontFamily: "'Courier New', monospace" }}>{desc}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ORGANIZER EVENT MANAGEMENT
// ─────────────────────────────────────────────
function OrgManage({ event, onBack }) {
  const [tab, setTab] = useState("bookings");
  const revenue = MOCK_BOOKINGS.reduce((s, b) => s + b.amount, 0);
  return (
    <div style={{ background: C.offWhite, minHeight: "100vh" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 20px 60px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <Btn label="← Dashboard" onClick={onBack} variant="ghost" size="sm" />
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: C.dark, margin: "0 0 2px", fontFamily: "'Georgia', serif" }}>{event.name}</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0 }}>📅 {event.date} · 📍 {event.location}</p>
          </div>
          <span style={{ fontSize: 9, background: `${C.green}20`, color: C.green, padding: "3px 11px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 800, border: `1px solid ${C.green}` }}>● LIVE</span>
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
          {[["💰","Revenue",`$${revenue}`],["🎟️","Bookings",MOCK_BOOKINGS.length],["🏪","Spots Left",event.totalSpots-MOCK_BOOKINGS.length],["📊","Fill Rate",`${Math.round(MOCK_BOOKINGS.length/event.totalSpots*100)}%`]].map(([icon,label,val]) => (
            <Card key={label} style={{ flex: "1 1 120px", textAlign: "center", padding: "12px" }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{icon}</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: C.dark, fontFamily: "'Courier New', monospace" }}>{val}</div>
              <div style={{ fontSize: 9, color: C.gray, fontFamily: "'Courier New', monospace", textTransform: "uppercase" }}>{label}</div>
            </Card>
          ))}
        </div>
        <div style={{ display: "flex", gap: 0, borderBottom: "2px solid rgba(0,0,0,0.08)", marginBottom: 16 }}>
          {[["bookings","🎟️ Bookings"],["vendors","👥 Vendors"],["settings","⚙️ Settings"]].map(([key,label]) => (
            <button key={key} onClick={() => setTab(key)} style={{ padding: "9px 16px", background: "transparent", border: "none", borderBottom: `3px solid ${tab === key ? C.blue : "transparent"}`, color: tab === key ? C.blue : C.gray, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace" }}>{label}</button>
          ))}
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, paddingBottom: 3 }}>
            <Btn label="📥 Export CSV" onClick={() => {}} variant="ghost" size="sm" />
            <Btn label="📤 Share" onClick={() => {}} variant="yellow" size="sm" />
          </div>
        </div>
        {tab === "bookings" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {MOCK_BOOKINGS.map(b => (
              <Card key={b.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 8, background: b.tier === "premium" ? `${C.blue}20` : `${C.green}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, border: `1.5px solid ${b.tier === "premium" ? C.blue : C.green}44` }}>{b.tier === "premium" ? "⭐" : "🏪"}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif" }}>{b.vendor}</div>
                    <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>Booth #{b.booth} · {b.tier} · {b.selling}</div>
                    <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray }}>Booked {b.date} · {b.email}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: C.green, fontFamily: "'Courier New', monospace" }}>${b.amount}</div>
                    <div style={{ fontSize: 8, color: C.gray, fontFamily: "'Courier New', monospace" }}>PAID</div>
                  </div>
                  <span style={{ fontSize: 9, background: `${C.green}15`, color: C.green, padding: "2px 9px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 800, border: `1px solid ${C.green}44` }}>✓ Confirmed</span>
                </div>
              </Card>
            ))}
          </div>
        )}
        {tab === "vendors" && (
          <Card>
            <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 12, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>👥 Vendor Contact List</div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: "'Courier New', monospace" }}>
              <thead><tr style={{ borderBottom: "2px solid rgba(0,0,0,0.08)" }}>{["Vendor","Booth","Email","Selling","Paid"].map(h => <th key={h} style={{ textAlign: "left", padding: "7px 10px", fontSize: 9, color: C.gray, textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>)}</tr></thead>
              <tbody>
                {MOCK_BOOKINGS.map((b, i) => (
                  <tr key={b.id} style={{ borderBottom: "1px solid rgba(0,0,0,0.05)", background: i % 2 === 0 ? "transparent" : "#fafafa" }}>
                    <td style={{ padding: "9px 10px", fontWeight: 700, color: C.dark }}>{b.vendor}</td>
                    <td style={{ padding: "9px 10px", color: C.darkBlue }}>#{b.booth}</td>
                    <td style={{ padding: "9px 10px", color: C.blue }}>{b.email}</td>
                    <td style={{ padding: "9px 10px", color: C.gray }}>{b.selling}</td>
                    <td style={{ padding: "9px 10px", color: C.green, fontWeight: 800 }}>${b.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
        {tab === "settings" && (
          <Card>
            <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>⚙️ Event Settings</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[["📅","Change Date / Time","Reschedule your event"],["💰","Update Pricing","Adjust booth prices"],["🗺️","Request Map Update","Ask our team to modify your map"],["🚫","Close Registration","Stop accepting new bookings"],["❌","Cancel Event","Cancel and refund all vendors"]].map(([icon,title,desc]) => (
                <div key={title} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 13px", background: C.offWhite, borderRadius: 9, border: "1.5px solid rgba(0,0,0,0.07)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 18 }}>{icon}</span>
                    <div><div style={{ fontSize: 12, fontWeight: 700, color: C.dark, fontFamily: "'Georgia', serif" }}>{title}</div><div style={{ fontSize: 10, color: C.gray, fontFamily: "'Courier New', monospace" }}>{desc}</div></div>
                  </div>
                  <Btn label="Edit" onClick={() => {}} variant={title.includes("Cancel") ? "danger" : "ghost"} size="sm" />
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ORGANIZER CREATE EVENT (simplified 3-step)
// ─────────────────────────────────────────────
function OrgCreateEvent({ onPublish, onCancel }) {
  const [step, setStep] = useState(1);
  const [published, setPublished] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [form, setForm] = useState({ name: "", category: "", date: "", startTime: "", endTime: "", address: "", city: "", state: "", description: "", vendorCount: "", boothSize: "10x10", rules: "" });
  const [mapForm, setMapForm] = useState({ uploadedImage: null, boothCount: "", standardPrice: "45", premiumPrice: "75", notes: "" });
  const [errs, setErrs] = useState({});
  const fileRef = useRef(null);
  const setF = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrs(p => ({ ...p, [k]: null })); };
  const setM = (k, v) => setMapForm(p => ({ ...p, [k]: v }));

  const validate1 = () => {
    const e = {};
    if (!form.name) e.name = "Required"; if (!form.category) e.category = "Required";
    if (!form.date) e.date = "Required"; if (!form.startTime) e.startTime = "Required";
    if (!form.endTime) e.endTime = "Required"; if (!form.address) e.address = "Required";
    if (!form.city) e.city = "Required"; if (!form.description) e.description = "Required";
    if (!form.vendorCount) e.vendorCount = "Required";
    setErrs(e); return Object.keys(e).length === 0;
  };

  const handlePublish = async () => {
    setPublishing(true); await new Promise(r => setTimeout(r, 1500));
    setPublishing(false); setPublished(true);
  };

  const cats = [["flea_market","🛍️ Flea Market"],["farmers_market","🌽 Farmers Market"],["trade_show","🏢 Trade Show"],["festival","🎪 Festival"]];
  const selStyle = { width: "100%", padding: "11px 14px", borderRadius: 9, fontSize: 13, fontFamily: "'Courier New', monospace", outline: "none", background: "#fff", border: "2px solid rgba(0,0,0,0.12)", cursor: "pointer", color: C.dark, boxSizing: "border-box" };

  if (published) {
    return (
      <div style={{ background: C.offWhite, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
        <div style={{ background: "#fff", borderRadius: 20, padding: "44px 40px", textAlign: "center", maxWidth: 460, border: `2.5px solid ${C.dark}`, boxShadow: `6px 6px 0 ${C.dark}` }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.green, color: "#fff", fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: `0 4px 18px ${C.green}44` }}>✓</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: C.dark, margin: "0 0 8px", fontFamily: "'Georgia', serif" }}>Event Submitted! 🎉</h2>
          <p style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 10px", lineHeight: 1.7 }}>
            <strong style={{ color: C.dark }}>{form.name}</strong> has been submitted. Our team will build your booth map and publish within 24–48 hours.
          </p>
          <div style={{ background: `${C.blue}10`, border: `1.5px solid ${C.blue}33`, borderRadius: 10, padding: "12px 14px", marginBottom: 22, textAlign: "left" }}>
            {[["📅","Date",form.date],["🕙","Time",`${form.startTime} – ${form.endTime}`],["📍","Location",`${form.city}, ${form.state}`],["🏪","Booths",`${form.vendorCount} spots`]].map(([icon,label,val]) => (
              <div key={label} style={{ display: "flex", gap: 8, marginBottom: 5, fontSize: 11, fontFamily: "'Courier New', monospace" }}>
                <span>{icon}</span><span style={{ color: C.gray }}>{label}:</span><span style={{ color: C.dark, fontWeight: 700 }}>{val}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <Btn label="Go to Dashboard" onClick={() => onPublish({ ...form, ...mapForm })} variant="primary" />
            <Btn label="Create Another" onClick={() => { setPublished(false); setStep(1); }} variant="ghost" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: C.offWhite, minHeight: "100vh" }}>
      {/* Step bar */}
      <div style={{ background: "#fff", borderBottom: "2px solid rgba(0,0,0,0.07)", padding: "12px 22px" }}>
        <div style={{ maxWidth: 660, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", gap: 0 }}>
          {[{n:1,label:"Event Info",icon:"📋"},{n:2,label:"Map & Pricing",icon:"🗺️"},{n:3,label:"Review",icon:"🚀"}].map((s,i) => (
            <div key={s.n} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ width: 34, height: 34, borderRadius: "50%", background: step > s.n ? C.green : step === s.n ? C.blue : "rgba(0,0,0,0.06)", border: `2.5px solid ${step > s.n ? C.darkGreen : step === s.n ? C.darkBlue : "rgba(0,0,0,0.12)"}`, color: step >= s.n ? "#fff" : C.gray, display: "flex", alignItems: "center", justifyContent: "center", fontSize: step > s.n ? 13 : 15, transition: "all 0.3s" }}>
                  {step > s.n ? "✓" : s.icon}
                </div>
                <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: step === s.n ? C.blue : step > s.n ? C.green : C.gray, fontWeight: step === s.n ? 800 : 400 }}>{s.label}</span>
              </div>
              {i < 2 && <div style={{ width: 66, height: 2, margin: "0 6px 16px", background: step > s.n ? C.green : "rgba(0,0,0,0.08)", transition: "background 0.3s" }} />}
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 660, margin: "0 auto", padding: "24px 20px 60px" }}>
        {step === 1 && (
          <>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: C.dark, margin: "0 0 18px", fontFamily: "'Georgia', serif" }}>Event Information</h2>
            <Card style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>📝 Basic Details</div>
              <FInput label="Event Name" value={form.name} onChange={v => setF("name", v)} placeholder="e.g. Rosebud Market" required error={errs.name} />
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Category <span style={{ color: C.red }}>*</span></label>
                <select value={form.category} onChange={e => setF("category", e.target.value)} style={{ ...selStyle, color: form.category ? C.dark : C.gray, border: `2px solid ${errs.category ? C.red : "rgba(0,0,0,0.12)"}` }}>
                  <option value="">Select category...</option>
                  {cats.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                {errs.category && <p style={{ fontSize: 10, color: C.red, fontFamily: "'Courier New', monospace", margin: "4px 0 0" }}>⚠️ Required</p>}
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Description <span style={{ color: C.red }}>*</span></label>
                <textarea value={form.description} onChange={e => setF("description", e.target.value)} rows={3} placeholder="Tell vendors what makes your event special..."
                  style={{ ...selStyle, resize: "vertical", lineHeight: 1.6, border: `2px solid ${errs.description ? C.red : "rgba(0,0,0,0.12)"}` }} />
                {errs.description && <p style={{ fontSize: 10, color: C.red, fontFamily: "'Courier New', monospace", margin: "4px 0 0" }}>⚠️ Required</p>}
              </div>
            </Card>
            <Card style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>📅 Date & Time</div>
              <FInput label="Event Date" type="date" value={form.date} onChange={v => setF("date", v)} required error={errs.date} />
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 1 }}><FInput label="Start Time" type="time" value={form.startTime} onChange={v => setF("startTime", v)} required error={errs.startTime} /></div>
                <div style={{ flex: 1 }}><FInput label="End Time" type="time" value={form.endTime} onChange={v => setF("endTime", v)} required error={errs.endTime} /></div>
              </div>
            </Card>
            <Card style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>📍 Location</div>
              <FInput label="Street Address" value={form.address} onChange={v => setF("address", v)} placeholder="4656 Hotel Dr" required error={errs.address} />
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 2 }}><FInput label="City" value={form.city} onChange={v => setF("city", v)} placeholder="College Park" required error={errs.city} /></div>
                <div style={{ flex: 1 }}><FInput label="State" value={form.state} onChange={v => setF("state", v)} placeholder="MD" /></div>
              </div>
            </Card>
            <Card style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>🏪 Vendor Details</div>
              <FInput label="Total Booth Spots" type="number" value={form.vendorCount} onChange={v => setF("vendorCount", v)} placeholder="e.g. 41" required error={errs.vendorCount} />
              <div>
                <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Booth Size</label>
                <select value={form.boothSize} onChange={e => setF("boothSize", e.target.value)} style={selStyle}>
                  <option value="10x10">10×10 ft (Standard)</option>
                  <option value="10x20">10×20 ft (Large)</option>
                  <option value="mixed">Mixed Sizes</option>
                </select>
              </div>
            </Card>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Btn label="← Cancel" onClick={onCancel} variant="ghost" />
              <Btn label="Continue to Map →" onClick={() => { if (validate1()) setStep(2); }} variant="primary" />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: C.dark, margin: "0 0 18px", fontFamily: "'Georgia', serif" }}>Map & Pricing</h2>
            <Card style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>🗺️ Upload Venue Map</div>
              <div style={{ background: `${C.blue}08`, border: `1.5px solid ${C.blue}33`, borderRadius: 9, padding: "11px 13px", marginBottom: 14 }}>
                <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.darkBlue, margin: 0, lineHeight: 1.6 }}>📐 Upload your floor plan and our team will build your interactive booth map within 24 hours.</p>
              </div>
              {!mapForm.uploadedImage ? (
                <div onClick={() => fileRef.current?.click()} style={{ border: `2.5px dashed ${C.blue}`, borderRadius: 11, padding: "36px 20px", textAlign: "center", cursor: "pointer", background: `${C.blue}06` }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🗺️</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: C.darkBlue, fontFamily: "'Georgia', serif", marginBottom: 4 }}>Drop your venue map here</div>
                  <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 12 }}>PNG, JPG, PDF · Max 10MB</div>
                  <Btn label="Browse Files" onClick={() => {}} variant="primary" size="sm" />
                  <input ref={fileRef} type="file" accept="image/*,.pdf" onChange={e => { const fl = e.target.files[0]; if (!fl) return; const r = new FileReader(); r.onload = ev => setM("uploadedImage", ev.target.result); r.readAsDataURL(fl); }} style={{ display: "none" }} />
                </div>
              ) : (
                <div>
                  <div style={{ position: "relative", borderRadius: 9, overflow: "hidden", border: "1.5px solid rgba(0,0,0,0.1)", marginBottom: 10 }}>
                    <img src={mapForm.uploadedImage} alt="Venue" style={{ width: "100%", height: "auto", display: "block" }} />
                    <button onClick={() => setM("uploadedImage", null)} style={{ position: "absolute", top: 8, right: 8, background: C.red, color: "#fff", border: "none", borderRadius: 7, padding: "4px 10px", fontSize: 10, cursor: "pointer", fontWeight: 700 }}>✕ Remove</button>
                  </div>
                  <div style={{ background: `${C.green}12`, border: `1.5px solid ${C.green}`, borderRadius: 8, padding: "9px 13px" }}>
                    <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.darkGreen, margin: 0 }}>✅ Map uploaded!</p>
                  </div>
                </div>
              )}
            </Card>
            <Card style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>📋 Notes for Our Team</div>
              <div style={{ marginBottom: 0 }}>
                <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Layout notes</label>
                <textarea value={mapForm.notes} onChange={e => setM("notes", e.target.value)} rows={3}
                  placeholder="e.g. Booths 1-10 along right wall, center has 10 spots, food vendors near entrance..."
                  style={{ ...selStyle, resize: "vertical", lineHeight: 1.6 }} />
              </div>
            </Card>
            <Card style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>💰 Booth Pricing</div>
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Standard Price</label>
                  <div style={{ position: "relative" }}>
                    <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: C.gray }}>$</span>
                    <input type="number" value={mapForm.standardPrice} onChange={e => setM("standardPrice", e.target.value)} style={{ ...selStyle, paddingLeft: 28 }} />
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "'Courier New', monospace", color: C.dark, display: "block", marginBottom: 4 }}>Premium Price</label>
                  <div style={{ position: "relative" }}>
                    <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: C.gray }}>$</span>
                    <input type="number" value={mapForm.premiumPrice} onChange={e => setM("premiumPrice", e.target.value)} style={{ ...selStyle, paddingLeft: 28 }} />
                  </div>
                </div>
              </div>
              {form.vendorCount && (
                <div style={{ marginTop: 12, padding: "10px 13px", background: `${C.green}10`, borderRadius: 8, border: `1px solid ${C.green}33` }}>
                  <span style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.darkGreen }}>
                    💰 Max revenue: <strong>${(parseInt(form.vendorCount||0) * parseFloat(mapForm.standardPrice||0)).toLocaleString()}</strong> (standard) → <strong>${(parseInt(form.vendorCount||0) * parseFloat(mapForm.premiumPrice||0)).toLocaleString()}</strong> (premium)
                  </span>
                </div>
              )}
            </Card>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Btn label="← Back" onClick={() => setStep(1)} variant="ghost" />
              <Btn label="Continue to Review →" onClick={() => setStep(3)} variant="primary" />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: C.dark, margin: "0 0 18px", fontFamily: "'Georgia', serif" }}>Review & Submit</h2>
            <Card style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 14, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>📋 Event Summary</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[["Event Name",form.name||"—"],["Category",form.category.replace(/_/g," ")||"—"],["Date",form.date||"—"],["Time",form.startTime&&form.endTime?`${form.startTime}–${form.endTime}`:"—"],["Location",form.city?`${form.city}, ${form.state}`:"—"],["Booth Spots",form.vendorCount||"—"],["Standard Price",`$${mapForm.standardPrice}`],["Premium Price",`$${mapForm.premiumPrice}`]].map(([l,v]) => (
                  <div key={l} style={{ padding: "7px 0", borderBottom: "1px solid rgba(0,0,0,0.05)" }}>
                    <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 1 }}>{l}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: C.dark, fontFamily: "'Georgia', serif" }}>{v}</div>
                  </div>
                ))}
              </div>
            </Card>
            <Card style={{ marginBottom: 20, border: `2.5px solid ${C.dark}`, boxShadow: `4px 4px 0 ${C.dark}` }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, fontFamily: "'Georgia', serif", marginBottom: 12, borderBottom: `2px solid ${C.yellow}`, paddingBottom: 8, display: "inline-block" }}>✅ Pre-Submit Checklist</div>
              {[[!!form.name,"Event name set"],[!!form.date,"Date confirmed"],[!!form.address&&!!form.city,"Venue address added"],[!!form.vendorCount,"Booth count set"],[!!mapForm.standardPrice,"Pricing set"],[!!form.description,"Description written"],[!!mapForm.uploadedImage,"Venue map uploaded"]].map(([check,label]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", fontSize: 12, fontFamily: "'Courier New', monospace", color: check ? C.darkGreen : C.gray }}>
                  <span style={{ fontSize: 13 }}>{check ? "✅" : "⬜"}</span>{label}
                </div>
              ))}
            </Card>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Btn label="← Back" onClick={() => setStep(2)} variant="ghost" />
              <Btn label={publishing ? "Submitting..." : "🚀 Submit Event"} onClick={handlePublish} variant="green" loading={publishing} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ROOT APP — STATE MACHINE
// ─────────────────────────────────────────────
const INITIAL_STATE = {
  screen: "landing",        // current screen
  organizer: null,          // logged-in organizer data
  signupData: null,         // temp data during signup
  currentEvent: null,       // event being browsed/booked
  currentBooths: [],        // booths for current event
  selectedBooth: null,      // vendor's chosen booth
  vendorStep: 1,            // 1=detail 2=map 3=checkout 4=confirm
  orgEvents: [
    { id: 1, name: "Rosebud Market", date: "Apr 19, 2025", location: "College Park, MD", status: "live", bookings: 5, totalSpots: 36, revenue: 315 },
  ],
  activeOrgEvent: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "GO_HOME":
      return { ...state, screen: "landing", currentEvent: null, selectedBooth: null, vendorStep: 1 };
    case "SELECT_EVENT":
      return { ...state, screen: "event-detail", currentEvent: action.event, currentBooths: action.event.id === 1 ? makeBooths() : makeGenericBooths(action.event), selectedBooth: null, vendorStep: 1 };
    case "VENDOR_NEXT":
      return { ...state, screen: ["","event-detail","map","checkout","confirm"][state.vendorStep + 1] || "confirm", vendorStep: Math.min(state.vendorStep + 1, 4) };
    case "VENDOR_BACK":
      return { ...state, screen: ["","landing","event-detail","map","checkout"][state.vendorStep] || "landing", vendorStep: Math.max(state.vendorStep - 1, 1) };
    case "SELECT_BOOTH":
      return { ...state, selectedBooth: action.booth };
    case "GO_ORG_LOGIN":
      return { ...state, screen: "org-login" };
    case "GO_ORG_SIGNUP":
      return { ...state, screen: "org-signup" };
    case "GO_ORG_FORGOT":
      return { ...state, screen: "org-forgot" };
    case "ORG_SIGNUP_SUCCESS":
      return { ...state, screen: "org-pending", signupData: action.data };
    case "ORG_LOGIN_SUCCESS":
      return { ...state, screen: "org-dashboard", organizer: action.organizer };
    case "ORG_APPROVED":
      return { ...state, screen: "org-dashboard", organizer: state.signupData };
    case "ORG_LOGOUT":
      return { ...state, screen: "landing", organizer: null };
    case "ORG_CREATE_EVENT":
      return { ...state, screen: "org-create" };
    case "ORG_EVENT_PUBLISHED":
      const newEv = { id: state.orgEvents.length + 1, name: action.data.name || "New Event", date: action.data.date || "TBD", location: action.data.city ? `${action.data.city}, ${action.data.state}` : "TBD", status: "upcoming", bookings: 0, totalSpots: parseInt(action.data.vendorCount) || 0, revenue: 0 };
      return { ...state, screen: "org-dashboard", orgEvents: [...state.orgEvents, newEv] };
    case "ORG_MANAGE_EVENT":
      return { ...state, screen: "org-manage", activeOrgEvent: action.event };
    case "ORG_BACK_DASHBOARD":
      return { ...state, screen: "org-dashboard", activeOrgEvent: null };
    default:
      return state;
  }
}

export default function EventHopperPlatform() {
  const [state, dispatch] = [INITIAL_STATE, (action) => {}];
  const [appState, setAppState] = useState(INITIAL_STATE);

  const dispatch2 = (action) => setAppState(prev => reducer(prev, action));
  const { screen, organizer, signupData, currentEvent, currentBooths, selectedBooth, vendorStep, orgEvents, activeOrgEvent } = appState;

  const isVendorFlow = ["event-detail","map","checkout","confirm"].includes(screen);

  return (
    <>
      <style>{`* { box-sizing: border-box; margin: 0; padding: 0; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>

      <GlobalNav appState={appState} dispatch={dispatch2} />
      {isVendorFlow && <StepBar step={vendorStep} />}

      {screen === "landing" && <Landing onSelectEvent={ev => dispatch2({ type: "SELECT_EVENT", event: ev })} onOrgLogin={() => dispatch2({ type: "GO_ORG_LOGIN" })} />}

      {screen === "event-detail" && currentEvent && (
        <EventDetail event={currentEvent} onNext={() => dispatch2({ type: "VENDOR_NEXT" })} onBack={() => dispatch2({ type: "GO_HOME" })} />
      )}

      {screen === "map" && currentEvent && (
        <BoothMap event={currentEvent} booths={currentBooths} selected={selectedBooth}
          setSelected={booth => dispatch2({ type: "SELECT_BOOTH", booth })}
          onNext={() => dispatch2({ type: "VENDOR_NEXT" })}
          onBack={() => dispatch2({ type: "VENDOR_BACK" })} />
      )}

      {screen === "checkout" && currentEvent && selectedBooth && (
        <Checkout event={currentEvent} selected={selectedBooth}
          onBack={() => dispatch2({ type: "VENDOR_BACK" })}
          onConfirm={() => dispatch2({ type: "VENDOR_NEXT" })} />
      )}

      {screen === "confirm" && currentEvent && selectedBooth && (
        <Confirmation event={currentEvent} selected={selectedBooth}
          onReset={() => dispatch2({ type: "GO_HOME" })} />
      )}

      {screen === "org-login" && (
        <OrgLogin onSignUp={() => dispatch2({ type: "GO_ORG_SIGNUP" })} onForgot={() => dispatch2({ type: "GO_ORG_FORGOT" })}
          onSuccess={org => dispatch2({ type: "ORG_LOGIN_SUCCESS", organizer: org })} />
      )}
      {screen === "org-signup" && (
        <OrgSignUp onLogin={() => dispatch2({ type: "GO_ORG_LOGIN" })}
          onSuccess={data => dispatch2({ type: "ORG_SIGNUP_SUCCESS", data })} />
      )}
      {screen === "org-pending" && (
        <OrgPending organizer={signupData} onApprove={() => dispatch2({ type: "ORG_APPROVED" })}
          onLogin={() => dispatch2({ type: "GO_ORG_LOGIN" })} />
      )}
      {screen === "org-forgot" && <OrgForgot onLogin={() => dispatch2({ type: "GO_ORG_LOGIN" })} />}

      {screen === "org-dashboard" && organizer && (
        <OrgDashboard organizer={organizer} events={orgEvents}
          onCreateEvent={() => dispatch2({ type: "ORG_CREATE_EVENT" })}
          onManageEvent={ev => dispatch2({ type: "ORG_MANAGE_EVENT", event: ev })} />
      )}
      {screen === "org-create" && (
        <OrgCreateEvent onPublish={data => dispatch2({ type: "ORG_EVENT_PUBLISHED", data })}
          onCancel={() => dispatch2({ type: "ORG_BACK_DASHBOARD" })} />
      )}
      {screen === "org-manage" && activeOrgEvent && (
        <OrgManage event={activeOrgEvent} onBack={() => dispatch2({ type: "ORG_BACK_DASHBOARD" })} />
      )}
    </>
  );
}
