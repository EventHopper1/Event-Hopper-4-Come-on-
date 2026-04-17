import { useState } from "react";

const C = {
  yellow: "#F9D923", blue: "#2E8BC0", dark: "#1a1a2e",
  gray: "#6b7280", green: "#27ae60", darkGreen: "#1e8449",
  red: "#e55555", orange: "#f97316", purple: "#a855f7",
  bg: "#0f1117", surface: "#1a1d2e", border: "rgba(255,255,255,0.08)",
};

// ═══════════════════════════════════════════════════════════════════
// CONFIG FILES
// ═══════════════════════════════════════════════════════════════════

const CONFIGS = {

  vercel_json: `// vercel.json — place in project root
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    },
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}`,

  vite_config: `// vite.config.js — update your existing file
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    sourcemap: false,       // Disable in production
    minify: "terser",
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"],
          stripe: ["@stripe/stripe-js", "@stripe/react-stripe-js"],
          supabase: ["@supabase/supabase-js"],
        },
      },
    },
  },
  server: {
    port: 3000,
  },
});`,

  env_frontend: `# .env.production — Vercel environment variables
# Add these in: Vercel Dashboard → Project → Settings → Environment Variables

VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...

# Your Railway backend URL (set after Railway deploy)
VITE_API_URL=https://eventhopper-api.railway.app

# Your production domain
VITE_APP_URL=https://www.eventhopper.com`,

  env_backend: `# Railway environment variables
# Add these in: Railway Dashboard → Service → Variables

# Supabase
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Resend (email)
RESEND_API_KEY=re_...

# App
CLIENT_URL=https://www.eventhopper.com
PORT=8080
NODE_ENV=production`,

  dockerfile: `# Dockerfile — place in backend/ folder (same folder as server.js)
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy source files
COPY . .

# Expose port Railway will use
EXPOSE 8080

# Health check — Railway uses this to confirm service is running
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \\
  CMD node -e "require('http').get('http://localhost:8080/health', r => r.statusCode === 200 ? process.exit(0) : process.exit(1))"

# Start the server
CMD ["node", "server.js"]`,

  railway_json: `// railway.json — place in backend/ folder
{
  "build": {
    "builder": "DOCKERFILE",
    "dockerfilePath": "./Dockerfile"
  },
  "deploy": {
    "startCommand": "node server.js",
    "healthcheckPath": "/health",
    "healthcheckTimeout": 30,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 3
  }
}`,

  server_updates: `// Add these to your existing server.js

// ── Health check endpoint (Railway uses this) ─────────────────────
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "Event Hopper API",
    version: process.env.npm_package_version || "1.0.0",
  });
});

// ── CORS — allow your Vercel domain ──────────────────────────────
import cors from "cors";

app.use(cors({
  origin: [
    "https://www.eventhopper.com",
    "https://eventhopper.com",
    "https://eventhopper.vercel.app",
    process.env.NODE_ENV === "development" && "http://localhost:3000",
  ].filter(Boolean),
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));

// ── PORT — Railway sets this automatically ────────────────────────
const PORT = process.env.PORT || 8080;
app.listen(PORT, "0.0.0.0", () => {
  console.log(\`🦗 Event Hopper API running on port \${PORT}\`);
  console.log(\`   Environment: \${process.env.NODE_ENV || "development"}\`);
});`,

  package_json: `// backend/package.json — make sure these are present
{
  "name": "eventhopper-api",
  "version": "1.0.0",
  "main": "server.js",
  "engines": {
    "node": ">=20.0.0"
  },
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "stripe": "^14.0.0",
    "@supabase/supabase-js": "^2.38.0",
    "resend": "^2.0.0",
    "dotenv": "^16.3.1",
    "qrcode": "^1.5.3"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}`,

  gitignore: `# .gitignore — CRITICAL — never commit these
.env
.env.local
.env.production
.env.development

# Dependencies
node_modules/
backend/node_modules/

# Build output
dist/
build/

# Logs
*.log
npm-debug.log*

# OS files
.DS_Store
Thumbs.db

# Editor
.vscode/
.idea/

# Stripe
.stripe/`,
};

// ═══════════════════════════════════════════════════════════════════
// DEPLOY STEPS
// ═══════════════════════════════════════════════════════════════════

