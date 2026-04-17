import { useState, useRef } from "react";

// ─────────────────────────────────────────────
// BRAND
// ─────────────────────────────────────────────
const C = {
  yellow: "#F9D923", blue: "#2E8BC0", pink: "#F4A7B9",
  darkBlue: "#1a5f8a", offWhite: "#FFF8E7", dark: "#1a1a2e",
  gray: "#6b7280", green: "#27ae60", darkGreen: "#1e8449", red: "#e55555",
};

// ─────────────────────────────────────────────
// MOCK PENDING EVENTS
// ─────────────────────────────────────────────
const PENDING_EVENTS = [
  { id: 1, name: "Rosebud Market", organizer: "The Hall CP", date: "Apr 19, 2025", location: "College Park, MD", booths: 36, status: "map_pending", standardPrice: 45, premiumPrice: 75 },
  { id: 2, name: "Silver Spring Swap", organizer: "SS Events Co.", date: "Apr 26, 2025", location: "Silver Spring, MD", booths: 30, status: "map_pending", standardPrice: 50, premiumPrice: 50 },
  { id: 3, name: "Annapolis Harvest", organizer: "Bay Harvest Co.", date: "May 4, 2025", location: "Annapolis, MD", booths: 32, status: "map_ready", standardPrice: 38, premiumPrice: 38 },
];

// ─────────────────────────────────────────────
// ROSEBUD MAP SVG BACKGROUND
// ─────────────────────────────────────────────
function RosebudSVG() {
  return (
    <svg viewBox="0 0 900 900" style={{ width: "100%", height: "auto", display: "block" }} xmlns="http://www.w3.org/2000/svg">
      <rect width="900" height="900" fill="#5a8a3a" />
      <rect x="240" y="150" width="640" height="730" rx="4" fill="#b8b0a0" />
      <rect x="0" y="100" width="230" height="800" fill="#4a4a4a" />
      <rect x="100" y="110" width="28" height="780" fill="#555" />
      {[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i => <rect key={i} x="112" y={120+i*58} width="4" height="30" fill="#f2c94c" opacity="0.7" />)}
      {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => <rect key={`l${i}`} x="8" y={112+i*65} width="90" height="60" rx="2" fill="#3a3a3a" stroke="white" strokeWidth="1.5" opacity="0.9" />)}
      {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => <rect key={`r${i}`} x="130" y={112+i*65} width="90" height="60" rx="2" fill="#3a3a3a" stroke="white" strokeWidth="1.5" opacity="0.9" />)}
      {[0,1,2,3,4,5,6,7,8,9].map(i => <g key={i}><rect x="14" y={118+i*65} width="78" height="46" rx="6" fill="#6a7a8a" opacity="0.85" /><circle cx="26" cy={158+i*65} r="6" fill="#222" /><circle cx="82" cy={158+i*65} r="6" fill="#222" /></g>)}
      {[1,2,4,5,7,8,10].map(i => <g key={i}><rect x="136" y={118+i*65} width="78" height="46" rx="6" fill="#7a6a5a" opacity="0.85" /><circle cx="148" cy={158+i*65} r="6" fill="#222" /><circle cx="204" cy={158+i*65} r="6" fill="#222" /></g>)}
      <circle cx="53" cy="142" r="10" fill="#4a90d9" opacity="0.9" />
      <text x="53" y="147" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">♿</text>
      <rect x="4" y="870" width="220" height="26" rx="4" fill="#f2c94c" opacity="0.9" />
      <text x="114" y="888" textAnchor="middle" fill="#1a0f00" fontSize="13" fontWeight="bold" fontFamily="Georgia, serif">PARKING</text>
      <rect x="240" y="150" width="340" height="390" rx="6" fill="#c87840" />
      <rect x="255" y="165" width="310" height="360" rx="4" fill="#b86830" />
      {[0,1,2,3,4,5,6,7,8,9].map(i => <line key={i} x1="255" y1={165+i*37} x2="565" y2={165+i*37} stroke="#a05820" strokeWidth="1" opacity="0.5" />)}
      <rect x="268" y="195" width="286" height="54" rx="8" fill="#2a1a08" opacity="0.72" />
      <text x="411" y="226" textAnchor="middle" fill="#f2c94c" fontSize="26" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="3">THE HALL CP</text>
      <rect x="370" y="490" width="80" height="50" fill="#a05820" />
      <rect x="580" y="150" width="160" height="160" rx="4" fill="#d4a870" opacity="0.7" />
      {[0,1,2,3,4,5,6].map(i => <rect key={i} x="582" y={152+i*22} width="156" height="3" fill="#b88040" opacity="0.5" />)}
      <circle cx="620" cy="190" r="18" fill="#ff6b6b" opacity="0.8" />
      <circle cx="660" cy="220" r="18" fill="#ff6b6b" opacity="0.8" />
      <pattern id="asp" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 L40 20 M20 0 L20 40" stroke="#a8a098" strokeWidth="0.5" opacity="0.3" /></pattern>
      <rect x="240" y="540" width="640" height="340" fill="url(#asp)" />
      <rect x="234" y="638" width="80" height="56" fill="#f2c94c" opacity="0.18" />
      <rect x="300" y="644" width="18" height="32" rx="2" fill="#f2c94c" opacity="0.95" />
      <polygon points="322,662 344,666 322,670" fill="#f2c94c" />
      <rect x="262" y="612" width="122" height="26" rx="6" fill="#1a0f00" opacity="0.92" />
      <rect x="264" y="614" width="118" height="22" rx="5" fill="none" stroke="#f2c94c" strokeWidth="1.5" />
      <text x="323" y="629" textAnchor="middle" fill="#f2c94c" fontSize="11" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="1.8">MAIN ENTRANCE</text>
      <circle cx="309" cy="660" r="24" fill="none" stroke="#f2c94c" strokeWidth="2" opacity="0.45" />
      <polygon points="550,870 570,850 590,870" fill="#e8a020" opacity="0.9" />
      <polygon points="600,875 620,855 640,875" fill="#e8a020" opacity="0.9" />
      <g transform="translate(820, 820)">
        <circle r="22" fill="#2a1a08" opacity="0.7" />
        <text y="-8" textAnchor="middle" fill="#f5e6c8" fontSize="10" fontFamily="serif">N</text>
        <text y="14" textAnchor="middle" fill="#f5e6c8" fontSize="8" fontFamily="serif">S</text>
        <polygon points="0,-14 3,-4 -3,-4" fill="#f0c060" />
      </g>
    </svg>
  );
}

