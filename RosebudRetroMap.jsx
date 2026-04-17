import { useState } from "react";

// 17 booths — no booth #9 (removed per organizer)
// Positions mapped to the indoor L-shaped floor plan
const INITIAL_BOOTHS = [
  // Left column — 1 to 5 (bottom to top along left wall)
  { id: 1,  x: 22, y: 72 },
  { id: 2,  x: 22, y: 60 },
  { id: 3,  x: 22, y: 48 },
  { id: 4,  x: 22, y: 36 },
  { id: 5,  x: 22, y: 18 },

  // Top row right — 6 and 7
  { id: 6,  x: 62, y: 18 },
  { id: 7,  x: 78, y: 26 },

  // Right column upper — 8, 10
  { id: 8,  x: 78, y: 38 },
  { id: 10, x: 78, y: 52 },

  // Center — 11
  { id: 11, x: 50, y: 38 },

  // Lower right section — 12, 13, 17
  { id: 12, x: 74, y: 64 },
  { id: 13, x: 58, y: 72 },
  { id: 17, x: 74, y: 72 },

  // Lower center — 14, 18
  { id: 14, x: 22, y: 82 },
  { id: 18, x: 58, y: 80 },

  // Bottom section — 15, 16
  { id: 15, x: 22, y: 92 },
  { id: 16, x: 74, y: 90 },
].map((b) => ({
  ...b,
  tier: "standard",
  price: 45,
  status: [3, 7, 12, 17].includes(b.id) ? "taken" : "available",
}));