const VERCEL_STEPS = [
  {
    n: 1, icon: "📁", title: "Push code to GitHub",
    detail: "Create a GitHub repo and push your frontend code\n\ngit init\ngit add .\ngit commit -m 'Initial Event Hopper commit'\ngit remote add origin https://github.com/yourusername/eventhopper.git\ngit push -u origin main",
    color: C.blue,
  },
  {
    n: 2, icon: "🌐", title: "Import project to Vercel",
    detail: "Go to vercel.com → New Project → Import Git Repository\nSelect your GitHub repo → Vercel auto-detects Vite\nFramework: Vite ✓  Build: npm run build ✓  Output: dist ✓",
    color: C.blue,
  },
  {
    n: 3, icon: "📝", title: "Add environment variables",
    detail: "Vercel Dashboard → Project → Settings → Environment Variables\nAdd all VITE_ variables from the .env.production file above\nSet scope to: Production + Preview + Development",
    color: C.yellow,
  },
  {
    n: 4, icon: "🚀", title: "Deploy",
    detail: "Click Deploy — Vercel builds and deploys automatically\nYou get a URL like: https://eventhopper.vercel.app\nEvery git push to main auto-deploys going forward",
    color: C.green,
  },
  {
    n: 5, icon: "🌍", title: "Add custom domain",
    detail: "Vercel Dashboard → Project → Settings → Domains\nAdd: eventhopper.com and www.eventhopper.com\nVercel gives you DNS records to add to your domain registrar\nSSL certificate auto-provisions — no setup needed",
    color: C.green,
  },
];

const RAILWAY_STEPS = [
  {
    n: 1, icon: "📁", title: "Prepare backend folder",
    detail: "Make sure your backend is in a /backend folder:\n\neventhopper/\n  ├── src/          ← frontend\n  ├── backend/\n  │   ├── server.js\n  │   ├── package.json\n  │   ├── Dockerfile\n  │   └── railway.json\n  └── vercel.json",
    color: C.orange,
  },
  {
    n: 2, icon: "🚂", title: "Create Railway project",
    detail: "Go to railway.app → New Project → Deploy from GitHub\nSelect your repo → Railway detects the /backend folder\nOr: Install Railway CLI → railway login → railway init",
    color: C.orange,
  },
  {
    n: 3, icon: "📝", title: "Add environment variables",
    detail: "Railway Dashboard → Service → Variables tab\nAdd all variables from the env_backend config above\nRailway auto-injects PORT — do not set it manually",
    color: C.yellow,
  },
  {
    n: 4, icon: "🔨", title: "Set root directory",
    detail: "Railway Dashboard → Service → Settings → Source\nSet Root Directory to: /backend\nBuild Command: npm install\nStart Command: node server.js",
    color: C.orange,
  },
  {
    n: 5, icon: "🚀", title: "Deploy",
    detail: "Railway auto-deploys from your GitHub repo\nYou get a URL like: https://eventhopper-api.railway.app\nCopy this URL → add as VITE_API_URL in Vercel env vars",
    color: C.green,
  },
  {
    n: 6, icon: "🔔", title: "Update Stripe webhook URL",
    detail: "Stripe Dashboard → Developers → Webhooks → Add endpoint\nURL: https://eventhopper-api.railway.app/api/webhooks/stripe\nCopy the signing secret → update STRIPE_WEBHOOK_SECRET in Railway",
    color: C.purple,
  },
];