// ─────────────────────────────────────────────
// BLANK GRID SVG BACKGROUND
// ─────────────────────────────────────────────
function BlankGridSVG() {
  return (
    <svg viewBox="0 0 900 700" style={{ width: "100%", height: "auto", display: "block" }} xmlns="http://www.w3.org/2000/svg">
      <rect width="900" height="700" fill="#1a1a2e" />
      <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
        <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      </pattern>
      <rect width="900" height="700" fill="url(#grid)" />
      <text x="450" y="340" textAnchor="middle" fill="rgba(255,255,255,0.1)" fontSize="18" fontFamily="'Courier New', monospace">Click ✚ Add Booth then click to place booths</text>
    </svg>
  );
}

// ─────────────────────────────────────────────
// INITIAL BOOTH DATA — Rosebud Market
// ─────────────────────────────────────────────
const ROSEBUD_BOOTHS = [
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
].map(b => ({
  ...b,
  tier: [1,2,3,4,14,15,16,32,33,34,35,36,37,38,39,40,41].includes(b.id) ? "premium" : "standard",
  price: [1,2,3,4,14,15,16,32,33,34,35,36,37,38,39,40,41].includes(b.id) ? 75 : 45,
  status: "available",
}));

// ─────────────────────────────────────────────
// MAIN — ADMIN MAP STUDIO
// ─────────────────────────────────────────────
export default function AdminMapStudio() {
  const [view, setView] = useState("studio"); // "studio" | "upload"

  // Studio state
  const [booths, setBooths] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bgMode, setBgMode] = useState("blank"); // "blank" | "rosebud" | "custom"
  const [customBg, setCustomBg] = useState(null);
  const [addMode, setAddMode] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [editingBooth, setEditingBooth] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const [nextId, setNextId] = useState(1);
  const [exportedJSON, setExportedJSON] = useState(null);
  const [copied, setCopied] = useState(false);
  const [standardPrice, setStandardPrice] = useState(45);
  const [premiumPrice, setPremiumPrice] = useState(75);

  // Upload portal state
  const [uploadEvent, setUploadEvent] = useState(null);
  const [pastedJSON, setPastedJSON] = useState("");
  const [uploadValidation, setUploadValidation] = useState(null);
  const [uploadBooths, setUploadBooths] = useState(null);
  const [uploadVenue, setUploadVenue] = useState(null);
  const [published, setPublished] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [events, setEvents] = useState(PENDING_EVENTS);

  const bgFileRef = useRef(null);
  const uploadFileRef = useRef(null);

  // ── Studio handlers ──
  const loadRosebudTemplate = () => {
    setBooths(ROSEBUD_BOOTHS);
    setBgMode("rosebud");
    setNextId(42);
    setStandardPrice(45);
    setPremiumPrice(75);
  };

  const clearAll = () => {
    setBooths([]);
    setNextId(1);
    setExportedJSON(null);
    setEditingBooth(null);
  };

  const handleMapClick = (e) => {
    if (!addMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
    setBooths(prev => [...prev, { id: nextId, x, y, tier: "standard", price: standardPrice, status: "available" }]);
    setNextId(n => n + 1);
  };

  const handleBoothClick = (booth, e) => {
    e.stopPropagation();
    if (deleteMode) { setBooths(prev => prev.filter(b => b.id !== booth.id)); return; }
    setEditingBooth(prev => prev === booth.id ? null : booth.id);
    setAddMode(false);
  };

  const updateBoothTier = (boothId, tier) => {
    const price = tier === "premium" ? premiumPrice : standardPrice;
    setBooths(prev => prev.map(b => b.id === boothId ? { ...b, tier, price } : b));
    setEditingBooth(null);
  };

  const setCustomPrice = (boothId, val) => {
    const n = parseInt(val);
    if (!isNaN(n) && n > 0) {
      setBooths(prev => prev.map(b => b.id === boothId ? { ...b, price: n, tier: n > standardPrice ? "premium" : "standard" } : b));
    }
  };

  const bulkSetTier = (tier) => {
    const price = tier === "premium" ? premiumPrice : standardPrice;
    setBooths(prev => prev.map(b => ({ ...b, tier, price })));
  };

  const handleExport = () => {
    const clean = booths.map(b => ({
      id: b.id, x: b.x, y: b.y,
      tier: b.tier, price: b.price, status: "available",
    }));
    const json = JSON.stringify(clean, null, 2);
    setExportedJSON(json);
    setPastedJSON(json); // auto-fill in upload portal
    setView("upload");
  };

  const handleCopy = () => {
    if (!exportedJSON) return;
    navigator.clipboard.writeText(exportedJSON);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Upload portal handlers ──
  const validateJSON = (val) => {
    try {
      const parsed = JSON.parse(val);
      if (!Array.isArray(parsed) || parsed.length === 0) return { valid: false, error: "Must be a non-empty JSON array", booths: null };
      const validated = parsed.map(b => ({ ...b, tier: b.tier || "standard", price: b.price || 45, status: "available" }));
      return { valid: true, error: null, booths: validated };
    } catch (e) {
      return { valid: false, error: `JSON syntax error: ${e.message}`, booths: null };
    }
  };

  const handleJSONChange = (val) => {
    setPastedJSON(val);
    setPublished(false);
    if (!val.trim()) { setUploadValidation(null); setUploadBooths(null); return; }
    const result = validateJSON(val);
    setUploadValidation(result);
    setUploadBooths(result.valid ? result.booths : null);
  };

  const handlePublish = async () => {
    if (!uploadEvent || !uploadBooths) return;
    setPublishing(true);
    await new Promise(r => setTimeout(r, 1400));
    setEvents(prev => prev.map(e => e.id === uploadEvent.id ? { ...e, status: "map_ready" } : e));
    setPublished(true);
    setPublishing(false);
  };

  const standardCount = booths.filter(b => b.tier === "standard").length;
  const premiumCount = booths.filter(b => b.tier === "premium").length;
  const maxRevenue = booths.reduce((s, b) => s + b.price, 0);

  return (
    <div style={{ background: "#0f1117", minHeight: "100vh", fontFamily: "'Georgia', serif" }}>

      {/* ── HEADER ── */}
      <div style={{ background: `linear-gradient(135deg, ${C.dark}, #0a0d18)`, borderBottom: `3px solid ${C.yellow}`, padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: C.yellow, border: `2.5px solid ${C.dark}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🦗</div>
          <div>
            <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.yellow, letterSpacing: 2, textTransform: "uppercase" }}>Event Hopper · Admin</div>
            <h1 style={{ fontSize: 18, fontWeight: 800, color: "#fff", margin: 0 }}>Map Studio</h1>
          </div>
          <span style={{ fontSize: 9, background: "rgba(249,217,35,0.12)", color: C.yellow, padding: "3px 10px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, border: `1px solid ${C.yellow}33` }}>🔒 Admin Only</span>
        </div>

        {/* Tab switcher */}
        <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: 10, padding: 4, gap: 4 }}>
          {[{ key: "studio", label: "🗺️ Map Builder", desc: "Build & edit" }, { key: "upload", label: "📤 Upload Portal", desc: "Publish to event" }].map(t => (
            <button key={t.key} onClick={() => setView(t.key)} style={{ padding: "8px 18px", borderRadius: 8, border: "none", background: view === t.key ? C.yellow : "transparent", color: view === t.key ? C.dark : "#6b7280", fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: "'Courier New', monospace", transition: "all 0.15s" }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Export button — always visible */}
        {view === "studio" && booths.length > 0 && (
          <button onClick={handleExport} style={{ background: C.green, color: "#fff", border: `2.5px solid ${C.darkGreen}`, borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "'Georgia', serif", boxShadow: `3px 3px 0 ${C.darkGreen}`, display: "flex", alignItems: "center", gap: 8 }}>
            <span>📤</span> Export & Upload →
          </button>
        )}
      </div>

      {/* ── MAP BUILDER ── */}
      {view === "studio" && (
        <div style={{ display: "flex", gap: 0, height: "calc(100vh - 75px)" }}>

          {/* Left sidebar */}
          <div style={{ width: 260, background: "#1a1d2e", borderRight: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", overflow: "hidden" }}>

            {/* Event selector */}
            <div style={{ padding: "16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.yellow, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>Working On</div>
              <select value={selectedEvent?.id || ""} onChange={e => {
                const ev = PENDING_EVENTS.find(p => p.id === parseInt(e.target.value));
                setSelectedEvent(ev || null);
              }} style={{ width: "100%", padding: "8px 10px", borderRadius: 8, fontSize: 12, fontFamily: "'Courier New', monospace", outline: "none", background: "#0f1117", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", cursor: "pointer" }}>
                <option value="">Select an event...</option>
                {PENDING_EVENTS.map(ev => (
                  <option key={ev.id} value={ev.id}>{ev.name} — {ev.organizer}</option>
                ))}
              </select>
              {selectedEvent && (
                <div style={{ marginTop: 8, padding: "8px 10px", background: "rgba(255,255,255,0.03)", borderRadius: 7, border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#6b7280" }}>📅 {selectedEvent.date}</div>
                  <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#6b7280" }}>📍 {selectedEvent.location}</div>
                  <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#6b7280" }}>🏪 {selectedEvent.booths} booths requested</div>
                </div>
              )}
            </div>

            {/* Background */}
            <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: "#6b7280", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>Background</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {[["blank","⬜ Blank Grid"],["rosebud","🏪 Rosebud CP Map"]].map(([key, label]) => (
                  <button key={key} onClick={() => { setBgMode(key); if (key === "rosebud") loadRosebudTemplate(); else { setBooths([]); setNextId(1); } }}
                    style={{ padding: "7px 10px", borderRadius: 7, border: `1.5px solid ${bgMode === key ? C.blue : "rgba(255,255,255,0.08)"}`, background: bgMode === key ? `${C.blue}20` : "transparent", color: bgMode === key ? C.blue : "#9ca3af", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace", textAlign: "left" }}>
                    {label}
                  </button>
                ))}
                <button onClick={() => bgFileRef.current?.click()}
                  style={{ padding: "7px 10px", borderRadius: 7, border: `1.5px solid ${bgMode === "custom" ? C.blue : "rgba(255,255,255,0.08)"}`, background: bgMode === "custom" ? `${C.blue}20` : "transparent", color: bgMode === "custom" ? C.blue : "#9ca3af", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace", textAlign: "left" }}>
                  📁 {customBg ? "✓ Custom Image" : "Upload Custom Map"}
                </button>
                <input ref={bgFileRef} type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ev => { setCustomBg(ev.target.result); setBgMode("custom"); }; r.readAsDataURL(f); }} style={{ display: "none" }} />
              </div>
            </div>

            {/* Booth tools */}
            <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: "#6b7280", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>Booth Tools</div>
              <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                <button onClick={() => { setAddMode(p => !p); setDeleteMode(false); setEditingBooth(null); }}
                  style={{ flex: 1, padding: "8px 6px", borderRadius: 8, border: `2px solid ${addMode ? C.green : "rgba(255,255,255,0.08)"}`, background: addMode ? `${C.green}20` : "transparent", color: addMode ? C.green : "#9ca3af", fontSize: 11, fontWeight: 800, cursor: "pointer", fontFamily: "'Courier New', monospace", boxShadow: addMode ? `0 0 10px ${C.green}44` : "none" }}>
                  ✚ Add
                </button>
                <button onClick={() => { setDeleteMode(p => !p); setAddMode(false); setEditingBooth(null); }}
                  style={{ flex: 1, padding: "8px 6px", borderRadius: 8, border: `2px solid ${deleteMode ? C.red : "rgba(255,255,255,0.08)"}`, background: deleteMode ? `${C.red}20` : "transparent", color: deleteMode ? C.red : "#9ca3af", fontSize: 11, fontWeight: 800, cursor: "pointer", fontFamily: "'Courier New', monospace", boxShadow: deleteMode ? `0 0 10px ${C.red}44` : "none" }}>
                  ✕ Delete
                </button>
              </div>
              {(addMode || deleteMode) && (
                <div style={{ padding: "7px 10px", background: "rgba(0,0,0,0.2)", borderRadius: 7, fontSize: 10, fontFamily: "'Courier New', monospace", color: addMode ? C.green : C.red, marginBottom: 8 }}>
                  {addMode ? "🟢 Click map to place booth" : "🔴 Click booth to remove it"}
                </div>
              )}
              {(addMode || deleteMode) && (
                <button onClick={() => { setAddMode(false); setDeleteMode(false); }} style={{ width: "100%", padding: "6px", borderRadius: 7, border: "1px solid rgba(255,255,255,0.08)", background: "transparent", color: "#6b7280", fontSize: 10, cursor: "pointer", fontFamily: "'Courier New', monospace" }}>
                  ✕ Cancel
                </button>
              )}
            </div>

            {/* Pricing defaults */}
            <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: "#6b7280", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>Default Pricing</div>
              {[{ label: "Standard $", key: "std", val: standardPrice, set: setStandardPrice }, { label: "Premium $", key: "prem", val: premiumPrice, set: setPremiumPrice }].map(({ label, key, val, set }) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                  <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#9ca3af", minWidth: 70 }}>{label}</span>
                  <input type="number" value={val} onChange={e => set(parseInt(e.target.value) || 0)}
                    style={{ flex: 1, padding: "5px 8px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.1)", background: "#0f1117", color: "#fff", fontSize: 12, fontFamily: "'Courier New', monospace", outline: "none" }} />
                </div>
              ))}
              {booths.length > 0 && (
                <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
                  {[["standard","All Std"],["premium","All Prem"]].map(([tier, label]) => (
                    <button key={tier} onClick={() => bulkSetTier(tier)}
                      style={{ flex: 1, padding: "5px 4px", borderRadius: 6, border: `1px solid ${tier === "standard" ? C.green : C.blue}44`, background: "transparent", color: tier === "standard" ? C.green : C.blue, fontSize: 9, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace" }}>
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stats */}
            <div style={{ padding: "14px 16px", flex: 1 }}>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: "#6b7280", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 10 }}>Stats</div>
              {booths.length === 0 ? (
                <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#374151", textAlign: "center", padding: "16px 0" }}>No booths placed yet</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { label: "Total Booths", value: booths.length, color: C.blue },
                    { label: "Standard", value: `${standardCount} × $${standardPrice}`, color: C.green },
                    { label: "Premium", value: `${premiumCount} × $${premiumPrice}`, color: C.yellow },
                    { label: "Max Revenue", value: `$${maxRevenue.toLocaleString()}`, color: "#f97316" },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#6b7280" }}>{label}</span>
                      <span style={{ fontSize: 11, fontWeight: 800, color, fontFamily: "'Courier New', monospace" }}>{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Clear button */}
            {booths.length > 0 && (
              <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <button onClick={clearAll} style={{ width: "100%", padding: "7px", borderRadius: 8, border: `1.5px solid ${C.red}44`, background: `${C.red}10`, color: C.red, fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace" }}>
                  🗑️ Clear All Booths
                </button>
              </div>
            )}
          </div>

          {/* Map canvas */}
          <div style={{ flex: 1, overflow: "auto", background: "#0f1117", position: "relative" }}>
            {/* Toolbar */}
            <div style={{ position: "absolute", top: 14, right: 14, zIndex: 100, display: "flex", gap: 8 }}>
              <div style={{ background: "rgba(15,17,23,0.9)", borderRadius: 8, padding: "6px 12px", border: "1px solid rgba(255,255,255,0.08)", fontSize: 10, fontFamily: "'Courier New', monospace', color: '#9ca3af'" }}>
                <span style={{ color: C.green }}>●</span> Standard &nbsp;
                <span style={{ color: C.blue }}>●</span> Premium &nbsp;
                <span style={{ color: C.yellow }}>●</span> Selected
              </div>
            </div>

            <div style={{ padding: "16px", maxWidth: 900, margin: "0 auto" }}>
              <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: `2.5px solid ${addMode ? C.green : deleteMode ? C.red : "rgba(255,255,255,0.08)"}`, boxShadow: addMode ? `0 0 0 3px ${C.green}22` : deleteMode ? `0 0 0 3px ${C.red}22` : "none", cursor: addMode ? "crosshair" : "default", transition: "border 0.2s" }}
                onClick={handleMapClick}>

                {/* Background */}
                {bgMode === "blank" && <BlankGridSVG />}
                {bgMode === "rosebud" && <RosebudSVG />}
                {bgMode === "custom" && customBg && <img src={customBg} alt="Venue" style={{ width: "100%", display: "block" }} />}

                {/* Booth markers */}
                {booths.map(booth => {
                  const isEditing = editingBooth === booth.id;
                  const isHov = tooltip === booth.id;
                  const isPremium = booth.tier === "premium";
                  const isDelMode = deleteMode;
                  return (
                    <div key={booth.id}
                      onClick={(e) => handleBoothClick(booth, e)}
                      onMouseEnter={() => setTooltip(booth.id)}
                      onMouseLeave={() => setTooltip(null)}
                      style={{
                        position: "absolute", left: `${booth.x}%`, top: `${booth.y}%`,
                        transform: `translate(-50%,-50%)${isEditing ? " scale(1.2)" : isHov ? " scale(1.08)" : ""}`,
                        width: isDelMode ? 36 : 30, height: isDelMode ? 36 : 30,
                        borderRadius: 6,
                        background: isDelMode ? (isHov ? "#ff2a2a" : C.red) : isEditing ? C.yellow : isPremium ? C.blue : C.green,
                        border: `2px solid ${isDelMode ? "#c0392b" : isEditing ? "#b08020" : isPremium ? C.darkBlue : C.darkGreen}`,
                        cursor: isDelMode ? "pointer" : "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        boxShadow: isEditing ? `0 0 0 3px ${C.yellow}55` : isDelMode && isHov ? `0 0 0 4px ${C.red}44` : "0 2px 6px rgba(0,0,0,0.4)",
                        transition: "all 0.15s", zIndex: isEditing ? 30 : isHov ? 20 : 10,
                      }}>
                      <span style={{ fontSize: isDelMode ? 14 : 8, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace", userSelect: "none" }}>
                        {isDelMode ? "✕" : booth.id}
                      </span>

                      {/* Hover tooltip */}
                      {isHov && !isEditing && !isDelMode && (
                        <div style={{ position: "absolute", bottom: "calc(100% + 6px)", left: "50%", transform: "translateX(-50%)", background: C.dark, color: "#f5e6c8", padding: "4px 9px", borderRadius: 6, fontSize: 9, fontFamily: "'Courier New', monospace", whiteSpace: "nowrap", border: `1px solid ${C.yellow}`, zIndex: 40, pointerEvents: "none" }}>
                          #{booth.id} · {isPremium ? "⭐ Premium" : "Standard"} · ${booth.price}
                          <div style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: `4px solid ${C.yellow}` }} />
                        </div>
                      )}

                      {/* Pricing editor popup */}
                      {isEditing && !isDelMode && (
                        <div onClick={e => e.stopPropagation()}
                          style={{ position: "absolute", bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)", background: C.dark, border: `2px solid ${C.yellow}`, borderRadius: 10, padding: "12px 14px", zIndex: 50, minWidth: 175, boxShadow: "0 8px 24px rgba(0,0,0,0.6)" }}>
                          <div style={{ fontSize: 9, color: C.yellow, fontFamily: "'Courier New', monospace", marginBottom: 8, letterSpacing: 1, fontWeight: 800 }}>BOOTH #{booth.id}</div>
                          {[{ tier: "standard", label: `Standard — $${standardPrice}` }, { tier: "premium", label: `⭐ Premium — $${premiumPrice}` }].map(opt => (
                            <div key={opt.tier} onClick={() => updateBoothTier(booth.id, opt.tier)}
                              style={{ padding: "7px 10px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontFamily: "'Courier New', monospace", marginBottom: 3, background: booth.tier === opt.tier ? C.yellow : "rgba(255,255,255,0.05)", color: booth.tier === opt.tier ? C.dark : "#f0ead8", fontWeight: booth.tier === opt.tier ? 800 : 400 }}>
                              {opt.label} {booth.tier === opt.tier ? "✓" : ""}
                            </div>
                          ))}
                          <div style={{ borderTop: "1px solid rgba(249,217,35,0.2)", marginTop: 7, paddingTop: 7 }}>
                            <div style={{ fontSize: 9, color: "#6b7280", fontFamily: "'Courier New', monospace", marginBottom: 5 }}>CUSTOM PRICE</div>
                            <div style={{ display: "flex", gap: 5 }}>
                              <input type="number" defaultValue={booth.price} placeholder="$"
                                style={{ width: 65, padding: "4px 7px", borderRadius: 5, border: `1px solid ${C.yellow}44`, background: "#0f1117", color: "#f5e6c8", fontSize: 11, fontFamily: "'Courier New', monospace", outline: "none" }}
                                onKeyDown={e => { if (e.key === "Enter") { setCustomPrice(booth.id, e.target.value); setEditingBooth(null); }}} />
                              <button style={{ padding: "4px 9px", borderRadius: 5, background: C.yellow, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 800, color: C.dark }}
                                onClick={e => { setCustomPrice(booth.id, e.target.previousSibling.value); setEditingBooth(null); }}>Set</button>
                            </div>
                          </div>
                          <button onClick={() => setEditingBooth(null)} style={{ width: "100%", marginTop: 8, padding: "4px", borderRadius: 5, border: "1px solid rgba(255,255,255,0.08)", background: "transparent", color: "#6b7280", fontSize: 9, cursor: "pointer", fontFamily: "'Courier New', monospace" }}>Close</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Hint */}
              <div style={{ marginTop: 10, display: "flex", gap: 14, flexWrap: "wrap" }}>
                <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#374151" }}>
                  💡 Click any placed booth to set its price tier
                </span>
                {booths.length > 0 && (
                  <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#374151" }}>
                    · {booths.length} booths · max revenue ${maxRevenue.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── UPLOAD PORTAL ── */}
      {view === "upload" && (
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 22px 60px", display: "flex", gap: 20, flexWrap: "wrap" }}>

          {/* Left — controls */}
          <div style={{ flex: "1 1 400px" }}>

            {/* Back to builder */}
            <button onClick={() => setView("studio")} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "7px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Courier New', monospace", color: "#9ca3af", marginBottom: 16, display: "flex", alignItems: "center", gap: 6 }}>
              ← Back to Map Builder
            </button>

            {/* Step 1 — Select event */}
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 14, padding: "18px", border: "1px solid rgba(255,255,255,0.08)", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 24, height: 24, borderRadius: "50%", background: C.blue, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace" }}>1</div>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif" }}>Select Event to Update</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {events.map(ev => (
                  <div key={ev.id} onClick={() => { setUploadEvent(ev); setPublished(false); }}
                    style={{ background: uploadEvent?.id === ev.id ? "rgba(46,139,192,0.15)" : "rgba(255,255,255,0.03)", borderRadius: 9, padding: "11px 13px", cursor: "pointer", border: `2px solid ${uploadEvent?.id === ev.id ? C.blue : "rgba(255,255,255,0.06)"}`, transition: "all 0.15s", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif" }}>{ev.name}</div>
                      <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#6b7280" }}>{ev.organizer} · {ev.date}</div>
                    </div>
                    <span style={{ fontSize: 9, background: ev.status === "map_ready" ? `${C.green}20` : `${C.red}20`, color: ev.status === "map_ready" ? C.green : C.red, padding: "2px 8px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, border: `1px solid ${ev.status === "map_ready" ? C.green : C.red}44` }}>
                      {ev.status === "map_ready" ? "✓ READY" : "⏳ PENDING"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 2 — JSON */}
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 14, padding: "18px", border: "1px solid rgba(255,255,255,0.08)", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: C.blue, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace" }}>2</div>
                  <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif" }}>Booth JSON</span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {exportedJSON && (
                    <button onClick={handleCopy} style={{ background: "rgba(39,174,96,0.15)", border: `1px solid ${C.green}44`, borderRadius: 7, padding: "4px 12px", fontSize: 10, cursor: "pointer", fontFamily: "'Courier New', monospace", color: C.green, fontWeight: 700 }}>
                      {copied ? "✓ Copied!" : "Copy JSON"}
                    </button>
                  )}
                  {pastedJSON && (
                    <button onClick={() => { setPastedJSON(""); setUploadValidation(null); setUploadBooths(null); }} style={{ background: "rgba(235,87,87,0.1)", border: `1px solid ${C.red}33`, borderRadius: 7, padding: "4px 12px", fontSize: 10, cursor: "pointer", fontFamily: "'Courier New', monospace", color: C.red, fontWeight: 700 }}>Clear</button>
                  )}
                </div>
              </div>

              {exportedJSON && (
                <div style={{ background: `${C.green}10`, border: `1.5px solid ${C.green}33`, borderRadius: 8, padding: "9px 12px", marginBottom: 10 }}>
                  <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.green, margin: 0 }}>
                    ✅ Auto-filled from Map Builder — {booths.length} booths exported
                  </p>
                </div>
              )}

              <textarea value={pastedJSON} onChange={e => handleJSONChange(e.target.value)} rows={10} placeholder={`[\n  { "id": 1, "x": 90, "y": 22, "tier": "standard", "price": 45 },\n  ...\n]`}
                style={{ width: "100%", padding: "11px 13px", borderRadius: 9, fontSize: 10, fontFamily: "'Courier New', monospace", outline: "none", background: "#0d1117", color: "#e2e8f0", boxSizing: "border-box", resize: "vertical", lineHeight: 1.7, border: `2px solid ${uploadValidation?.valid ? C.green + "55" : uploadValidation ? C.red + "55" : "rgba(255,255,255,0.08)"}`, transition: "border 0.2s" }} />

              {uploadValidation && (
                <div style={{ marginTop: 7, padding: "8px 12px", borderRadius: 7, background: uploadValidation.valid ? `${C.green}10` : `${C.red}10`, border: `1.5px solid ${uploadValidation.valid ? C.green + "33" : C.red + "33"}` }}>
                  <span style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: uploadValidation.valid ? C.green : C.red, fontWeight: 700 }}>
                    {uploadValidation.valid ? `✅ Valid — ${uploadValidation.booths.length} booths ready` : `❌ ${uploadValidation.error}`}
                  </span>
                </div>
              )}
            </div>

            {/* Step 3 — Publish */}
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 14, padding: "18px", border: `1px solid ${uploadEvent && uploadBooths ? C.green + "33" : "rgba(255,255,255,0.08)"}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 24, height: 24, borderRadius: "50%", background: uploadEvent && uploadBooths ? C.green : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace", transition: "background 0.3s" }}>3</div>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif" }}>Publish to Organizer</span>
              </div>

              {published ? (
                <div style={{ textAlign: "center", padding: "18px 0" }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>🎉</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: C.green, fontFamily: "'Georgia', serif", marginBottom: 5 }}>Map Published!</div>
                  <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#6b7280", marginBottom: 14, lineHeight: 1.6 }}>
                    <strong style={{ color: "#fff" }}>{uploadEvent?.name}</strong>'s interactive booth map is now live.<br />
                    The organizer has been notified by email.
                  </div>
                  <button onClick={() => { setPublished(false); setUploadEvent(null); setPastedJSON(exportedJSON || ""); setUploadValidation(null); setUploadBooths(null); }}
                    style={{ background: C.blue, color: "#fff", border: `2px solid ${C.dark}`, borderRadius: 9, padding: "9px 18px", fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: "'Georgia', serif" }}>
                    Upload Another
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: 12 }}>
                    {[[!!uploadEvent,`Event selected${uploadEvent ? ` — ${uploadEvent.name}` : ""}`],[!!uploadBooths,`Booth JSON valid${uploadBooths ? ` — ${uploadBooths.length} booths` : ""}`],[true,"Preview looks correct (check right panel)"]].map(([done, label]) => (
                      <div key={label} style={{ display: "flex", alignItems: "center", gap: 7, padding: "4px 0", fontSize: 11, fontFamily: "'Courier New', monospace", color: done ? C.green : "#374151" }}>
                        <span style={{ fontSize: 12 }}>{done ? "✅" : "⬜"}</span>{label}
                      </div>
                    ))}
                  </div>
                  <button onClick={handlePublish} disabled={!uploadEvent || !uploadBooths || publishing}
                    style={{ width: "100%", padding: "13px", borderRadius: 10, fontSize: 14, fontWeight: 800, cursor: uploadEvent && uploadBooths ? "pointer" : "not-allowed", fontFamily: "'Georgia', serif", border: `2.5px solid ${uploadEvent && uploadBooths ? C.darkGreen : "rgba(255,255,255,0.08)"}`, background: uploadEvent && uploadBooths ? C.green : "rgba(255,255,255,0.04)", color: uploadEvent && uploadBooths ? "#fff" : "#374151", boxShadow: uploadEvent && uploadBooths ? `3px 3px 0 ${C.darkGreen}` : "none", transition: "all 0.2s" }}>
                    {publishing ? "Publishing..." : "🚀 Publish Map to Event →"}
                  </button>
                  {uploadEvent && uploadBooths && <p style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#374151", textAlign: "center", marginTop: 7, lineHeight: 1.5 }}>Saves booth layout to {uploadEvent.name} and notifies the organizer.</p>}
                </>
              )}
            </div>
          </div>

          {/* Right — live preview */}
          <div style={{ flex: "1 1 440px" }}>
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 14, padding: "18px", border: "1px solid rgba(255,255,255,0.08)", position: "sticky", top: 24 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <h2 style={{ fontSize: 14, fontWeight: 800, color: "#fff", margin: 0, fontFamily: "'Georgia', serif" }}>🔍 Live Preview</h2>
                {uploadBooths && <span style={{ fontSize: 9, background: `${C.green}20`, color: C.green, padding: "2px 9px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, border: `1px solid ${C.green}44` }}>✓ {uploadBooths.length} booths</span>}
              </div>

              {uploadBooths ? (
                <div>
                  {/* Stats */}
                  <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                    {[
                      { label: "Booths", value: uploadBooths.length, color: C.blue },
                      { label: "Std", value: uploadBooths.filter(b => b.tier === "standard").length, color: C.green },
                      { label: "Prem", value: uploadBooths.filter(b => b.tier === "premium").length, color: C.yellow },
                      { label: "Max $", value: `$${uploadBooths.reduce((s,b) => s+b.price, 0).toLocaleString()}`, color: "#f97316" },
                    ].map(({ label, value, color }) => (
                      <div key={label} style={{ flex: "1 1 70px", background: "rgba(0,0,0,0.2)", borderRadius: 7, padding: "7px 10px", textAlign: "center" }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color, fontFamily: "'Courier New', monospace" }}>{value}</div>
                        <div style={{ fontSize: 8, color: "#6b7280", fontFamily: "'Courier New', monospace", textTransform: "uppercase", marginTop: 1 }}>{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Map preview */}
                  <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.08)" }}>
                    {uploadVenue ? <img src={uploadVenue} alt="Venue" style={{ width: "100%", display: "block" }} /> : <RosebudSVG />}
                    {uploadBooths.map(booth => {
                      const isPrem = booth.tier === "premium";
                      return (
                        <div key={booth.id} style={{ position: "absolute", left: `${booth.x}%`, top: `${booth.y}%`, transform: "translate(-50%,-50%)", width: 26, height: 26, borderRadius: 5, background: isPrem ? C.blue : C.green, border: `2px solid ${isPrem ? C.darkBlue : C.darkGreen}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.4)", zIndex: 10 }}>
                          <span style={{ fontSize: 7, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace" }}>{booth.id}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                    {[{ bg: C.green, label: "Standard" }, { bg: C.blue, label: "Premium" }].map(({ bg, label }) => (
                      <div key={label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, fontFamily: "'Courier New', monospace", color: "#6b7280" }}>
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: bg }} />{label}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "50px 20px", border: "2px dashed rgba(255,255,255,0.06)", borderRadius: 10 }}>
                  <div style={{ fontSize: 36, marginBottom: 12, opacity: 0.3 }}>🗺️</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", fontFamily: "'Georgia', serif", marginBottom: 6 }}>No preview yet</div>
                  <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#1f2937", lineHeight: 1.6 }}>
                    {exportedJSON ? "Booth data loaded from builder — select an event and publish" : "Build your map in the Map Builder tab or paste JSON on the left"}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
