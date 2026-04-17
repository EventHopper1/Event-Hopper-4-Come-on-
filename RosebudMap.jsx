import { useState } from "react";

// Each booth: id, x%, y% position on the map canvas, status
// Positions are carefully mapped to match the Rosebud venue image layout
const INITIAL_BOOTHS = [
  // Right column — spots 1-13 (top to bottom along right wall)
  { id: 1,  x: 90, y: 22 },
  { id: 2,  x: 90, y: 27 },
  { id: 3,  x: 90, y: 32 },
  { id: 4,  x: 91, y: 42 },
  { id: 5,  x: 91, y: 52 },
  { id: 6,  x: 91, y: 57 },
  { id: 7,  x: 91, y: 61 },
  { id: 8,  x: 91, y: 65 },
  { id: 9,  x: 91, y: 69 },
  { id: 10, x: 91, y: 73 },
  { id: 11, x: 91, y: 77 },
  { id: 12, x: 91, y: 81 },
  { id: 13, x: 91, y: 85 },

  // Bottom row — spots 14-22 (right to left along bottom)
  { id: 14, x: 78, y: 91 },
  { id: 15, x: 73, y: 91 },
  { id: 16, x: 65, y: 93 },
  { id: 17, x: 59, y: 93 },
  { id: 18, x: 53, y: 92 },
  { id: 19, x: 46, y: 92 },
  { id: 20, x: 40, y: 92 },
  { id: 21, x: 34, y: 92 },
  { id: 22, x: 28, y: 92 },

  // Left column — spots 23-25 hugging bottom-left wall, straight vertical
  { id: 23, x: 28, y: 86 },
  { id: 24, x: 28, y: 80 },
  { id: 25, x: 28, y: 74 },

  // Center cluster — spots 32-41 shifted down by ~8%
  { id: 32, x: 60, y: 65 },
  { id: 33, x: 60, y: 70 },
  { id: 34, x: 60, y: 75 },
  { id: 35, x: 60, y: 80 },
  { id: 36, x: 60, y: 85 },
  { id: 37, x: 66, y: 85 },
  { id: 38, x: 66, y: 80 },
  { id: 39, x: 66, y: 75 },
  { id: 40, x: 66, y: 70 },
  { id: 41, x: 66, y: 65 },
].map((b) => {
  const isPremium = [1, 2, 3, 4, 14, 15, 16, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41].includes(b.id);
  return {
    ...b,
    tier: isPremium ? "premium" : "standard",
    price: isPremium ? 75 : 45,
    status: [3, 7, 12, 15, 22, 33, 38, 41].includes(b.id) ? "taken" : "available",
  };
});