const PRELAUNCH = [
  { category: "Database", icon: "🗄️", color: C.blue, items: [
    "Run DatabaseSchema SQL in Supabase SQL Editor",
    "Run rls_policies.sql in Supabase SQL Editor",
    "Verify tables created: users, events, booths, bookings, payments",
    "Create first admin user in Supabase Auth → set role = 'admin' in users table",
  ]},
  { category: "Auth", icon: "🔒", color: C.red, items: [
    "Supabase Dashboard → Auth → URL Configuration → add production URL",
    "Add redirect URL: https://www.eventhopper.com/auth/callback",
    "Enable email confirmations: Auth → Settings → Enable email confirmations",
    "Test organizer signup → verify pending approval flow works",
  ]},
  { category: "Payments", icon: "💳", color: "#6772e5", items: [
    "Stripe Dashboard → Enable live mode (not test mode)",
    "Replace test keys with live keys in both Vercel + Railway env vars",
    "Create live webhook endpoint pointing to Railway URL",
    "Enable Stripe Connect for organizer payouts",
    "Test with a real card for $1 then refund it",
  ]},
  { category: "Email", icon: "📧", color: C.yellow, items: [
    "Create Resend account → resend.com",
    "Verify your sending domain in Resend",
    "Add RESEND_API_KEY to Railway env vars",
    "Test vendor confirmation email fires after booking",
    "Test organizer notification email fires after booking",
  ]},
  { category: "Frontend", icon: "🖥️", color: C.green, items: [
    "Test full vendor flow: landing → event → map → checkout → confirmation",
    "Test organizer flow: signup → pending → approved → create event",
    "Test on mobile (iPhone + Android) — booth map especially",
    "Check all environment variables are set in Vercel",
    "Confirm VITE_API_URL points to Railway (not localhost)",
  ]},
  { category: "Security", icon: "🛡️", color: C.orange, items: [
    "Verify .gitignore includes .env files",
    "Confirm no API keys are hardcoded in any source file",
    "RLS policies active — test that vendors can't see other vendors' bookings",
    "Admin routes require admin role — test 403 for non-admins",
    "CORS only allows your production domain",
  ]},
];

const CLI_COMMANDS = `# ─── FRONTEND — Deploy to Vercel ──────────────────────────────────

# Option A: Connect GitHub (recommended — auto-deploys on push)
# 1. Push to GitHub
git add .
git commit -m "Ready for production"
git push origin main
# 2. Go to vercel.com → import repo → done

# Option B: Vercel CLI
npm install -g vercel
vercel login
vercel --prod


# ─── BACKEND — Deploy to Railway ───────────────────────────────────

# Option A: Connect GitHub (recommended)
# Go to railway.app → New Project → Deploy from GitHub → select repo

# Option B: Railway CLI
npm install -g @railway/cli
railway login
cd backend/
railway init
railway up


# ─── VERIFY BOTH ARE WORKING ───────────────────────────────────────

# Test backend health endpoint
curl https://eventhopper-api.railway.app/health
# Expected: {"status":"ok","timestamp":"...","service":"Event Hopper API"}

# Test CORS (from browser console on your Vercel domain)
fetch("https://eventhopper-api.railway.app/health")
  .then(r => r.json())
  .then(console.log)


# ─── AFTER DEPLOY — Update env vars ────────────────────────────────

# Once Railway gives you a URL, update Vercel:
# Vercel → Settings → Environment Variables → VITE_API_URL
# Set to: https://your-actual-railway-url.railway.app

# Redeploy Vercel to pick up the new env var:
vercel --prod
# Or just push a commit — auto-deploys`;

// ═══════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════