export default function RosebudRetroMap() {
  const [booths, setBooths] = useState(INITIAL_BOOTHS);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [tooltip, setTooltip] = useState(null);
  const [organizerMode, setOrganizerMode] = useState(false);
  const [organizerTab, setOrganizerTab] = useState("pricing");
  const [editingBooth, setEditingBooth] = useState(null);
  const [addMode, setAddMode] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [nextId, setNextId] = useState(19);

  const available = booths.filter(b => b.status === "available").length;
  const taken = booths.filter(b => b.status === "taken").length;

  const handleSelect = (booth, e) => {
    e.stopPropagation();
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
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
    setBooths(prev => [...prev, { id: nextId, x, y, tier: "standard", price: 45, status: "available" }]);
    setNextId(prev => prev + 1);
  };

  const handlePriceChange = (boothId, value) => {
    setBooths(prev => prev.map(b => b.id === boothId ? { ...b, price: Number(value), tier: Number(value) > 45 ? "premium" : "standard" } : b));
    setEditingBooth(null);
  };

  const handleCustomPrice = (boothId, value) => {
    const num = parseInt(value);
    if (!isNaN(num) && num > 0) {
      setBooths(prev => prev.map(b => b.id === boothId ? { ...b, price: num, tier: num > 45 ? "premium" : "standard" } : b));
    }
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
          <div style={s.successIcon}>🌸</div>
          <h2 style={s.successTitle}>You're Booked!</h2>
          <p style={s.successSub}>Rosebud Retro · 11am – 4pm</p>
          <div style={s.successBadge}>Booth #{selected.id}</div>
          <div style={s.successPrice}>${selected.price}</div>
          <p style={s.successAddr}>40 West Chesapeake Ave, Towson</p>
          <p style={s.successEmail}>✓ Confirmation sent to your email</p>
          <button style={s.backBtn} onClick={() => { setConfirmed(false); setSelected(null); }}>← Back to Map</button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>

      {/* Header */}
      <div style={s.header}>
        <div>
          <div style={s.eyebrow}>🌸 Vendor Registration</div>
          <h1 style={s.title}>Rosebud Retro</h1>
          <p style={s.address}>40 West Chesapeake Ave, Towson</p>
          <p style={s.hours}>11am – 4pm · Vintage, Clothing, Crafts & More</p>
        </div>
        <div style={s.stats}>
          {[
            { color: "#5cb87a", num: available, label: "Available" },
            { color: "#e07070", num: taken, label: "Taken" },
            { color: "#d4a847", num: "$45", label: "Per 10×10" },
          ].map(({ color, num, label }) => (
            <div key={label} style={s.statBox}>
              <div style={{ ...s.statDot, background: color }} />
              <div>
                <div style={s.statNum}>{num}</div>
                <div style={s.statLabel}>{label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mode Toggle */}
      <div style={{ maxWidth: 780, margin: "0 auto 14px" }}>
        <div style={{ display: "flex", gap: 8, marginBottom: organizerMode ? 10 : 0 }}>
          {[
            { mode: false, label: "🏪 Vendor View" },
            { mode: true, label: "⚙️ Organizer Edit" },
          ].map(({ mode, label }) => (
            <button key={label}
              onClick={() => { setOrganizerMode(mode); setEditingBooth(null); setAddMode(false); setDeleteMode(false); if (!mode) setSelected(null); }}
              style={{
                padding: "7px 18px", borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: "pointer",
                fontFamily: "'Courier New', monospace", border: "1.5px solid rgba(90,60,30,0.3)",
                background: organizerMode === mode ? "#3a2010" : "transparent",
                color: organizerMode === mode ? "#f5e6c8" : "#8a7060",
                transition: "all 0.2s ease",
              }}
            >{label}</button>
          ))}
        </div>

        {organizerMode && (
          <div style={s.orgPanel}>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              {[{ key: "pricing", label: "💰 Set Prices" }, { key: "booths", label: "📍 Add / Remove" }].map(tab => (
                <button key={tab.key}
                  onClick={() => { setOrganizerTab(tab.key); setEditingBooth(null); setAddMode(false); setDeleteMode(false); }}
                  style={{
                    padding: "5px 14px", borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Courier New', monospace",
                    background: organizerTab === tab.key ? "#3a2010" : "rgba(90,60,30,0.1)",
                    color: organizerTab === tab.key ? "#f5e6c8" : "#7a5a40",
                    border: organizerTab === tab.key ? "none" : "1px solid rgba(90,60,30,0.2)",
                  }}
                >{tab.label}</button>
              ))}
            </div>

            {organizerTab === "pricing" && (
              <p style={s.orgHint}>Click any booth on the map to set its price</p>
            )}

            {organizerTab === "booths" && (
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <button
                  onClick={() => { setAddMode(true); setDeleteMode(false); }}
                  style={{
                    padding: "6px 16px", borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Courier New', monospace",
                    background: addMode ? "#5cb87a" : "rgba(92,184,122,0.1)",
                    color: addMode ? "#0a2010" : "#5cb87a",
                    border: `2px solid ${addMode ? "#5cb87a" : "rgba(92,184,122,0.35)"}`,
                    boxShadow: addMode ? "0 0 10px rgba(92,184,122,0.3)" : "none",
                  }}
                >✚ Add Booth</button>

                <button
                  onClick={() => { setDeleteMode(true); setAddMode(false); }}
                  style={{
                    padding: "6px 16px", borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Courier New', monospace",
                    background: deleteMode ? "#e07070" : "rgba(224,112,112,0.1)",
                    color: deleteMode ? "#fff" : "#e07070",
                    border: `2px solid ${deleteMode ? "#e07070" : "rgba(224,112,112,0.35)"}`,
                    boxShadow: deleteMode ? "0 0 10px rgba(224,112,112,0.3)" : "none",
                  }}
                >✕ Delete Booth</button>

                {(addMode || deleteMode) && (
                  <button
                    onClick={() => { setAddMode(false); setDeleteMode(false); }}
                    style={{
                      padding: "6px 14px", borderRadius: 7, fontSize: 11, cursor: "pointer",
                      fontFamily: "'Courier New', monospace", background: "transparent",
                      color: "#9a8070", border: "1px solid rgba(90,60,30,0.2)",
                    }}
                  >✕ Cancel</button>
                )}

                <span style={s.orgHint}>
                  {addMode ? "🟢 Click the floor plan to place a booth"
                    : deleteMode ? "🔴 Click a booth to remove it"
                    : "Select an action above"}
                </span>

                <div style={{ marginLeft: "auto", fontSize: 11, fontFamily: "'Courier New', monospace", color: "#7a5a40", background: "rgba(90,60,30,0.08)", padding: "4px 12px", borderRadius: 6, border: "1px solid rgba(90,60,30,0.15)" }}>
                  {booths.length} booths
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map */}
      <div style={s.mapSection}>
        <div style={s.mapWrapper} onClick={handleMapClick}>
          <svg viewBox="0 0 800 1000" style={s.svg} xmlns="http://www.w3.org/2000/svg">

            {/* ── FLOOR PLAN BACKGROUND ── */}
            {/* Outer green background */}
            <rect width="800" height="1000" fill="#7ab85a" />

            {/* Main interior — cream/beige */}
            {/* Upper full-width section */}
            <rect x="120" y="40" width="560" height="560" rx="4" fill="#f5efe6" />
            {/* Lower section — narrower (L-notch cut from right) */}
            <rect x="120" y="600" width="560" height="360" rx="0" fill="#f5efe6" />

            {/* L-notch cutout — right side middle */}
            <rect x="590" y="560" width="90" height="160" fill="#7ab85a" />

            {/* Wall outlines */}
            {/* Upper box */}
            <rect x="120" y="40" width="560" height="560" rx="4" fill="none" stroke="#c8b89a" strokeWidth="3" />
            {/* Lower box */}
            <rect x="120" y="598" width="470" height="362" fill="none" stroke="#c8b89a" strokeWidth="3" />
            {/* Bottom full width */}
            <rect x="120" y="820" width="560" height="140" rx="0" fill="#f5efe6" />
            <rect x="120" y="820" width="560" height="140" fill="none" stroke="#c8b89a" strokeWidth="3" />

            {/* Stepped notch walls */}
            <polyline points="590,598 590,720 680,720 680,598" fill="none" stroke="#c8b89a" strokeWidth="3" />

            {/* Floor texture — subtle grid */}
            <pattern id="floor" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <rect width="40" height="40" fill="none" />
              <path d="M0 40 L40 40 M40 0 L40 40" stroke="#e8ddd0" strokeWidth="0.5" />
            </pattern>
            <rect x="122" y="42" width="556" height="556" fill="url(#floor)" opacity="0.7" />
            <rect x="122" y="600" width="466" height="358" fill="url(#floor)" opacity="0.7" />
            <rect x="122" y="822" width="556" height="136" fill="url(#floor)" opacity="0.7" />

            {/* ── VENUE LABEL ── */}
            <rect x="240" y="70" width="300" height="44" rx="8" fill="#3a2010" opacity="0.82" />
            <text x="390" y="98" textAnchor="middle" fill="#f5e0b0" fontSize="20" fontWeight="bold"
              fontFamily="Georgia, serif" letterSpacing="2">ROSEBUD RETRO</text>

            {/* ── TOP ENTRANCE ── */}
            {/* Door gap at top */}
            <rect x="355" y="37" width="70" height="10" fill="#7ab85a" />
            {/* Door markers */}
            <rect x="355" y="32" width="8" height="16" rx="2" fill="#3a2010" />
            <rect x="417" y="32" width="8" height="16" rx="2" fill="#3a2010" />
            {/* Badge */}
            <rect x="318" y="14" width="134" height="22" rx="6" fill="#3a2010" opacity="0.88" />
            <rect x="320" y="16" width="130" height="18" rx="5" fill="none" stroke="#f5e0b0" strokeWidth="1.2" />
            <text x="385" y="29" textAnchor="middle" fill="#f5e0b0" fontSize="10" fontWeight="bold"
              fontFamily="Georgia, serif" letterSpacing="1.5">ENTER / EXIT</text>
            {/* Arrow down */}
            <polygon points="385,44 378,58 392,58" fill="#f5e0b0" opacity="0.8" />

            {/* ── SIDE ENTRANCE (left, mid) ── */}
            <rect x="112" y="490" width="10" height="60" fill="#7ab85a" />
            <rect x="108" y="488" width="6" height="14" rx="2" fill="#3a2010" />
            <rect x="108" y="538" width="6" height="14" rx="2" fill="#3a2010" />
            {/* Rotated badge */}
            <g transform="rotate(-90, 80, 520)">
              <rect x="24" y="514" width="112" height="20" rx="5" fill="#3a2010" opacity="0.88" />
              <rect x="26" y="516" width="108" height="16" rx="4" fill="none" stroke="#f5e0b0" strokeWidth="1.2" />
              <text x="80" y="528" textAnchor="middle" fill="#f5e0b0" fontSize="9" fontWeight="bold"
                fontFamily="Georgia, serif" letterSpacing="1.5">ENTER / EXIT</text>
            </g>
            {/* Arrow right */}
            <polygon points="126,518 140,522 126,526" fill="#f5e0b0" opacity="0.8" />

            {/* Compass */}
            <g transform="translate(740, 60)">
              <circle r="18" fill="#3a2010" opacity="0.7" />
              <text y="-5" textAnchor="middle" fill="#f5e0b0" fontSize="9" fontFamily="Georgia, serif">N</text>
              <text y="11" textAnchor="middle" fill="#f5e0b0" fontSize="7" fontFamily="Georgia, serif">S</text>
              <text x="-11" y="4" textAnchor="middle" fill="#f5e0b0" fontSize="7" fontFamily="Georgia, serif">W</text>
              <text x="11" y="4" textAnchor="middle" fill="#f5e0b0" fontSize="7" fontFamily="Georgia, serif">E</text>
              <polygon points="0,-11 2,-3 -2,-3" fill="#d4a847" />
            </g>

          </svg>

          {/* Booth spots */}
          {booths.map((booth) => {
            const isTaken = booth.status === "taken";
            const isSelected = selected?.id === booth.id;
            const isHovered = tooltip === booth.id;
            const isDeleting = organizerMode && organizerTab === "booths" && deleteMode;

            return (
              <div
                key={booth.id}
                onClick={(e) => handleSelect(booth, e)}
                onMouseEnter={() => setTooltip(booth.id)}
                onMouseLeave={() => setTooltip(null)}
                style={{
                  position: "absolute",
                  left: `${booth.x}%`,
                  top: `${booth.y}%`,
                  transform: `translate(-50%, -50%)${isSelected ? " scale(1.18)" : isHovered && !isTaken ? " scale(1.08)" : ""}`,
                  width: isDeleting ? 40 : 34,
                  height: isDeleting ? 40 : 34,
                  borderRadius: 7,
                  background: isDeleting
                    ? (isHovered ? "#ff2a2a" : "#e07070")
                    : isTaken ? "#e07070"
                    : isSelected ? "#d4a847"
                    : "#5cb87a",
                  border: isDeleting
                    ? `2.5px solid ${isHovered ? "#ff0000" : "#c05050"}`
                    : isSelected ? "2.5px solid #b08020"
                    : isTaken ? "2px solid #b05050"
                    : "2px solid #3a8a52",
                  cursor: isDeleting ? "pointer" : isTaken ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: isDeleting
                    ? (isHovered ? "0 0 0 4px rgba(255,0,0,0.3), 0 4px 12px rgba(255,0,0,0.4)" : "0 0 8px rgba(224,112,112,0.4)")
                    : isSelected
                    ? "0 0 0 3px rgba(212,168,71,0.4), 0 4px 12px rgba(0,0,0,0.2)"
                    : "0 2px 6px rgba(0,0,0,0.18)",
                  transition: "all 0.15s ease",
                  zIndex: isSelected ? 20 : isHovered ? 15 : 10,
                }}
              >
                <span style={{
                  fontSize: isDeleting ? 15 : 10,
                  fontWeight: 800,
                  color: isTaken ? "#fff" : isSelected ? "#3a2010" : "#fff",
                  fontFamily: "'Courier New', monospace",
                  lineHeight: 1,
                  userSelect: "none",
                }}>
                  {isDeleting ? "✕" : booth.id}
                </span>

                {/* Price editor dropdown (organizer pricing tab) */}
                {organizerMode && organizerTab === "pricing" && editingBooth === booth.id && (
                  <div onClick={e => e.stopPropagation()} style={s.priceDropdown}>
                    <div style={s.priceDropdownTitle}>BOOTH #{booth.id}</div>
                    {[{ label: "Standard — $45", value: 45 }, { label: "Premium — $75", value: 75 }, { label: "VIP — $100", value: 100 }].map(opt => (
                      <div key={opt.value}
                        onClick={() => handlePriceChange(booth.id, opt.value)}
                        style={{
                          ...s.priceOption,
                          background: booth.price === opt.value ? "#d4a847" : "transparent",
                          color: booth.price === opt.value ? "#3a2010" : "#f5e6c8",
                        }}
                      >
                        {opt.label}{booth.price === opt.value && " ✓"}
                      </div>
                    ))}
                    <div style={{ borderTop: "1px solid rgba(212,168,71,0.2)", marginTop: 6, paddingTop: 6 }}>
                      <div style={{ fontSize: 9, color: "#8a7060", fontFamily: "'Courier New', monospace", marginBottom: 4 }}>CUSTOM</div>
                      <div style={{ display: "flex", gap: 4 }}>
                        <input type="number" placeholder="$" defaultValue={booth.price}
                          style={{ width: 60, padding: "3px 6px", borderRadius: 4, border: "1px solid #d4a847", background: "#2a1a08", color: "#f5e6c8", fontSize: 11, fontFamily: "'Courier New', monospace" }}
                          onKeyDown={e => { if (e.key === "Enter") { handleCustomPrice(booth.id, e.target.value); setEditingBooth(null); }}}
                        />
                        <button style={{ padding: "3px 8px", borderRadius: 4, background: "#d4a847", border: "none", cursor: "pointer", fontSize: 10, fontWeight: 700, color: "#3a2010" }}
                          onClick={e => { handleCustomPrice(booth.id, e.target.previousSibling.value); setEditingBooth(null); }}
                        >Set</button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tooltip — vendor view */}
                {!organizerMode && isHovered && !isTaken && (
                  <div style={s.tooltip}>
                    Booth #{booth.id} · 10×10ft · ${booth.price}
                    <div style={s.tooltipArrow} />
                  </div>
                )}
                {!organizerMode && isHovered && isTaken && (
                  <div style={{ ...s.tooltip, background: "#3a0a0a", border: "1px solid #e07070", color: "#ffaaaa" }}>
                    Booth #{booth.id} · Reserved
                    <div style={{ ...s.tooltipArrow, borderTopColor: "#e07070" }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div style={s.legend}>
        {[
          { bg: "#5cb87a", border: "#3a8a52", label: "Available" },
          { bg: "#e07070", border: "#b05050", label: "Reserved" },
          { bg: "#d4a847", border: "#b08020", label: "Your Selection" },
        ].map(({ bg, border, label }) => (
          <div key={label} style={s.legendItem}>
            <div style={{ width: 14, height: 14, borderRadius: 3, background: bg, border: `2px solid ${border}` }} />
            <span>{label}</span>
          </div>
        ))}
        <div style={{ ...s.legendItem, marginLeft: "auto" }}>
          <span style={{ fontFamily: "'Courier New', monospace", fontSize: 11, color: "#8a7060" }}>All booths 10×10 ft</span>
        </div>
      </div>

      {/* Selection / Organizer Panel */}
      {organizerMode ? (
        <div style={{ ...s.panel, opacity: 1 }}>
          <div>
            <div style={s.panelTitle}>⚙️ Organizer Pricing Summary</div>
            <div style={s.panelSub}>Click any booth to adjust its price</div>
          </div>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {[45, 75, 100].map(price => {
              const count = booths.filter(b => b.price === price && b.status === "available").length;
              if (!count) return null;
              return (
                <div key={price} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#d4a847" }}>{count}</div>
                  <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#8a7060" }}>@ ${price}</div>
                </div>
              );
            })}
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#5cb87a" }}>
                ${booths.filter(b => b.status === "available").reduce((s, b) => s + b.price, 0).toLocaleString()}
              </div>
              <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#8a7060" }}>Max Revenue</div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{
          ...s.panel,
          opacity: selected ? 1 : 0.45,
          transform: selected ? "translateY(0)" : "translateY(6px)",
          transition: "all 0.3s ease",
          pointerEvents: selected ? "all" : "none",
        }}>
          {selected ? (
            <>
              <div>
                <div style={s.panelTitle}>Booth #{selected.id} Selected</div>
                <div style={s.panelSub}>10×10 ft · Rosebud Retro · 40 W Chesapeake Ave</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <span style={s.panelPrice}>${selected.price}</span>
                <button style={{ ...s.confirmBtn, opacity: animating ? 0.7 : 1 }} onClick={handleConfirm} disabled={animating}>
                  {animating ? "Booking..." : "Reserve Booth →"}
                </button>
              </div>
            </>
          ) : (
            <p style={{ ...s.panelSub, margin: 0, width: "100%", textAlign: "center" }}>
              Tap an available booth on the map to select it
            </p>
          )}
        </div>
      )}
    </div>
  );
}

const s = {
  page: {
    fontFamily: "'Georgia', 'Times New Roman', serif",
    background: "linear-gradient(150deg, #f5efe6 0%, #ede4d6 100%)",
    minHeight: "100vh",
    padding: "28px 20px 40px",
    color: "#3a2010",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
    marginBottom: 20, flexWrap: "wrap", gap: 16, maxWidth: 780, margin: "0 auto 20px",
  },
  eyebrow: {
    fontSize: 11, fontFamily: "'Courier New', monospace", color: "#9a6a40",
    letterSpacing: 2, textTransform: "uppercase", marginBottom: 4,
  },
  title: { fontSize: 36, fontWeight: 700, margin: "0 0 4px", color: "#2a1008", letterSpacing: -0.5 },
  address: { fontSize: 12, fontFamily: "'Courier New', monospace", color: "#7a5a40", margin: "0 0 2px" },
  hours: { fontSize: 12, fontFamily: "'Courier New', monospace", color: "#9a6a40", margin: 0 },
  stats: { display: "flex", gap: 10, flexWrap: "wrap" },
  statBox: {
    background: "rgba(255,255,255,0.7)", borderRadius: 10, padding: "10px 16px",
    display: "flex", alignItems: "center", gap: 8, border: "1px solid rgba(90,60,30,0.15)",
    boxShadow: "0 2px 8px rgba(90,60,30,0.06)",
  },
  statDot: { width: 10, height: 10, borderRadius: "50%", flexShrink: 0 },
  statNum: { fontSize: 18, fontWeight: 700, color: "#2a1008", lineHeight: 1 },
  statLabel: { fontSize: 9, fontFamily: "'Courier New', monospace", color: "#9a7a60", textTransform: "uppercase", letterSpacing: 0.8, marginTop: 2 },
  orgPanel: {
    background: "rgba(90,60,30,0.06)", border: "1px solid rgba(90,60,30,0.18)",
    borderRadius: 10, padding: "12px 16px",
  },
  orgHint: { fontSize: 11, fontFamily: "'Courier New', monospace", color: "#9a7a60", margin: 0 },
  mapSection: { marginBottom: 12, maxWidth: 780, margin: "0 auto 12px" },
  mapWrapper: {
    position: "relative", width: "100%", borderRadius: 14, overflow: "hidden",
    boxShadow: "0 6px 32px rgba(90,60,30,0.18)", border: "2px solid rgba(90,60,30,0.15)",
    cursor: "default",
  },
  svg: { width: "100%", height: "auto", display: "block" },
  priceDropdown: {
    position: "absolute", bottom: "calc(100% + 8px)", left: "50%",
    transform: "translateX(-50%)", background: "#2a1a08", border: "1.5px solid #d4a847",
    borderRadius: 10, padding: "10px 12px", zIndex: 50, minWidth: 165,
    boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
  },
  priceDropdownTitle: {
    fontSize: 9, color: "#d4a847", fontFamily: "'Courier New', monospace",
    marginBottom: 6, letterSpacing: 1,
  },
  priceOption: {
    padding: "5px 8px", borderRadius: 5, cursor: "pointer", fontSize: 11,
    fontFamily: "'Courier New', monospace", marginBottom: 2,
  },
  tooltip: {
    position: "absolute", bottom: "calc(100% + 8px)", left: "50%",
    transform: "translateX(-50%)", background: "#2a1a08", color: "#f5e6c8",
    padding: "5px 10px", borderRadius: 7, fontSize: 10,
    fontFamily: "'Courier New', monospace", whiteSpace: "nowrap",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)", border: "1px solid #d4a847",
    zIndex: 30, pointerEvents: "none",
  },
  tooltipArrow: {
    position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)",
    borderLeft: "5px solid transparent", borderRight: "5px solid transparent",
    borderTop: "5px solid #d4a847",
  },
  legend: {
    display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap",
    maxWidth: 780, margin: "0 auto 12px", padding: "0 2px",
  },
  legendItem: {
    display: "flex", alignItems: "center", gap: 7, fontSize: 12,
    fontFamily: "'Courier New', monospace", color: "#7a5a40",
  },
  panel: {
    background: "#2a1a08", borderRadius: 12, padding: "16px 24px",
    display: "flex", justifyContent: "space-between", alignItems: "center",
    maxWidth: 780, margin: "0 auto", gap: 16, flexWrap: "wrap",
    boxShadow: "0 4px 20px rgba(90,60,30,0.2)",
  },
  panelTitle: { fontSize: 18, fontWeight: 700, color: "#f5e6c8" },
  panelSub: { fontSize: 11, fontFamily: "'Courier New', monospace", color: "#8a7060", marginTop: 3 },
  panelPrice: { fontSize: 26, fontWeight: 700, color: "#d4a847" },
  confirmBtn: {
    background: "#d4a847", color: "#2a1a08", border: "none", borderRadius: 9,
    padding: "11px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer",
    fontFamily: "'Georgia', serif", whiteSpace: "nowrap",
  },
  successCard: {
    background: "#fff", borderRadius: 18, padding: "44px 50px", textAlign: "center",
    maxWidth: 400, margin: "80px auto", boxShadow: "0 8px 40px rgba(90,60,30,0.15)",
    border: "1.5px solid rgba(90,60,30,0.12)",
  },
  successIcon: { fontSize: 48, marginBottom: 14 },
  successTitle: { fontSize: 30, fontWeight: 700, color: "#2a1008", margin: "0 0 6px" },
  successSub: { fontSize: 12, fontFamily: "'Courier New', monospace", color: "#9a7a60", marginBottom: 24 },
  successBadge: {
    display: "inline-block", background: "#5cb87a", color: "#fff",
    padding: "7px 22px", borderRadius: 8, fontWeight: 700, fontSize: 18, marginBottom: 10,
  },
  successPrice: { fontSize: 32, fontWeight: 700, color: "#d4a847", marginBottom: 16 },
  successAddr: { fontSize: 11, fontFamily: "'Courier New', monospace", color: "#9a7a60", marginBottom: 4 },
  successEmail: { fontSize: 11, fontFamily: "'Courier New', monospace", color: "#5cb87a", marginBottom: 24 },
  backBtn: {
    background: "transparent", border: "1.5px solid rgba(90,60,30,0.3)", borderRadius: 9,
    padding: "9px 20px", cursor: "pointer", fontSize: 13, color: "#7a5a40", fontFamily: "'Georgia', serif",
  },
};