export default function RosebudMap() {
  const [booths, setBooths] = useState(INITIAL_BOOTHS);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [tooltip, setTooltip] = useState(null);
  const [organizerMode, setOrganizerMode] = useState(false);
  const [editingBooth, setEditingBooth] = useState(null);
  const [organizerTab, setOrganizerTab] = useState("pricing"); // "pricing" | "booths"
  const [addMode, setAddMode] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [pendingBooth, setPendingBooth] = useState(null);
  const [nextId, setNextId] = useState(42);
  const [mapRef, setMapRef] = useState(null);

  const PRICE_OPTIONS = [
    { label: "Standard — $45", value: 45 },
    { label: "Premium — $75", value: 75 },
    { label: "VIP — $100", value: 100 },
    { label: "Custom...", value: "custom" },
  ];

  const handlePriceChange = (boothId, value) => {
    if (value === "custom") return;
    setBooths(prev => prev.map(b => b.id === boothId ? {
      ...b,
      price: Number(value),
      tier: Number(value) > 45 ? "premium" : "standard"
    } : b));
  };

  const handleCustomPrice = (boothId, value) => {
    const num = parseInt(value);
    if (!isNaN(num) && num > 0) {
      setBooths(prev => prev.map(b => b.id === boothId ? {
        ...b,
        price: num,
        tier: num > 45 ? "premium" : "standard"
      } : b));
    }
  };

  const available = booths.filter(b => b.status === "available").length;
  const taken = booths.filter(b => b.status === "taken").length;

  const handleSelect = (booth) => {
    if (organizerMode && organizerTab === "pricing") {
      setEditingBooth(prev => prev === booth.id ? null : booth.id);
      return;
    }
    if (organizerMode && organizerTab === "booths") {
      if (deleteMode) {
        setBooths(prev => prev.filter(b => b.id !== booth.id));
      }
      return;
    }
    if (booth.status === "taken") return;
    setSelected(prev => prev?.id === booth.id ? null : booth);
  };

  const handleMapClick = (e) => {
    if (!organizerMode || organizerTab !== "booths" || !addMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const id = nextId;
    setBooths(prev => [...prev, {
      id,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      tier: "standard",
      price: 45,
      status: "available",
    }]);
    setNextId(prev => prev + 1);
  };

  const handleConfirm = () => {
    setAnimating(true);
    setTimeout(() => {
      setBooths(prev => prev.map(b => b.id === selected.id ? { ...b, status: "taken" } : b));
      setConfirmed(true);
      setAnimating(false);
    }, 700);
  };

  if (confirmed && selected) {
    return (
      <div style={s.page}>
        <div style={s.successCard}>
          <div style={s.successRose}>🌹</div>
          <h2 style={s.successTitle}>You're In!</h2>
          <p style={s.successSub}>Rosebud Market · March 23 · 10am–2pm</p>
          <div style={s.successBadge}>Booth #{selected.id}</div>
          <div style={s.successPrice}>$45</div>
          <p style={s.successNote}>4656 Hotel Dr, College Park, MD 20742</p>
          <p style={s.successEmail}>Confirmation sent to your email ✓</p>
          <button style={s.backBtn} onClick={() => { setConfirmed(false); setSelected(null); }}>
            ← Back to Map
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.headerLeft}>
          <div style={s.tag}>🌹 Vendor Registration</div>
          <h1 style={s.title}>Rosebud Market</h1>
          <p style={s.address}>4656 Hotel Dr, College Park, MD 20742</p>
          <p style={s.date}>March 23 · 10 am – 2 pm</p>
        </div>
        <div style={s.stats}>
          <div style={s.statBox}>
            <div style={{ ...s.statDot, background: "#6fcf97" }} />
            <div>
              <div style={s.statNum}>{available}</div>
              <div style={s.statLabel}>Available</div>
            </div>
          </div>
          <div style={s.statBox}>
            <div style={{ ...s.statDot, background: "#eb5757" }} />
            <div>
              <div style={s.statNum}>{taken}</div>
              <div style={s.statLabel}>Taken</div>
            </div>
          </div>
          <div style={s.statBox}>
            <div style={{ ...s.statDot, background: "#f2c94c" }} />
            <div>
              <div style={s.statNum}>$45</div>
              <div style={s.statLabel}>Per 10×10</div>
            </div>
          </div>
        </div>
      </div>

      {/* Organizer / Vendor Mode Toggle */}
      <div style={{ maxWidth: 860, margin: "0 auto 16px" }}>
        {/* Main mode switcher */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: organizerMode ? 12 : 0 }}>
          <button
            onClick={() => { setOrganizerMode(false); setEditingBooth(null); setAddMode(false); }}
            style={{
              padding: "8px 20px", borderRadius: 20, fontSize: 13, fontWeight: 700, cursor: "pointer",
              fontFamily: "'Courier New', monospace", border: "1.5px solid rgba(242,201,76,0.4)",
              background: !organizerMode ? "#f2c94c" : "transparent",
              color: !organizerMode ? "#1a0f00" : "#8a9870", transition: "all 0.2s ease",
            }}
          >🏪 Vendor View</button>
          <button
            onClick={() => { setOrganizerMode(true); setSelected(null); }}
            style={{
              padding: "8px 20px", borderRadius: 20, fontSize: 13, fontWeight: 700, cursor: "pointer",
              fontFamily: "'Courier New', monospace", border: "1.5px solid rgba(242,201,76,0.4)",
              background: organizerMode ? "#f2c94c" : "transparent",
              color: organizerMode ? "#1a0f00" : "#8a9870", transition: "all 0.2s ease",
            }}
          >⚙️ Organizer Edit Mode</button>
        </div>

        {/* Organizer sub-tabs */}
        {organizerMode && (
          <div style={{
            background: "rgba(0,0,0,0.3)", border: "1px solid rgba(242,201,76,0.2)",
            borderRadius: 12, padding: "14px 18px", display: "flex", gap: 16,
            alignItems: "center", flexWrap: "wrap",
          }}>
            {/* Tab buttons */}
            <div style={{ display: "flex", gap: 8 }}>
              {[{ key: "pricing", label: "💰 Set Prices" }, { key: "booths", label: "📍 Add / Remove Booths" }].map(tab => (
                <button key={tab.key}
                  onClick={() => { setOrganizerTab(tab.key); setEditingBooth(null); setAddMode(false); }}
                  style={{
                    padding: "6px 16px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Courier New', monospace", transition: "all 0.15s ease",
                    background: organizerTab === tab.key ? "#f2c94c" : "rgba(255,255,255,0.06)",
                    color: organizerTab === tab.key ? "#1a0f00" : "#a0b080",
                    border: organizerTab === tab.key ? "none" : "1px solid rgba(242,201,76,0.2)",
                  }}
                >{tab.label}</button>
              ))}
            </div>

            {/* Pricing tab hint */}
            {organizerTab === "pricing" && (
              <span style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#8a9870" }}>
                Click any booth on the map to set its price
              </span>
            )}

            {/* Booths tab controls */}
            {organizerTab === "booths" && (
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", width: "100%" }}>

                {/* ADD button */}
                <button
                  onClick={() => { setAddMode(true); setDeleteMode(false); }}
                  style={{
                    padding: "8px 20px", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Courier New', monospace", transition: "all 0.15s ease",
                    background: addMode ? "#6fcf97" : "rgba(111,207,151,0.1)",
                    color: addMode ? "#0a2010" : "#6fcf97",
                    border: `2px solid ${addMode ? "#6fcf97" : "rgba(111,207,151,0.4)"}`,
                    boxShadow: addMode ? "0 0 12px rgba(111,207,151,0.3)" : "none",
                  }}
                >
                  ✚ Add Booth
                </button>

                {/* DELETE button */}
                <button
                  onClick={() => { setDeleteMode(true); setAddMode(false); }}
                  style={{
                    padding: "8px 20px", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Courier New', monospace", transition: "all 0.15s ease",
                    background: deleteMode ? "#eb5757" : "rgba(235,87,87,0.1)",
                    color: deleteMode ? "#fff" : "#eb5757",
                    border: `2px solid ${deleteMode ? "#eb5757" : "rgba(235,87,87,0.4)"}`,
                    boxShadow: deleteMode ? "0 0 12px rgba(235,87,87,0.3)" : "none",
                  }}
                >
                  ✕ Delete Booth
                </button>

                {/* CANCEL / idle button */}
                {(addMode || deleteMode) && (
                  <button
                    onClick={() => { setAddMode(false); setDeleteMode(false); }}
                    style={{
                      padding: "8px 16px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer",
                      fontFamily: "'Courier New', monospace", transition: "all 0.15s ease",
                      background: "transparent", color: "#8a9870",
                      border: "1.5px solid rgba(255,255,255,0.1)",
                    }}
                  >✕ Cancel</button>
                )}

                {/* Status hint */}
                <span style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#8a9870", marginLeft: 4 }}>
                  {addMode
                    ? "🟢 Click anywhere on the venue to place a new booth"
                    : deleteMode
                    ? "🔴 Click any booth on the map to remove it"
                    : "Select an action above"}
                </span>

                {/* Booth counter */}
                <div style={{
                  marginLeft: "auto", fontSize: 12, fontFamily: "'Courier New', monospace",
                  color: "#f2c94c", background: "rgba(242,201,76,0.08)",
                  padding: "5px 14px", borderRadius: 6, border: "1px solid rgba(242,201,76,0.2)",
                  whiteSpace: "nowrap",
                }}>
                  {booths.length} booths total
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map Container */}
      <div style={s.mapSection}>
        <div style={s.mapWrapper} onClick={handleMapClick}>
          {/* Venue background illustration */}
          <svg
            viewBox="0 0 900 900"
            style={s.mapSvg}
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Parking lot background */}
            <rect x="0" y="0" width="900" height="900" fill="#5a8a3a" />

            {/* Main paved lot area */}
            <rect x="240" y="150" width="640" height="730" rx="4" fill="#b8b0a0" />

            {/* ── PARKING LOT ── */}
            {/* Parking lot surface — dark asphalt */}
            <rect x="0" y="100" width="230" height="800" fill="#4a4a4a" />
            {/* Lot border */}
            <rect x="0" y="100" width="230" height="800" fill="none" stroke="#666" strokeWidth="2" />

            {/* Drive lane down the middle */}
            <rect x="100" y="110" width="28" height="780" fill="#555" />
            {/* Center lane dashes */}
            {[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i => (
              <rect key={i} x="112" y={120 + i * 58} width="4" height="30" fill="#f2c94c" opacity="0.7" />
            ))}

            {/* LEFT parking stalls (facing right) */}
            {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => (
              <g key={i}>
                <rect x="8" y={112 + i * 65} width="90" height="60" rx="2"
                  fill="#3a3a3a" stroke="white" strokeWidth="1.5" opacity="0.9" />
              </g>
            ))}

            {/* RIGHT parking stalls (facing left) */}
            {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => (
              <g key={i}>
                <rect x="130" y={112 + i * 65} width="90" height="60" rx="2"
                  fill="#3a3a3a" stroke="white" strokeWidth="1.5" opacity="0.9" />
              </g>
            ))}

            {/* Parked car silhouettes — left side */}
            {[0,1,2,3,4,5,6,7,8,9].map(i => (
              <g key={i}>
                <rect x="14" y={118 + i * 65} width="78" height="46" rx="6" fill="#6a7a8a" opacity="0.85" />
                <rect x="22" y={122 + i * 65} width="62" height="22" rx="4" fill="#8a9aaa" opacity="0.6" />
                <circle cx="26" cy={158 + i * 65} r="6" fill="#222" />
                <circle cx="82" cy={158 + i * 65} r="6" fill="#222" />
              </g>
            ))}

            {/* Parked car silhouettes — right side */}
            {[1,2,4,5,7,8,10].map(i => (
              <g key={i}>
                <rect x="136" y={118 + i * 65} width="78" height="46" rx="6" fill="#7a6a5a" opacity="0.85" />
                <rect x="144" y={122 + i * 65} width="62" height="22" rx="4" fill="#9a8a7a" opacity="0.6" />
                <circle cx="148" cy={158 + i * 65} r="6" fill="#222" />
                <circle cx="204" cy={158 + i * 65} r="6" fill="#222" />
              </g>
            ))}

            {/* Accessible parking symbol — top left stall */}
            <circle cx="53" cy="142" r="10" fill="#4a90d9" opacity="0.9" />
            <text x="53" y="147" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">♿</text>

            {/* Parking lot label */}
            <rect x="4" y="870" width="220" height="26" rx="4" fill="#f2c94c" opacity="0.9" />
            <text x="114" y="888" textAnchor="middle" fill="#1a0f00" fontSize="13" fontWeight="bold" fontFamily="Georgia, serif">PARKING</text>

            {/* Lot entrance arrow */}
            <polygon points="114,900 100,880 128,880" fill="#f2c94c" opacity="0.8" />

            {/* ── BUILDING ── */}
            <rect x="240" y="150" width="340" height="390" rx="6" fill="#c87840" />
            <rect x="255" y="165" width="310" height="360" rx="4" fill="#b86830" />
            {/* Roof lines */}
            {[0,1,2,3,4,5,6,7,8,9].map(i => (
              <line key={i} x1="255" y1={165 + i * 37} x2="565" y2={165 + i * 37} stroke="#a05820" strokeWidth="1" opacity="0.5" />
            ))}

            {/* "THE HALL CP" label on roof */}
            <rect x="268" y="195" width="286" height="54" rx="8" fill="#2a1a08" opacity="0.72" />
            <text x="411" y="226" textAnchor="middle" fill="#f2c94c" fontSize="26" fontWeight="bold"
              fontFamily="Georgia, serif" letterSpacing="3">THE HALL CP</text>

            {/* Building entrance */}
            <rect x="370" y="490" width="80" height="50" fill="#a05820" />
            <rect x="385" y="500" width="20" height="40" fill="#7a3a10" />
            <rect x="415" y="500" width="20" height="40" fill="#7a3a10" />

            {/* Patio / deck area */}
            <rect x="580" y="150" width="160" height="160" rx="4" fill="#d4a870" opacity="0.7" />
            {/* Deck slats */}
            {[0,1,2,3,4,5,6].map(i => (
              <rect key={i} x="582" y={152 + i * 22} width="156" height="3" fill="#b88040" opacity="0.5" />
            ))}
            {/* Umbrella decorations */}
            <circle cx="620" cy="190" r="18" fill="#ff6b6b" opacity="0.8" />
            <circle cx="660" cy="220" r="18" fill="#ff6b6b" opacity="0.8" />
            <circle cx="700" cy="195" r="18" fill="#ff6b6b" opacity="0.8" />

            {/* Ground texture — subtle crosshatch in paved area */}
            <pattern id="asphalt" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <rect width="40" height="40" fill="none" />
              <path d="M0 20 L40 20 M20 0 L20 40" stroke="#a8a098" strokeWidth="0.5" opacity="0.3" />
            </pattern>
            <rect x="240" y="540" width="640" height="340" fill="url(#asphalt)" />

            {/* Path/walkways */}
            <rect x="430" y="540" width="30" height="340" fill="#ccc4b4" opacity="0.5" />
            <rect x="240" y="700" width="640" height="20" fill="#ccc4b4" opacity="0.4" />

            {/* ── MAIN ENTRANCE — shifted right, centered at x=310 y=666 ── */}
            {/* Entrance gap in the building wall */}
            <rect x="234" y="638" width="80" height="56" rx="0" fill="#b8b0a0" />
            {/* Glowing entrance highlight */}
            <rect x="234" y="638" width="80" height="56" fill="#f2c94c" opacity="0.18" />

            {/* Door symbol */}
            <rect x="300" y="644" width="18" height="32" rx="2" fill="#f2c94c" opacity="0.95" />
            <circle cx="315" cy="661" r="2.5" fill="#1a0f00" />

            {/* Arrow pointing right into venue */}
            <polygon points="322,662 344,666 322,670" fill="#f2c94c" />
            <rect x="318" y="663" width="20" height="6" rx="2" fill="#f2c94c" />

            {/* Entrance badge — box tightly fitted around text */}
            <rect x="262" y="612" width="122" height="26" rx="6" fill="#1a0f00" opacity="0.92" />
            <rect x="264" y="614" width="118" height="22" rx="5" fill="none" stroke="#f2c94c" strokeWidth="1.5" />
            <text x="323" y="629" textAnchor="middle" fill="#f2c94c" fontSize="11" fontWeight="bold"
              fontFamily="Georgia, serif" letterSpacing="1.8">MAIN ENTRANCE</text>

            {/* Halo rings centered on door */}
            <circle cx="309" cy="660" r="24" fill="none" stroke="#f2c94c" strokeWidth="2" opacity="0.45" />
            <circle cx="309" cy="660" r="36" fill="none" stroke="#f2c94c" strokeWidth="1" opacity="0.2" />

            {/* Entrance markers at bottom */}
            <polygon points="550,870 570,850 590,870" fill="#e8a020" opacity="0.9" />
            <polygon points="600,875 620,855 640,875" fill="#e8a020" opacity="0.9" />
            <polygon points="650,870 670,850 690,870" fill="#e8a020" opacity="0.9" />

            {/* Compass rose */}
            <g transform="translate(820, 820)">
              <circle r="22" fill="#2a1a08" opacity="0.7" />
              <text y="-8" textAnchor="middle" fill="#f5e6c8" fontSize="10" fontFamily="serif">N</text>
              <text y="14" textAnchor="middle" fill="#f5e6c8" fontSize="8" fontFamily="serif">S</text>
              <text x="-13" y="4" textAnchor="middle" fill="#f5e6c8" fontSize="8" fontFamily="serif">W</text>
              <text x="13" y="4" textAnchor="middle" fill="#f5e6c8" fontSize="8" fontFamily="serif">E</text>
              <polygon points="0,-14 3,-4 -3,-4" fill="#f0c060" />
            </g>
          </svg>

          {/* Booth spots overlaid as absolutely positioned buttons */}
          {booths.map((booth) => {
            const isTaken = booth.status === "taken";
            const isSelected = selected?.id === booth.id;
            const isHovered = tooltip === booth.id;

            return (
              <div
                key={booth.id}
                onClick={(e) => { e.stopPropagation(); handleSelect(booth); }}
                onMouseEnter={() => setTooltip(booth.id)}
                onMouseLeave={() => setTooltip(null)}
                style={{
                  position: "absolute",
                  left: `${booth.x}%`,
                  top: `${booth.y}%`,
                  transform: "translate(-50%, -50%)" + (isSelected ? " scale(1.2)" : isHovered && !isTaken ? " scale(1.1)" : ""),
                  width: organizerMode && organizerTab === "booths" && deleteMode ? 38 : 32,
                  height: organizerMode && organizerTab === "booths" && deleteMode ? 38 : 32,
                  borderRadius: 6,
                  background: organizerMode && organizerTab === "booths" && deleteMode
                    ? (isHovered ? "#ff2a2a" : "#eb5757")
                    : isTaken
                    ? "#c0392b"
                    : isSelected
                    ? "#f2c94c"
                    : "#27ae60",
                  border: organizerMode && organizerTab === "booths" && deleteMode
                    ? (isHovered ? "2.5px solid #ff0000" : "2px solid #c0392b")
                    : isSelected
                    ? "2.5px solid #d4a017"
                    : isTaken
                    ? "2px solid #962d22"
                    : "2px solid #1e8449",
                  cursor: organizerMode && organizerTab === "booths"
                    ? (addMode ? "crosshair" : deleteMode ? "pointer" : "default")
                    : isTaken ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: organizerMode && organizerTab === "booths" && deleteMode
                    ? (isHovered ? "0 0 0 4px rgba(255,0,0,0.4), 0 4px 14px rgba(255,0,0,0.5)" : "0 0 8px rgba(235,87,87,0.4)")
                    : isSelected
                    ? "0 0 0 3px rgba(242,201,76,0.4), 0 4px 12px rgba(0,0,0,0.4)"
                    : "0 2px 6px rgba(0,0,0,0.35)",
                  transition: "all 0.15s ease",
                  zIndex: isSelected ? 20 : isHovered ? 15 : 10,
                }}
              >
                <span style={{
                  fontSize: organizerMode && organizerTab === "booths" && deleteMode ? 16 : 9,
                  fontWeight: 800,
                  color: organizerMode && organizerTab === "booths" && deleteMode ? "#fff" : isTaken ? "#ffaaaa" : isSelected ? "#3a2000" : "#ffffff",
                  fontFamily: "'Courier New', monospace",
                  lineHeight: 1,
                  userSelect: "none",
                }}>
                  {organizerMode && organizerTab === "booths" && deleteMode ? "✕" : booth.id}
                </span>

                {/* Organizer price editor dropdown */}
                {organizerMode && editingBooth === booth.id && (
                  <div
                    onClick={e => e.stopPropagation()}
                    style={{
                      position: "absolute",
                      bottom: "calc(100% + 10px)",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: "#1a0f00",
                      border: "1.5px solid #f2c94c",
                      borderRadius: 10,
                      padding: "10px 12px",
                      zIndex: 50,
                      minWidth: 170,
                      boxShadow: "0 6px 20px rgba(0,0,0,0.6)",
                    }}
                  >
                    <div style={{ fontSize: 10, color: "#f2c94c", fontFamily: "'Courier New', monospace", marginBottom: 6, letterSpacing: 1 }}>
                      BOOTH #{booth.id} — SET PRICE
                    </div>
                    {[
                      { label: "Standard — $45", value: 45 },
                      { label: "Premium — $75", value: 75 },
                      { label: "VIP — $100", value: 100 },
                    ].map(opt => (
                      <div
                        key={opt.value}
                        onClick={() => { handlePriceChange(booth.id, opt.value); setEditingBooth(null); }}
                        style={{
                          padding: "6px 8px",
                          borderRadius: 6,
                          cursor: "pointer",
                          fontSize: 12,
                          fontFamily: "'Courier New', monospace",
                          color: booth.price === opt.value ? "#1a0f00" : "#f0ead8",
                          background: booth.price === opt.value ? "#f2c94c" : "transparent",
                          marginBottom: 2,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        {opt.label}
                        {booth.price === opt.value && <span>✓</span>}
                      </div>
                    ))}
                    <div style={{ borderTop: "1px solid rgba(242,201,76,0.2)", marginTop: 6, paddingTop: 6 }}>
                      <div style={{ fontSize: 10, color: "#8a9870", fontFamily: "'Courier New', monospace", marginBottom: 4 }}>CUSTOM PRICE</div>
                      <div style={{ display: "flex", gap: 4 }}>
                        <input
                          type="number"
                          placeholder="$"
                          defaultValue={booth.price}
                          style={{
                            width: "70px", padding: "4px 6px", borderRadius: 5, border: "1px solid #f2c94c",
                            background: "#2a1a08", color: "#f0ead8", fontSize: 12, fontFamily: "'Courier New', monospace",
                          }}
                          onKeyDown={e => { if (e.key === "Enter") { handleCustomPrice(booth.id, e.target.value); setEditingBooth(null); }}}
                        />
                        <button
                          style={{ padding: "4px 8px", borderRadius: 5, background: "#f2c94c", border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700, color: "#1a0f00" }}
                          onClick={e => { handleCustomPrice(booth.id, e.target.previousSibling.value); setEditingBooth(null); }}
                        >Set</button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tooltip */}
                {!organizerMode && isHovered && !isTaken && (
                  <div style={{
                    position: "absolute",
                    bottom: "calc(100% + 8px)",
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "#1a0f00",
                    color: "#f5e6c8",
                    padding: "6px 10px",
                    borderRadius: 8,
                    fontSize: 11,
                    fontFamily: "'Courier New', monospace",
                    whiteSpace: "nowrap",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                    border: "1px solid #f2c94c",
                    zIndex: 30,
                    pointerEvents: "none",
                  }}>
                    Booth #{booth.id} · 10×10ft · ${booth.price}{booth.price > 45 ? (booth.price === 100 ? " · VIP" : " · Premium") : " · Standard"}
                    <div style={{
                      position: "absolute",
                      top: "100%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      borderLeft: "5px solid transparent",
                      borderRight: "5px solid transparent",
                      borderTop: "5px solid #f2c94c",
                    }} />
                  </div>
                )}
                {!organizerMode && isHovered && isTaken && (
                  <div style={{
                    position: "absolute",
                    bottom: "calc(100% + 8px)",
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "#3a0a0a",
                    color: "#ffaaaa",
                    padding: "6px 10px",
                    borderRadius: 8,
                    fontSize: 11,
                    fontFamily: "'Courier New', monospace",
                    whiteSpace: "nowrap",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                    border: "1px solid #c0392b",
                    zIndex: 30,
                    pointerEvents: "none",
                  }}>
                    Booth #{booth.id} · Reserved
                    <div style={{
                      position: "absolute",
                      top: "100%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      borderLeft: "5px solid transparent",
                      borderRight: "5px solid transparent",
                      borderTop: "5px solid #c0392b",
                    }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div style={s.legend}>
        <div style={s.legendItem}>
          <div style={{ ...s.legendDot, background: "#27ae60", border: "2px solid #1e8449" }} />
          <span>Available</span>
        </div>
        <div style={s.legendItem}>
          <div style={{ ...s.legendDot, background: "#c0392b", border: "2px solid #962d22" }} />
          <span>Reserved</span>
        </div>
        <div style={s.legendItem}>
          <div style={{ ...s.legendDot, background: "#f2c94c", border: "2px solid #d4a017" }} />
          <span>Your Selection</span>
        </div>
        <div style={{ ...s.legendItem, marginLeft: "auto" }}>
          <span style={{ fontFamily: "'Courier New', monospace", fontSize: 12, color: "#8a9870" }}>
            All booths 10×10 ft
          </span>
        </div>
      </div>

      {/* Selection Panel */}
      {organizerMode ? (
        <div style={{ ...s.panel, opacity: 1, transform: "none" }}>
          <div>
            <div style={s.panelTitle}>⚙️ Organizer Pricing Summary</div>
            <div style={s.panelSub}>Click any booth on the map to set its price</div>
          </div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {[45, 75, 100].map(price => {
              const count = booths.filter(b => b.price === price && b.status === "available").length;
              if (count === 0) return null;
              return (
                <div key={price} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#f2c94c" }}>{count}</div>
                  <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#8a9870" }}>@ ${price}</div>
                </div>
              );
            })}
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#6fcf97" }}>
                ${booths.filter(b => b.status === "available").reduce((sum, b) => sum + b.price, 0).toLocaleString()}
              </div>
              <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#8a9870" }}>Max Revenue</div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{
          ...s.panel,
          opacity: selected ? 1 : 0.5,
          transform: selected ? "translateY(0)" : "translateY(6px)",
          transition: "all 0.3s ease",
          pointerEvents: selected ? "all" : "none",
        }}>
          {selected ? (
            <>
              <div>
                <div style={s.panelTitle}>
                  Booth #{selected.id} Selected
                  {selected.price > 45 && (
                    <span style={{ marginLeft: 10, fontSize: 11, background: "#2a6a3a", color: "#6fcf97", padding: "2px 10px", borderRadius: 10, verticalAlign: "middle", fontFamily: "'Courier New', monospace" }}>
                      ★ {selected.price === 100 ? "VIP" : "PREMIUM"}
                    </span>
                  )}
                </div>
                <div style={s.panelSub}>10×10 ft · Rosebud Market · March 23</div>
              </div>
              <div style={s.panelRight}>
                <span style={s.panelPrice}>${selected.price}</span>
                <button
                  style={{ ...s.confirmBtn, opacity: animating ? 0.7 : 1 }}
                  onClick={handleConfirm}
                  disabled={animating}
                >
                  {animating ? "Reserving..." : "Reserve Booth →"}
                </button>
              </div>
            </>
          ) : (
            <p style={s.panelEmpty}>Tap any green booth on the map to select it</p>
          )}
        </div>
      )}
    </div>
  );
}

const s = {
  page: {
    fontFamily: "'Georgia', 'Times New Roman', serif",
    background: "linear-gradient(150deg, #1a2a0a 0%, #2a3a1a 100%)",
    minHeight: "100vh",
    padding: "28px 20px 40px",
    color: "#f0ead8",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    flexWrap: "wrap",
    gap: 16,
  },
  headerLeft: {},
  tag: {
    fontSize: 11,
    fontFamily: "'Courier New', monospace",
    color: "#a0c870",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  title: {
    fontSize: 38,
    fontWeight: 700,
    margin: "0 0 4px",
    color: "#f2c94c",
    letterSpacing: -1,
    textShadow: "0 2px 8px rgba(0,0,0,0.4)",
  },
  address: {
    fontSize: 13,
    fontFamily: "'Courier New', monospace",
    color: "#b0c890",
    margin: "0 0 2px",
  },
  date: {
    fontSize: 14,
    color: "#f2c94c",
    fontFamily: "'Courier New', monospace",
    margin: 0,
  },
  stats: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
  },
  statBox: {
    background: "rgba(255,255,255,0.07)",
    borderRadius: 12,
    padding: "12px 18px",
    display: "flex",
    alignItems: "center",
    gap: 10,
    border: "1px solid rgba(255,255,255,0.1)",
  },
  statDot: {
    width: 12,
    height: 12,
    borderRadius: "50%",
    flexShrink: 0,
  },
  statNum: {
    fontSize: 20,
    fontWeight: 700,
    color: "#f0ead8",
    lineHeight: 1,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "'Courier New', monospace",
    color: "#8a9870",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 2,
  },
  mapSection: {
    marginBottom: 16,
  },
  mapWrapper: {
    position: "relative",
    width: "100%",
    maxWidth: 860,
    margin: "0 auto",
    borderRadius: 16,
    overflow: "hidden",
    boxShadow: "0 8px 40px rgba(0,0,0,0.5)",
    border: "2px solid rgba(242,201,76,0.25)",
  },
  mapSvg: {
    width: "100%",
    height: "auto",
    display: "block",
  },
  legend: {
    display: "flex",
    gap: 20,
    alignItems: "center",
    marginBottom: 16,
    maxWidth: 860,
    margin: "0 auto 16px",
    flexWrap: "wrap",
    padding: "0 4px",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 12,
    fontFamily: "'Courier New', monospace",
    color: "#b0c890",
  },
  legendDot: {
    width: 16,
    height: 16,
    borderRadius: 4,
    flexShrink: 0,
  },
  panel: {
    background: "rgba(10,20,5,0.85)",
    backdropFilter: "blur(8px)",
    border: "1.5px solid rgba(242,201,76,0.35)",
    borderRadius: 14,
    padding: "18px 28px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    maxWidth: 860,
    margin: "0 auto",
    gap: 16,
    flexWrap: "wrap",
  },
  panelTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: "#f2c94c",
  },
  panelSub: {
    fontSize: 12,
    fontFamily: "'Courier New', monospace",
    color: "#8a9870",
    marginTop: 3,
  },
  panelRight: {
    display: "flex",
    alignItems: "center",
    gap: 20,
  },
  panelPrice: {
    fontSize: 28,
    fontWeight: 700,
    color: "#6fcf97",
  },
  confirmBtn: {
    background: "#f2c94c",
    color: "#1a0f00",
    border: "none",
    borderRadius: 10,
    padding: "12px 26px",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "'Georgia', serif",
    whiteSpace: "nowrap",
    transition: "background 0.15s ease",
  },
  panelEmpty: {
    color: "#6a7860",
    fontFamily: "'Courier New', monospace",
    fontSize: 13,
    margin: 0,
    width: "100%",
    textAlign: "center",
  },
  successCard: {
    background: "rgba(10,20,5,0.92)",
    border: "2px solid #f2c94c",
    borderRadius: 20,
    padding: "48px 52px",
    textAlign: "center",
    maxWidth: 420,
    margin: "80px auto",
    boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
  },
  successRose: {
    fontSize: 52,
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 34,
    fontWeight: 700,
    color: "#f2c94c",
    margin: "0 0 6px",
  },
  successSub: {
    fontSize: 13,
    fontFamily: "'Courier New', monospace",
    color: "#8a9870",
    marginBottom: 28,
  },
  successBadge: {
    display: "inline-block",
    background: "#27ae60",
    color: "#e8fff0",
    padding: "8px 24px",
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 20,
    marginBottom: 12,
  },
  successPrice: {
    fontSize: 36,
    fontWeight: 700,
    color: "#6fcf97",
    marginBottom: 20,
  },
  successNote: {
    fontSize: 12,
    fontFamily: "'Courier New', monospace",
    color: "#7a8a60",
    marginBottom: 4,
  },
  successEmail: {
    fontSize: 12,
    fontFamily: "'Courier New', monospace",
    color: "#6fcf97",
    marginBottom: 28,
  },
  backBtn: {
    background: "transparent",
    border: "1.5px solid #f2c94c",
    color: "#f2c94c",
    borderRadius: 10,
    padding: "10px 22px",
    cursor: "pointer",
    fontSize: 14,
    fontFamily: "'Georgia', serif",
  },
};