export default function DeploymentGuide() {
  const [tab, setTab] = useState("overview");
  const [activeConfig, setActiveConfig] = useState(null);
  const [copied, setCopied] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});

  const copy = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const toggleCheck = (key) => {
    setCheckedItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const totalChecks = Object.values(PRELAUNCH).flatMap(s => s.items).length;
  const doneChecks = Object.values(checkedItems).filter(Boolean).length;
  const pct = Math.round(doneChecks / totalChecks * 100);

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'Georgia', serif", color: "#f0f0f0" }}>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${C.dark}, #0a0d18)`, borderBottom: `3px solid ${C.yellow}`, padding: "20px 24px" }}>
        <div style={{ maxWidth: 940, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: C.yellow, border: `2.5px solid ${C.dark}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🦗</div>
            <div>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.yellow, letterSpacing: 2, textTransform: "uppercase" }}>Event Hopper · Launch</div>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: "#fff" }}>Deployment Guide</h1>
            </div>
            <div style={{ display: "flex", gap: 8, marginLeft: 6 }}>
              <span style={{ fontSize: 9, background: "rgba(0,0,0,0.4)", color: "#fff", padding: "3px 10px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700 }}>▲ Vercel</span>
              <span style={{ fontSize: 9, background: `${C.purple}30`, color: C.purple, padding: "3px 10px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, border: `1px solid ${C.purple}44` }}>🚂 Railway</span>
            </div>
          </div>
          <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0, lineHeight: 1.7 }}>
            Everything you need to go from local files to a live, production website. Frontend on Vercel, backend on Railway, database on Supabase.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 24px" }}>
        <div style={{ maxWidth: 940, margin: "0 auto", display: "flex", gap: 0, overflowX: "auto", scrollbarWidth: "none" }}>
          {[["overview","🗺️ Overview"],["vercel","▲ Vercel"],["railway","🚂 Railway"],["configs","📄 Config Files"],["cli","💻 CLI Commands"],["checklist","✅ Pre-Launch"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{ padding: "12px 16px", background: "transparent", border: "none", borderBottom: `3px solid ${tab === key ? C.yellow : "transparent"}`, color: tab === key ? C.yellow : C.gray, fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace", transition: "all 0.15s", whiteSpace: "nowrap" }}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 940, margin: "0 auto", padding: "24px 22px 60px" }}>

        {/* ── OVERVIEW TAB ── */}
        {tab === "overview" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Your production architecture</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 22px" }}>Three services, each doing what it does best</p>

            {/* Architecture diagram */}
            <div style={{ display: "flex", gap: 14, marginBottom: 24, flexWrap: "wrap" }}>
              {[
                { icon: "▲", name: "Vercel", role: "Frontend", desc: "Serves your React app globally via CDN. Auto-deploys on every git push. Free tier covers your needs for months.", color: "#fff", bg: "rgba(0,0,0,0.6)", detail: ["React + Vite app", "Global CDN (100+ edge locations)", "Auto SSL certificate", "Custom domain support", "Free: 100GB bandwidth/month"] },
                { icon: "🚂", name: "Railway", role: "Backend API", desc: "Runs your Node.js/Express server. Scales automatically. Includes PostgreSQL if you need it.", color: C.purple, bg: `${C.purple}15`, detail: ["Node.js + Express server", "Auto-scales on traffic", "Built-in logging + monitoring", "$5/month for hobby tier", "Deploy from GitHub in 2 min"] },
                { icon: "⚡", name: "Supabase", role: "Database + Auth", desc: "PostgreSQL database, authentication, real-time subscriptions, and row-level security.", color: C.green, bg: `${C.green}15`, detail: ["PostgreSQL database", "Built-in auth + sessions", "Real-time subscriptions", "Row Level Security (RLS)", "Free: 500MB, 50k auth users"] },
              ].map(({ icon, name, role, desc, color, bg, detail }) => (
                <div key={name} style={{ flex: "1 1 240px", background: bg, borderRadius: 14, padding: "20px", border: `1.5px solid ${color}33` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 9, background: `${color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, border: `1.5px solid ${color}44` }}>{icon}</div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif" }}>{name}</div>
                      <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color, textTransform: "uppercase", letterSpacing: 1 }}>{role}</div>
                    </div>
                  </div>
                  <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 12px", lineHeight: 1.6 }}>{desc}</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {detail.map(d => (
                      <div key={d} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 10, fontFamily: "'Courier New', monospace", color: "#9ca3af" }}>
                        <span style={{ color, fontSize: 8 }}>●</span>{d}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Request flow */}
            <div style={{ background: C.surface, borderRadius: 14, padding: "20px", border: `1px solid ${C.border}`, marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: C.yellow, margin: "0 0 16px", fontFamily: "'Georgia', serif" }}>🔄 How a vendor booking request flows</h3>
              <div style={{ display: "flex", alignItems: "center", gap: 0, flexWrap: "wrap" }}>
                {[
                  { label: "Vendor browser", icon: "👤", color: C.blue },
                  { label: "Vercel CDN", icon: "▲", color: "#fff" },
                  { label: "Railway API", icon: "🚂", color: C.purple },
                  { label: "Stripe", icon: "💳", color: "#6772e5" },
                  { label: "Supabase DB", icon: "⚡", color: C.green },
                ].map(({ label, icon, color }, i, arr) => (
                  <div key={label} style={{ display: "flex", alignItems: "center" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}18`, border: `2px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{icon}</div>
                      <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray, textAlign: "center", maxWidth: 60 }}>{label}</span>
                    </div>
                    {i < arr.length - 1 && <div style={{ width: 28, height: 2, background: `linear-gradient(90deg, ${color}66, ${arr[i+1].color}66)`, margin: "0 4px 20px" }} />}
                  </div>
                ))}
              </div>
            </div>

            {/* Cost estimate */}
            <div style={{ background: `${C.green}10`, border: `1.5px solid ${C.green}33`, borderRadius: 12, padding: "18px 20px" }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: C.green, margin: "0 0 12px", fontFamily: "'Georgia', serif" }}>💰 Monthly cost to run Event Hopper</h3>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {[
                  { service: "Vercel", cost: "Free", note: "Hobby plan covers any early-stage traffic" },
                  { service: "Railway", cost: "$5/mo", note: "Hobby plan — scales with usage" },
                  { service: "Supabase", cost: "Free", note: "Free tier: 500MB DB, 50k users" },
                  { service: "Stripe", cost: "2.9% + $0.30", note: "Per transaction — no monthly fee" },
                  { service: "Resend", cost: "Free", note: "Free: 3,000 emails/month" },
                  { service: "Domain", cost: "~$12/yr", note: "eventhopper.com via Namecheap/GoDaddy" },
                ].map(({ service, cost, note }) => (
                  <div key={service} style={{ background: "rgba(0,0,0,0.2)", borderRadius: 9, padding: "10px 14px", flex: "1 1 180px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace" }}>{service}</span>
                      <span style={{ fontSize: 12, fontWeight: 800, color: C.green, fontFamily: "'Courier New', monospace" }}>{cost}</span>
                    </div>
                    <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray }}>{note}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 12, fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray }}>
                <strong style={{ color: "#fff" }}>Total fixed cost to launch: ~$5–17/month.</strong> Stripe fees only apply when you're making money — so the platform is essentially free until you start processing payments.
              </div>
            </div>
          </div>
        )}

        {/* ── VERCEL TAB ── */}
        {tab === "vercel" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Deploy frontend to Vercel</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 20px" }}>Your React app, globally distributed. Takes about 10 minutes.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {VERCEL_STEPS.map(({ n, icon, title, detail, color }) => (
                <div key={n} style={{ background: C.surface, borderRadius: 12, padding: "16px 20px", border: `1.5px solid ${C.border}`, display: "flex", gap: 16 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0, border: `2px solid ${C.dark}` }}>{icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                      <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color, fontWeight: 800 }}>STEP {n}</span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif", marginBottom: 5 }}>{title}</div>
                    <pre style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{detail}</pre>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, background: `${C.blue}10`, border: `1.5px solid ${C.blue}33`, borderRadius: 10, padding: "13px 16px" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: C.blue, marginBottom: 4 }}>💡 Pro tip — Preview URLs</div>
              <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, lineHeight: 1.6 }}>
                Every PR and branch gets its own preview URL automatically. Share <code style={{ color: "#fff" }}>https://eventhopper-git-feature-branch.vercel.app</code> with your team for review before merging to main.
              </div>
            </div>
          </div>
        )}

        {/* ── RAILWAY TAB ── */}
        {tab === "railway" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Deploy backend to Railway</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 20px" }}>Your Node.js API server, auto-scaling. Takes about 15 minutes.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {RAILWAY_STEPS.map(({ n, icon, title, detail, color }) => (
                <div key={n} style={{ background: C.surface, borderRadius: 12, padding: "16px 20px", border: `1.5px solid ${C.border}`, display: "flex", gap: 16 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0, border: `2px solid ${C.dark}` }}>{icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                      <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color, fontWeight: 800 }}>STEP {n}</span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif", marginBottom: 5 }}>{title}</div>
                    <pre style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{detail}</pre>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, background: `${C.orange}10`, border: `1.5px solid ${C.orange}33`, borderRadius: 10, padding: "13px 16px" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: C.orange, marginBottom: 4 }}>⚠️ Important — set VITE_API_URL after Railway deploys</div>
              <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, lineHeight: 1.6 }}>
                Railway gives you a URL after first deploy (like <code style={{ color: "#fff" }}>eventhopper-api.railway.app</code>). Copy it and set it as <code style={{ color: C.yellow }}>VITE_API_URL</code> in your Vercel environment variables. Then redeploy Vercel to pick it up.
              </div>
            </div>
          </div>
        )}

        {/* ── CONFIGS TAB ── */}
        {tab === "configs" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Config files — copy into your project</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 20px" }}>Click any file to see its contents</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { key: "vercel_json", icon: "▲", title: "vercel.json", path: "Place in project root", desc: "Vercel config — routing, caching, security headers", badge: "Vercel", color: "#fff" },
                { key: "vite_config", icon: "⚡", title: "vite.config.js", path: "Replace existing file", desc: "Production build optimizations + code splitting", badge: "Frontend", color: C.yellow },
                { key: "env_frontend", icon: "🔑", title: ".env.production", path: "Add to Vercel Dashboard → Settings → Env Vars", desc: "Frontend environment variables — VITE_ prefix", badge: "Vercel", color: C.blue },
                { key: "env_backend", icon: "🔐", title: "Railway env vars", path: "Add in Railway Dashboard → Variables", desc: "Backend environment variables — never commit these", badge: "Railway", color: C.orange },
                { key: "dockerfile", icon: "🐳", title: "Dockerfile", path: "Place in backend/ folder", desc: "Containerizes your Node.js server for Railway", badge: "Railway", color: C.purple },
                { key: "railway_json", icon: "🚂", title: "railway.json", path: "Place in backend/ folder", desc: "Railway deployment config — health checks + restart policy", badge: "Railway", color: C.purple },
                { key: "server_updates", icon: "⚙️", title: "server.js updates", path: "Add to your existing server.js", desc: "Health check endpoint + CORS config for production", badge: "Backend", color: C.orange },
                { key: "package_json", icon: "📦", title: "backend/package.json", path: "backend/package.json", desc: "All required dependencies + node engine requirement", badge: "Backend", color: C.green },
                { key: "gitignore", icon: "🙈", title: ".gitignore", path: "Project root — CRITICAL", desc: "Never commit .env files or node_modules", badge: "Critical", color: C.red },
              ].map(file => {
                const isOpen = activeConfig === file.key;
                const code = CONFIGS[file.key];
                return (
                  <div key={file.key} style={{ background: C.surface, borderRadius: 12, border: `1.5px solid ${isOpen ? file.color : C.border}`, overflow: "hidden", transition: "border 0.2s", boxShadow: isOpen ? `0 0 0 3px ${file.color}12` : "none" }}>
                    <div onClick={() => setActiveConfig(isOpen ? null : file.key)}
                      style={{ padding: "13px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", background: isOpen ? `${file.color}08` : "transparent", flexWrap: "wrap", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{ fontSize: 18 }}>{file.icon}</span>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                            <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace" }}>{file.title}</span>
                            <span style={{ fontSize: 9, background: `${file.color}20`, color: file.color, padding: "2px 8px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700 }}>{file.badge}</span>
                          </div>
                          <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>📁 {file.path}</span>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>{file.desc}</span>
                        <span style={{ color: C.gray, fontSize: 14, transform: isOpen ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.2s" }}>▼</span>
                      </div>
                    </div>
                    {isOpen && (
                      <div style={{ borderTop: `1px solid ${C.border}`, padding: "14px 16px" }}>
                        <div style={{ position: "relative" }}>
                          <button onClick={() => copy(file.key, code)}
                            style={{ position: "absolute", top: 10, right: 10, zIndex: 10, background: copied === file.key ? `${C.green}20` : "rgba(255,255,255,0.08)", border: `1px solid ${copied === file.key ? C.green : "rgba(255,255,255,0.1)"}`, borderRadius: 7, padding: "5px 12px", fontSize: 10, cursor: "pointer", fontFamily: "'Courier New', monospace", color: copied === file.key ? C.green : "#9ca3af", fontWeight: 700 }}>
                            {copied === file.key ? "✓ Copied!" : "Copy"}
                          </button>
                          <pre style={{ background: "#0d1117", borderRadius: 9, padding: "14px", paddingRight: 80, fontSize: 10, fontFamily: "'Courier New', monospace", color: "#e2e8f0", margin: 0, lineHeight: 1.75, border: `1px solid ${C.border}`, whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: 380, overflowY: "auto" }}>
                            {code.split("\n").map((line, i) => {
                              let color = "#e2e8f0";
                              if (line.trim().startsWith("//") || line.trim().startsWith("#")) color = "#4b5563";
                              else if (line.includes("FROM ") || line.includes("RUN ") || line.includes("CMD ") || line.includes("COPY ") || line.includes("EXPOSE ")) color = C.blue;
                              else if (line.includes("\"") && line.includes(":")) color = "#a5b4c8";
                              else if (line.includes("VITE_") || line.includes("STRIPE_") || line.includes("SUPABASE_")) color = C.yellow;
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

        {/* ── CLI TAB ── */}
        {tab === "cli" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>CLI commands — everything you need</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Copy and paste these in your terminal to deploy</p>
            <div style={{ position: "relative" }}>
              <button onClick={() => copy("cli", CLI_COMMANDS)}
                style={{ position: "absolute", top: 14, right: 14, zIndex: 10, background: copied === "cli" ? `${C.green}20` : "rgba(255,255,255,0.08)", border: `1px solid ${copied === "cli" ? C.green : "rgba(255,255,255,0.12)"}`, borderRadius: 7, padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Courier New', monospace", color: copied === "cli" ? C.green : "#9ca3af", fontWeight: 700 }}>
                {copied === "cli" ? "✓ Copied!" : "Copy All"}
              </button>
              <pre style={{ background: "#0d1117", borderRadius: 12, padding: "20px", fontSize: 11, fontFamily: "'Courier New', monospace", color: "#e2e8f0", lineHeight: 1.85, border: `1px solid ${C.border}`, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                {CLI_COMMANDS.split("\n").map((line, i) => {
                  let color = "#e2e8f0";
                  if (line.trim().startsWith("#")) color = "#4b5563";
                  else if (line.trim().startsWith("git ")) color = C.orange;
                  else if (line.trim().startsWith("npm ") || line.trim().startsWith("vercel") || line.trim().startsWith("railway")) color = C.green;
                  else if (line.trim().startsWith("curl") || line.trim().startsWith("fetch")) color = C.blue;
                  return <span key={i} style={{ color }}>{line}{"\n"}</span>;
                })}
              </pre>
            </div>
          </div>
        )}

        {/* ── CHECKLIST TAB ── */}
        {tab === "checklist" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6, flexWrap: "wrap", gap: 10 }}>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 4px" }}>Pre-launch checklist</h2>
                <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0 }}>Check everything off before going live</p>
              </div>
              <div style={{ background: C.surface, borderRadius: 10, padding: "10px 16px", border: `1px solid ${C.border}`, textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: pct === 100 ? C.green : C.yellow, fontFamily: "'Courier New', monospace" }}>{pct}%</div>
                <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray }}>{doneChecks}/{totalChecks} done</div>
              </div>
            </div>

            {/* Progress bar */}
            <div style={{ height: 6, background: "rgba(255,255,255,0.07)", borderRadius: 10, marginBottom: 20, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${pct}%`, background: pct === 100 ? C.green : C.yellow, borderRadius: 10, transition: "width 0.3s" }} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {PRELAUNCH.map(section => (
                <div key={section.category} style={{ background: C.surface, borderRadius: 12, overflow: "hidden", border: `1.5px solid ${C.border}` }}>
                  <div style={{ padding: "12px 18px", background: `${section.color}12`, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 20 }}>{section.icon}</span>
                    <span style={{ fontSize: 14, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif" }}>{section.category}</span>
                    <span style={{ fontSize: 9, background: `${section.color}20`, color: section.color, padding: "2px 8px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, marginLeft: "auto" }}>
                      {section.items.filter((_, i) => checkedItems[`${section.category}-${i}`]).length}/{section.items.length}
                    </span>
                  </div>
                  <div style={{ padding: "8px 0" }}>
                    {section.items.map((item, i) => {
                      const key = `${section.category}-${i}`;
                      const checked = checkedItems[key];
                      return (
                        <div key={i} onClick={() => toggleCheck(key)}
                          style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 18px", cursor: "pointer", background: checked ? `${section.color}08` : "transparent", transition: "background 0.15s", borderBottom: i < section.items.length - 1 ? `1px solid rgba(255,255,255,0.03)` : "none" }}>
                          <div style={{ width: 18, height: 18, borderRadius: 5, border: `2px solid ${checked ? section.color : "rgba(255,255,255,0.15)"}`, background: checked ? section.color : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.15s" }}>
                            {checked && <span style={{ fontSize: 11, color: "#fff", fontWeight: 800 }}>✓</span>}
                          </div>
                          <span style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: checked ? "#6b7280" : "#e2e8f0", textDecoration: checked ? "line-through" : "none", lineHeight: 1.5 }}>{item}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {pct === 100 && (
              <div style={{ marginTop: 20, background: `${C.green}15`, border: `2.5px solid ${C.green}`, borderRadius: 14, padding: "24px", textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>🚀</div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: C.green, margin: "0 0 8px", fontFamily: "'Georgia', serif" }}>You're ready to launch!</h3>
                <p style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0, lineHeight: 1.7 }}>
                  Every box is checked. Push to GitHub, Vercel deploys automatically, and Event Hopper is live.
                </p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
