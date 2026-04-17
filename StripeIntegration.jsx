import { useState, useEffect, useRef } from "react";

// ═══════════════════════════════════════════════════════════════════
// EVENT HOPPER — STRIPE REAL PAYMENTS INTEGRATION
// ═══════════════════════════════════════════════════════════════════
//
// SETUP:
//   npm install @stripe/stripe-js @stripe/react-stripe-js
//
// ENV VARIABLES:
//   VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...   (frontend)
//   STRIPE_SECRET_KEY=sk_live_...             (backend only)
//   STRIPE_WEBHOOK_SECRET=whsec_...           (backend only)
//
// FILES IN THIS MODULE:
//   1. stripeClient.js          — Stripe.js singleton
//   2. CheckoutForm.jsx         — Real Stripe Elements card form
//   3. useStripePayment.js      — Payment flow hook
//   4. stripe_backend.js        — Server routes (add to server.js)
//   5. stripe_webhooks.js       — Webhook handler
//   6. StripeConnect.jsx        — Organizer payout setup
//
// ═══════════════════════════════════════════════════════════════════

const C = {
  yellow: "#F9D923", blue: "#2E8BC0", pink: "#F4A7B9",
  dark: "#1a1a2e", gray: "#6b7280", green: "#27ae60",
  darkGreen: "#1e8449", red: "#e55555", orange: "#f97316",
  offWhite: "#FFF8E7", surface: "#1a1d2e",
  border: "rgba(255,255,255,0.08)", bg: "#0f1117",
};

// ═══════════════════════════════════════════════════════════════════
// FILE 1 — stripeClient.js
// ═══════════════════════════════════════════════════════════════════
const STRIPE_CLIENT_CODE = `// src/lib/stripeClient.js
import { loadStripe } from "@stripe/stripe-js";

// Singleton — Stripe.js loads once and is reused
export const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);`;

// ═══════════════════════════════════════════════════════════════════
// FILE 2 — CheckoutForm.jsx (Real Stripe Elements)
// ═══════════════════════════════════════════════════════════════════
const CHECKOUT_FORM_CODE = `// src/components/CheckoutForm.jsx
import { useState } from "react";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";

// Stripe CardElement styles — matches Event Hopper brand
const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: "14px",
      fontFamily: "'Courier New', monospace",
      color: "#1a1a2e",
      "::placeholder": { color: "#9ca3af" },
      iconColor: "#2E8BC0",
    },
    invalid: {
      color: "#e55555",
      iconColor: "#e55555",
    },
  },
  hidePostalCode: false,
};

export function CheckoutForm({ clientSecret, onSuccess, onError, amount }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [cardError, setCardError] = useState(null);
  const [cardComplete, setCardComplete] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !cardComplete) return;

    setProcessing(true);
    setCardError(null);

    const cardElement = elements.getElement(CardElement);

    // Confirm the payment with Stripe
    const { error, paymentIntent } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: e.target.cardName?.value || "Vendor",
          },
        },
      }
    );

    if (error) {
      // Card declined, insufficient funds, etc.
      setCardError(
        error.code === "card_declined"     ? "Your card was declined. Please try a different card." :
        error.code === "insufficient_funds"? "Insufficient funds. Please try a different card." :
        error.code === "expired_card"      ? "Your card has expired. Please use a different card." :
        error.code === "incorrect_cvc"     ? "Incorrect CVC code. Please check and try again." :
        error.message || "Payment failed. Please try again."
      );
      onError?.(error);
    } else if (paymentIntent.status === "succeeded") {
      onSuccess?.(paymentIntent);
    }

    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle}>Cardholder Name</label>
        <input name="cardName" placeholder="Jane Smith"
          style={inputStyle} required />
      </div>

      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle}>Card Details</label>
        <div style={cardBoxStyle}>
          <CardElement
            options={CARD_ELEMENT_OPTIONS}
            onChange={e => {
              setCardComplete(e.complete);
              setCardError(e.error?.message || null);
            }}
          />
        </div>
      </div>

      {cardError && (
        <div style={errorStyle}>⚠️ {cardError}</div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16 }}>
        <span>🔒</span>
        <span style={{ fontSize: 10, fontFamily: "monospace", color: "#9ca3af" }}>
          Payments secured by Stripe · 256-bit SSL · PCI DSS compliant
        </span>
      </div>

      <button type="submit"
        disabled={!stripe || !cardComplete || processing}
        style={{
          width: "100%", padding: "14px",
          background: cardComplete && !processing ? "#2E8BC0" : "rgba(0,0,0,0.07)",
          color: cardComplete && !processing ? "#fff" : "#9ca3af",
          border: \`2.5px solid \${cardComplete && !processing ? "#1a1a2e" : "rgba(0,0,0,0.1)"}\`,
          borderRadius: 10, fontSize: 15, fontWeight: 800,
          cursor: cardComplete && !processing ? "pointer" : "not-allowed",
          fontFamily: "'Georgia', serif",
          boxShadow: cardComplete && !processing ? "3px 3px 0 #1a1a2e" : "none",
        }}>
        {processing ? "Processing..." : \`Complete Booking · $\${amount}\`}
      </button>
    </form>
  );
}

// Styles
const labelStyle = {
  fontSize: 11, fontWeight: 800, fontFamily: "monospace",
  color: "#1a1a2e", display: "block", marginBottom: 5,
};
const inputStyle = {
  width: "100%", padding: "11px 14px", borderRadius: 9,
  border: "2px solid rgba(0,0,0,0.12)", fontSize: 13,
  fontFamily: "monospace", outline: "none", boxSizing: "border-box",
};
const cardBoxStyle = {
  border: "2px solid rgba(0,0,0,0.12)", borderRadius: 9,
  padding: "13px 14px", background: "#fff",
};
const errorStyle = {
  background: "#fff5f5", border: "1.5px solid #e55555",
  borderRadius: 8, padding: "9px 12px", marginBottom: 14,
  fontSize: 12, fontFamily: "monospace", color: "#e55555",
};`;

// ═══════════════════════════════════════════════════════════════════
// FILE 3 — useStripePayment.js
// ═══════════════════════════════════════════════════════════════════
const PAYMENT_HOOK_CODE = `// src/hooks/useStripePayment.js
import { useState, useEffect } from "react";
import { findOrCreateGuestVendor } from "../lib/authService";

const API = import.meta.env.VITE_API_URL;

export function useStripePayment({ event, selected, vendorForm }) {
  const [stage, setStage] = useState("idle");
  // idle | locking | locked | creating_intent | ready | processing | success | error
  const [clientSecret, setClientSecret] = useState(null);
  const [bookingId, setBookingId] = useState(null);
  const [vendorId, setVendorId] = useState(null);
  const [lockedUntil, setLockedUntil] = useState(null);
  const [fees, setFees] = useState(null);
  const [error, setError] = useState(null);
  const [booking, setBooking] = useState(null);

  // Step 1 — find/create vendor + lock booth + create payment intent
  async function initializePayment() {
    setStage("locking");
    setError(null);

    try {
      // 1a. Find or create guest vendor from checkout form
      const vendorResult = await findOrCreateGuestVendor({
        email: vendorForm.email,
        fullName: vendorForm.name,
        businessName: vendorForm.business,
        phone: vendorForm.phone,
        whatTheySell: vendorForm.selling,
      });
      setVendorId(vendorResult.vendorId);

      // 1b. Lock the booth for 10 minutes
      const lockRes = await fetch(\`\${API}/api/bookings/lock\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boothId: selected.dbId,
          vendorId: vendorResult.vendorId,
        }),
      });
      const lockData = await lockRes.json();
      if (!lockRes.ok) throw new Error(lockData.error);
      setLockedUntil(lockData.lockedUntil);
      setStage("locked");

      // 1c. Create Stripe Payment Intent
      const intentRes = await fetch(\`\${API}/api/payments/create-intent\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boothId: selected.dbId,
          vendorId: vendorResult.vendorId,
          eventId: event.id,
        }),
      });
      const intentData = await intentRes.json();
      if (!intentRes.ok) throw new Error(intentData.error);

      setClientSecret(intentData.clientSecret);
      setBookingId(intentData.bookingId);
      setFees(intentData.fees);
      setStage("ready");

    } catch (err) {
      setError(err.message);
      setStage("error");
    }
  }

  // Step 2 — called after Stripe confirms payment
  async function confirmBooking(paymentIntent) {
    setStage("processing");
    try {
      const res = await fetch(\`\${API}/api/payments/confirm\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentIntentId: paymentIntent.id,
          bookingId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setBooking(data.booking);
      setStage("success");
    } catch (err) {
      setError(err.message);
      setStage("error");
    }
  }

  // Release lock on unmount if payment not completed
  useEffect(() => {
    return () => {
      if (stage === "ready" || stage === "locked") {
        fetch(\`\${API}/api/booths/release-lock\`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ boothId: selected?.dbId }),
        }).catch(() => {});
      }
    };
  }, [stage, selected?.dbId]);

  return {
    stage, clientSecret, bookingId, vendorId,
    lockedUntil, fees, error, booking,
    initializePayment, confirmBooking,
  };
}`;

// ═══════════════════════════════════════════════════════════════════
// FILE 4 — stripe_backend.js (add to server.js)
// ═══════════════════════════════════════════════════════════════════
const BACKEND_CODE = `// Add these routes to your existing server.js
// They replace the simulated payment logic

import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const PLATFORM_FEE_PCT = 0.05; // 5% to Event Hopper

// ── Fee calculation helper ────────────────────────────────────────
function calcFees(boothPrice) {
  const stripeFee   = parseFloat((boothPrice * 0.029 + 0.30).toFixed(2));
  const platformFee = parseFloat((boothPrice * PLATFORM_FEE_PCT).toFixed(2));
  const orgAmount   = parseFloat((boothPrice - stripeFee - platformFee).toFixed(2));
  return { totalCharged: boothPrice, stripeFee, platformFee, orgAmount };
}

// ── POST /api/payments/create-intent ─────────────────────────────
app.post("/api/payments/create-intent", async (req, res) => {
  const { boothId, vendorId, eventId } = req.body;
  try {
    // Fetch booth + event + organizer Stripe account
    const [boothRes, eventRes] = await Promise.all([
      supabase.from("booths").select("*").eq("id", boothId).single(),
      supabase.from("events")
        .select("*, organizer_profiles!organizer_id(stripe_account_id)")
        .eq("id", eventId).single(),
    ]);

    const booth = boothRes.data;
    const event = eventRes.data;
    const orgStripeId = event.organizer_profiles?.stripe_account_id;
    const { totalCharged, platformFee, stripeFee, orgAmount } = calcFees(booth.price);
    const amountCents = Math.round(totalCharged * 100);
    const platformFeeCents = Math.round(platformFee * 100);

    // Create Stripe Payment Intent
    const intentPayload = {
      amount: amountCents,
      currency: "usd",
      metadata: { boothId, vendorId, eventId, boothNumber: booth.booth_number.toString() },
      description: \`\${event.name} — Booth #\${booth.booth_number}\`,
    };

    // If organizer has Stripe Connect — split payment automatically
    if (orgStripeId) {
      intentPayload.application_fee_amount = platformFeeCents;
      intentPayload.transfer_data = { destination: orgStripeId };
    }

    const paymentIntent = await stripe.paymentIntents.create(intentPayload);

    // Create pending booking in DB
    const confirmNum = \`EH-\${Date.now().toString().slice(-5)}-\${Math.floor(Math.random()*9000+1000)}\`;
    const { data: booking } = await supabase.from("bookings").insert({
      vendor_id: vendorId, booth_id: boothId, event_id: eventId,
      confirmation_number: confirmNum, status: "pending",
      amount_paid: totalCharged + platformFee + stripeFee,
      booth_fee: totalCharged, platform_fee: platformFee, stripe_fee: stripeFee,
      stripe_payment_intent_id: paymentIntent.id,
      qr_code_data: JSON.stringify({ confirmNum, eventId, boothId }),
    }).select().single();

    res.json({
      clientSecret: paymentIntent.client_secret,
      bookingId: booking.data.id,
      fees: { totalCharged, platformFee, stripeFee, orgAmount },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/payments/confirm ────────────────────────────────────
app.post("/api/payments/confirm", async (req, res) => {
  const { paymentIntentId, bookingId } = req.body;
  try {
    // Verify payment succeeded with Stripe
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (pi.status !== "succeeded") {
      return res.status(400).json({ error: "Payment not confirmed" });
    }

    // Fetch booking with related data
    const { data: booking } = await supabase.from("bookings")
      .select("*, booths(*), events(*), users!vendor_id(*)")
      .eq("id", bookingId).single();

    // Update booking → confirmed
    await supabase.from("bookings").update({ status: "confirmed" }).eq("id", bookingId);

    // Mark booth → taken
    await supabase.from("booths")
      .update({ status: "taken", locked_by: null, locked_until: null })
      .eq("id", booking.booth_id);

    // Create payment ledger row
    await supabase.from("payments").insert({
      booking_id: bookingId,
      stripe_payment_intent_id: paymentIntentId,
      amount_total: booking.amount_paid,
      amount_organizer: booking.booth_fee - booking.platform_fee - booking.stripe_fee,
      amount_platform: booking.platform_fee,
      amount_stripe: booking.stripe_fee,
      currency: "usd", status: "succeeded",
      paid_at: new Date().toISOString(),
    });

    // Fire confirmation email (Resend)
    await sendVendorConfirmationEmail(booking);
    await sendOrganizerNotification(booking);

    res.json({ success: true, booking: {
      id: bookingId,
      confirmationNumber: booking.confirmation_number,
      boothNumber: booking.booths.booth_number,
      amountPaid: booking.amount_paid,
    }});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/payments/refund ─────────────────────────────────────
app.post("/api/payments/refund", async (req, res) => {
  const { bookingId, reason = "requested_by_customer" } = req.body;
  try {
    const { data: booking } = await supabase.from("bookings")
      .select("*, payments(stripe_payment_intent_id)")
      .eq("id", bookingId).single();

    if (!booking || booking.status !== "confirmed") {
      return res.status(400).json({ error: "Booking not found or not refundable" });
    }

    // Issue refund via Stripe
    const refund = await stripe.refunds.create({
      payment_intent: booking.stripe_payment_intent_id,
      reason,
    });

    // Update DB
    await supabase.from("bookings").update({
      status: "refunded",
      refunded_at: new Date().toISOString(),
    }).eq("id", bookingId);

    // Release booth back to available
    await supabase.from("booths")
      .update({ status: "available" })
      .eq("id", booking.booth_id);

    res.json({ success: true, refundId: refund.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/booths/release-lock ─────────────────────────────────
app.post("/api/booths/release-lock", async (req, res) => {
  const { boothId } = req.body;
  await supabase.from("booths")
    .update({ status: "available", locked_by: null, locked_until: null })
    .eq("id", boothId);
  res.json({ success: true });
});`;

// ═══════════════════════════════════════════════════════════════════
// FILE 5 — stripe_webhooks.js
// ═══════════════════════════════════════════════════════════════════
const WEBHOOK_CODE = `// Webhook handler — add to server.js
// IMPORTANT: Must come BEFORE express.json() middleware

app.post("/api/webhooks/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body, sig, process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      return res.status(400).send(\`Webhook Error: \${err.message}\`);
    }

    switch (event.type) {

      case "payment_intent.succeeded": {
        // Backup confirmation — fires even if /confirm wasn't called
        const pi = event.data.object;
        await supabase.from("booths")
          .update({ status: "taken", locked_by: null, locked_until: null })
          .eq("id", pi.metadata.boothId);
        await supabase.from("bookings")
          .update({ status: "confirmed" })
          .eq("stripe_payment_intent_id", pi.id);
        console.log("✅ Webhook: payment succeeded", pi.id);
        break;
      }

      case "payment_intent.payment_failed": {
        const pi = event.data.object;
        // Release booth so others can book it
        await supabase.from("booths")
          .update({ status: "available", locked_by: null, locked_until: null })
          .eq("id", pi.metadata.boothId);
        await supabase.from("bookings")
          .update({ status: "cancelled" })
          .eq("stripe_payment_intent_id", pi.id);
        console.log("❌ Webhook: payment failed", pi.id);
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object;
        await supabase.from("bookings")
          .update({ status: "refunded", refunded_at: new Date().toISOString() })
          .eq("stripe_payment_intent_id", charge.payment_intent);
        // Get booking to release booth
        const { data: booking } = await supabase.from("bookings")
          .select("booth_id")
          .eq("stripe_payment_intent_id", charge.payment_intent)
          .single();
        if (booking) {
          await supabase.from("booths")
            .update({ status: "available" })
            .eq("id", booking.booth_id);
        }
        console.log("💸 Webhook: refund issued", charge.id);
        break;
      }

      // Stripe Connect — organizer payout completed
      case "transfer.created": {
        console.log("💰 Payout to organizer:", event.data.object.id);
        break;
      }
    }

    res.json({ received: true });
  }
);`;

// ═══════════════════════════════════════════════════════════════════
// FILE 6 — StripeConnect.jsx (organizer onboarding)
// ═══════════════════════════════════════════════════════════════════
const CONNECT_CODE = `// src/components/StripeConnect.jsx
// Shows in organizer dashboard — lets them connect their bank account

import { useState } from "react";
const API = import.meta.env.VITE_API_URL;

export function StripeConnectButton({ organizerId, isConnected }) {
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    setLoading(true);
    try {
      // Backend creates Stripe Connect onboarding link
      const res = await fetch(\`\${API}/api/stripe/connect-link\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizerId }),
      });
      const { url } = await res.json();
      // Redirect to Stripe's hosted onboarding
      window.location.href = url;
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  if (isConnected) return (
    <div style={{ background: "#f0fff4", border: "1.5px solid #27ae60",
      borderRadius: 10, padding: "12px 16px", display: "flex", gap: 10 }}>
      <span>✅</span>
      <div>
        <div style={{ fontWeight: 800, color: "#1a1a2e", fontSize: 13 }}>
          Stripe Connected
        </div>
        <div style={{ fontSize: 11, color: "#6b7280", fontFamily: "monospace" }}>
          Vendor payments go directly to your bank account
        </div>
      </div>
    </div>
  );

  return (
    <button onClick={handleConnect} disabled={loading} style={{
      background: "#6772e5", color: "#fff",
      border: "2.5px solid #1a1a2e", borderRadius: 10,
      padding: "12px 22px", fontSize: 13, fontWeight: 800,
      cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
    }}>
      {loading ? "Redirecting..." : "💳 Connect Bank Account"}
    </button>
  );
}

// Backend route to add to server.js:
// POST /api/stripe/connect-link
/*
app.post("/api/stripe/connect-link", async (req, res) => {
  const { organizerId } = req.body;

  // Get or create Stripe Connect account
  let { data: profile } = await supabase
    .from("organizer_profiles")
    .select("stripe_account_id")
    .eq("user_id", organizerId).single();

  let accountId = profile?.stripe_account_id;

  if (!accountId) {
    const account = await stripe.accounts.create({ type: "express" });
    accountId = account.id;
    await supabase.from("organizer_profiles")
      .update({ stripe_account_id: accountId })
      .eq("user_id", organizerId);
  }

  // Create onboarding link
  const link = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: \`\${process.env.CLIENT_URL}/dashboard?stripe=refresh\`,
    return_url: \`\${process.env.CLIENT_URL}/dashboard?stripe=connected\`,
    type: "account_onboarding",
  });

  res.json({ url: link.url });
});
*/`;

// ═══════════════════════════════════════════════════════════════════
// INTERACTIVE GUIDE COMPONENT
// ═══════════════════════════════════════════════════════════════════

const FILES = [
  {
    key: "client", icon: "🔌", title: "stripeClient.js",
    badge: "Setup", color: C.blue,
    path: "src/lib/stripeClient.js",
    desc: "Stripe.js singleton — loads once, reused everywhere",
    code: STRIPE_CLIENT_CODE,
  },
  {
    key: "form", icon: "💳", title: "CheckoutForm.jsx",
    badge: "Frontend", color: C.green,
    path: "src/components/CheckoutForm.jsx",
    desc: "Real Stripe Elements card form replacing mock inputs. Handles all card errors.",
    code: CHECKOUT_FORM_CODE,
  },
  {
    key: "hook", icon: "🪝", title: "useStripePayment.js",
    badge: "Frontend", color: C.green,
    path: "src/hooks/useStripePayment.js",
    desc: "Full payment flow hook — vendor creation, booth lock, intent, confirmation",
    code: PAYMENT_HOOK_CODE,
  },
  {
    key: "backend", icon: "⚙️", title: "stripe_backend.js",
    badge: "Backend", color: C.orange,
    path: "Add to server.js",
    desc: "3 payment routes — create-intent, confirm, refund + booth release",
    code: BACKEND_CODE,
  },
  {
    key: "webhooks", icon: "🔔", title: "stripe_webhooks.js",
    badge: "Backend", color: C.orange,
    path: "Add to server.js",
    desc: "Webhook handler for payment.succeeded, payment.failed, charge.refunded",
    code: WEBHOOK_CODE,
  },
  {
    key: "connect", icon: "🏦", title: "StripeConnect.jsx",
    badge: "Organizer", color: "#6772e5",
    path: "src/components/StripeConnect.jsx",
    desc: "Organizer bank account onboarding via Stripe Connect Express",
    code: CONNECT_CODE,
  },
];

const PAYMENT_FLOW = [
  { icon: "1️⃣", step: "Vendor fills checkout form", detail: "Name, business, email, what they're selling", color: C.blue },
  { icon: "2️⃣", step: "findOrCreateGuestVendor()", detail: "Backend creates guest user row from checkout data (no password)", color: C.blue },
  { icon: "3️⃣", step: "POST /api/bookings/lock", detail: "Booth locked for 10 minutes — no one else can book it", color: C.orange },
  { icon: "4️⃣", step: "POST /api/payments/create-intent", detail: "Stripe Payment Intent created, pending booking row inserted in DB", color: C.orange },
  { icon: "5️⃣", step: "Stripe Elements card form shown", detail: "Real card form loads — vendor enters card details securely via Stripe", color: C.green },
  { icon: "6️⃣", step: "stripe.confirmCardPayment()", detail: "Stripe processes card — never touches your server", color: C.green },
  { icon: "7️⃣", step: "POST /api/payments/confirm", detail: "Backend verifies with Stripe, marks booth taken, updates booking → confirmed", color: C.green },
  { icon: "8️⃣", step: "Stripe splits payment", detail: "5% to Event Hopper, ~92% to organizer's bank (via Stripe Connect)", color: "#6772e5" },
  { icon: "9️⃣", step: "Confirmation email fires", detail: "Resend sends vendor confirmation with QR code + event details", color: C.yellow },
  { icon: "🔟", step: "Vendor sees confirmation page", detail: "Booking confirmed with QR code, event logistics, soft account CTA", color: C.yellow },
  { icon: "🔔", step: "Stripe webhook fires (backup)", detail: "payment_intent.succeeded also confirms booking — prevents missed payments", color: C.gray },
];

const FEE_EXAMPLE = [
  { label: "Vendor pays", value: "$75.00", color: C.blue, bold: true },
  { label: "Stripe fee (2.9% + $0.30)", value: "−$2.48", color: C.gray },
  { label: "Event Hopper fee (5%)", value: "−$3.75", color: C.yellow },
  { label: "Organizer receives", value: "$68.77", color: C.green, bold: true },
];

export default function StripeGuide() {
  const [activeFile, setActiveFile] = useState(null);
  const [copied, setCopied] = useState(null);
  const [tab, setTab] = useState("flow");

  const copy = (key, code) => {
    navigator.clipboard.writeText(code);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'Georgia', serif", color: "#f0f0f0" }}>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${C.dark}, #0a0d18)`, borderBottom: `3px solid C.yellow`, padding: "20px 24px" }}>
        <div style={{ maxWidth: 920, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: C.yellow, border: `2.5px solid ${C.dark}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🦗</div>
            <div>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.yellow, letterSpacing: 2, textTransform: "uppercase" }}>Event Hopper · Payments</div>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: "#fff" }}>Stripe Integration Guide</h1>
            </div>
            <span style={{ fontSize: 9, background: "#6772e522", color: "#6772e5", padding: "3px 10px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, border: "1px solid #6772e533" }}>💳 Stripe Connect</span>
          </div>
          <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0, lineHeight: 1.7 }}>
            Real Stripe Elements, payment splitting, webhooks, and organizer payouts. 6 files that replace every mock payment in the platform.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 24px" }}>
        <div style={{ maxWidth: 920, margin: "0 auto", display: "flex", gap: 0 }}>
          {[["flow","💳 Payment Flow"],["fees","💰 Fee Split"],["files","📁 Code Files"],["setup","⚡ Setup Steps"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{ padding: "12px 18px", background: "transparent", border: "none", borderBottom: `3px solid ${tab === key ? C.yellow : "transparent"}`, color: tab === key ? C.yellow : C.gray, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace", transition: "all 0.15s" }}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 920, margin: "0 auto", padding: "24px 22px 60px" }}>

        {/* ── FLOW TAB ── */}
        {tab === "flow" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Complete payment flow — step by step</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>What happens from "Book Booth" to money in the organizer's bank</p>
            <div style={{ background: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, overflow: "hidden" }}>
              {PAYMENT_FLOW.map(({ icon, step, detail, color }, i) => (
                <div key={i} style={{ display: "flex", gap: 14, padding: "14px 20px", borderBottom: i < PAYMENT_FLOW.length - 1 ? `1px solid ${C.border}` : "none", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: color, flexShrink: 0, marginTop: 3 }} />
                    {i < PAYMENT_FLOW.length - 1 && <div style={{ width: 2, height: 30, background: `${color}22`, marginTop: 3 }} />}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                      <span style={{ fontSize: 14 }}>{icon}</span>
                      <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif" }}>{step}</span>
                    </div>
                    <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, lineHeight: 1.6 }}>{detail}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Key point */}
            <div style={{ marginTop: 16, background: "#6772e512", border: "1.5px solid #6772e533", borderRadius: 10, padding: "14px 18px" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#6772e5", marginBottom: 4 }}>🔒 Why Stripe is safe</div>
              <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, lineHeight: 1.6 }}>
                Card details <strong style={{ color: "#fff" }}>never touch your server</strong>. Stripe Elements sends the card directly to Stripe's servers and returns a payment method ID. Your backend only ever sees that ID — never the actual card number, expiry, or CVC.
              </div>
            </div>
          </div>
        )}

        {/* ── FEES TAB ── */}
        {tab === "fees" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>How the money splits on every transaction</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Stripe Connect handles this automatically — no manual transfers ever</p>

            {/* Fee example */}
            <div style={{ background: C.surface, borderRadius: 14, padding: "24px", border: `1px solid ${C.border}`, marginBottom: 20, maxWidth: 440 }}>
              <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.yellow, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", marginBottom: 16 }}>Example: $75 Premium Booth</div>
              {FEE_EXAMPLE.map(({ label, value, color, bold }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: label !== "Organizer receives" ? `1px solid ${C.border}` : "none" }}>
                  <span style={{ fontSize: 13, fontFamily: "'Courier New', monospace", color: C.gray }}>{label}</span>
                  <span style={{ fontSize: bold ? 18 : 14, fontWeight: bold ? 800 : 400, color, fontFamily: "'Courier New', monospace" }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Stripe Connect flow */}
            <div style={{ background: C.surface, borderRadius: 14, padding: "20px", border: `1px solid ${C.border}`, marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif", marginBottom: 14 }}>🏦 How Stripe Connect works</div>
              {[
                { step: "Organizer signs up", detail: "Clicks 'Connect Bank Account' in their dashboard → Stripe Express onboarding" },
                { step: "Stripe creates sub-account", detail: "Organizer gets their own Stripe account ID stored in organizer_profiles.stripe_account_id" },
                { step: "Vendor pays", detail: "Payment Intent created with application_fee_amount (your cut) + transfer_data.destination (organizer's account)" },
                { step: "Automatic split", detail: "Stripe instantly splits: platform fee → your account, remainder → organizer's bank" },
                { step: "No manual work", detail: "Organizer gets paid in 2 business days. You get your fee immediately. Zero manual transfers." },
              ].map(({ step, detail }, i) => (
                <div key={i} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: i < 4 ? `1px solid ${C.border}` : "none" }}>
                  <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#6772e5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace", flexShrink: 0 }}>{i + 1}</div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif", marginBottom: 2 }}>{step}</div>
                    <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray }}>{detail}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* What if organizer hasn't connected */}
            <div style={{ background: `${C.orange}10`, border: `1.5px solid ${C.orange}33`, borderRadius: 10, padding: "14px 18px" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: C.orange, marginBottom: 4 }}>⚠️ What if organizer hasn't connected Stripe yet?</div>
              <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, lineHeight: 1.6 }}>
                Payment still goes through — the full amount goes to <strong style={{ color: "#fff" }}>your</strong> Stripe account. You then manually transfer the organizer's share. This is fine for early events — push organizers to connect before their second event.
              </div>
            </div>
          </div>
        )}

        {/* ── FILES TAB ── */}
        {tab === "files" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>6 files — complete Stripe integration</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Click any file to expand, copy the code, and drop it into your project</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {FILES.map(file => {
                const isOpen = activeFile === file.key;
                return (
                  <div key={file.key} style={{ background: C.surface, borderRadius: 12, border: `1.5px solid ${isOpen ? file.color : C.border}`, overflow: "hidden", transition: "border 0.2s", boxShadow: isOpen ? `0 0 0 3px ${file.color}15` : "none" }}>
                    <div onClick={() => setActiveFile(isOpen ? null : file.key)}
                      style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", background: isOpen ? `${file.color}10` : "transparent", flexWrap: "wrap", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{ fontSize: 20 }}>{file.icon}</span>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                            <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace" }}>{file.title}</span>
                            <span style={{ fontSize: 9, background: `${file.color}20`, color: file.color, padding: "2px 8px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700 }}>{file.badge}</span>
                          </div>
                          <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>📁 {file.path}</span>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, maxWidth: 260 }}>{file.desc}</span>
                        <span style={{ color: C.gray, fontSize: 14, transform: isOpen ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.2s" }}>▼</span>
                      </div>
                    </div>
                    {isOpen && (
                      <div style={{ borderTop: `1px solid ${C.border}` }}>
                        <div style={{ position: "relative", margin: "14px 16px" }}>
                          <button onClick={() => copy(file.key, file.code)}
                            style={{ position: "absolute", top: 10, right: 10, zIndex: 10, background: copied === file.key ? `${C.green}20` : "rgba(255,255,255,0.08)", border: `1px solid ${copied === file.key ? C.green : "rgba(255,255,255,0.1)"}`, borderRadius: 7, padding: "5px 12px", fontSize: 10, cursor: "pointer", fontFamily: "'Courier New', monospace", color: copied === file.key ? C.green : "#9ca3af", fontWeight: 700 }}>
                            {copied === file.key ? "✓ Copied!" : "Copy"}
                          </button>
                          <pre style={{ background: "#0d1117", borderRadius: 9, padding: "16px 14px", fontSize: 10, fontFamily: "'Courier New', monospace", color: "#e2e8f0", overflowX: "auto", margin: 0, lineHeight: 1.75, border: `1px solid ${C.border}`, whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: 400, overflowY: "auto" }}>
                            {file.code.split("\n").map((line, i) => {
                              let color = "#e2e8f0";
                              if (line.trim().startsWith("//") || line.trim().startsWith("/*") || line.trim().startsWith("*")) color = "#4b5563";
                              else if (line.includes("import ") || line.includes("export ")) color = C.blue;
                              else if (line.includes("async ") || line.includes("await ") || line.includes("const ") || line.includes("function ")) color = "#c084fc";
                              else if (line.includes("stripe.") || line.includes("Stripe(")) color = "#6772e5";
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

        {/* ── SETUP TAB ── */}
        {tab === "setup" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Setup steps — get Stripe live in your project</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Do these in order. Test mode first, then live mode when ready to launch.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              {[
                { n: 1, icon: "🌐", label: "Create Stripe account", detail: "Go to stripe.com → Create account → Enable Stripe Connect in Dashboard → Settings → Connect", color: C.blue },
                { n: 2, icon: "🔑", label: "Get your API keys", detail: "Stripe Dashboard → Developers → API Keys → Copy Publishable Key + Secret Key (use test keys first)", color: C.blue },
                { n: 3, icon: "📝", label: "Add keys to .env", detail: "VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...\nSTRIPE_SECRET_KEY=sk_test_...", color: C.yellow },
                { n: 4, icon: "📦", label: "Install Stripe packages", detail: "npm install @stripe/stripe-js @stripe/react-stripe-js\n(frontend)\n\nnpm install stripe\n(backend — already in server.js)", color: C.green },
                { n: 5, icon: "🔌", label: "Wrap checkout in Elements provider", detail: "In your Checkout component:\nimport { Elements } from '@stripe/react-stripe-js';\nimport { stripePromise } from '../lib/stripeClient';\n\n<Elements stripe={stripePromise}>\n  <CheckoutForm ... />\n</Elements>", color: C.green },
                { n: 6, icon: "🔔", label: "Set up Stripe webhook", detail: "Stripe Dashboard → Developers → Webhooks → Add endpoint\nURL: https://your-api.railway.app/api/webhooks/stripe\nEvents: payment_intent.succeeded, payment_intent.payment_failed, charge.refunded", color: C.orange },
                { n: 7, icon: "🔒", label: "Copy webhook secret", detail: "After creating webhook → Reveal signing secret → add to .env:\nSTRIPE_WEBHOOK_SECRET=whsec_...", color: C.orange },
                { n: 8, icon: "🧪", label: "Test with Stripe test cards", detail: "Success: 4242 4242 4242 4242\nDeclined: 4000 0000 0000 0002\nInsufficient funds: 4000 0000 0000 9995\n(Any future expiry, any CVC)", color: C.green },
                { n: 9, icon: "🏦", label: "Enable Stripe Connect", detail: "Dashboard → Settings → Connect → Enable Express accounts\nThis lets organizers connect their bank accounts for automatic payouts", color: "#6772e5" },
                { n: 10, icon: "🚀", label: "Switch to live keys before launch", detail: "Replace pk_test_ with pk_live_ and sk_test_ with sk_live_ in .env\nCreate a new live webhook endpoint with live keys", color: C.green },
              ].map(({ n, icon, label, detail, color }) => (
                <div key={n} style={{ background: C.surface, borderRadius: 11, padding: "14px 18px", border: `1.5px solid ${C.border}`, display: "flex", gap: 14 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif", marginBottom: 3 }}>{label}</div>
                    <pre style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{detail}</pre>
                  </div>
                  <span style={{ fontSize: 9, background: "rgba(255,255,255,0.04)", color: C.gray, padding: "3px 8px", borderRadius: 20, fontFamily: "'Courier New', monospace", whiteSpace: "nowrap", alignSelf: "flex-start", border: `1px solid ${C.border}` }}>Step {n}</span>
                </div>
              ))}
            </div>

            {/* Test cards box */}
            <div style={{ background: `${C.green}10`, border: `1.5px solid ${C.green}33`, borderRadius: 12, padding: "18px 20px" }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.green, fontFamily: "'Georgia', serif", marginBottom: 12 }}>🧪 Stripe Test Cards</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
                {[
                  { card: "4242 4242 4242 4242", result: "✅ Payment succeeds", color: C.green },
                  { card: "4000 0000 0000 0002", result: "❌ Card declined", color: C.red },
                  { card: "4000 0000 0000 9995", result: "❌ Insufficient funds", color: C.red },
                  { card: "4000 0025 0000 3155", result: "🔐 3D Secure required", color: C.orange },
                  { card: "4000 0000 0000 0069", result: "❌ Expired card", color: C.red },
                  { card: "4000 0000 0000 0127", result: "❌ Incorrect CVC", color: C.red },
                ].map(({ card, result, color }) => (
                  <div key={card} style={{ background: "rgba(0,0,0,0.2)", borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: "#fff", fontWeight: 700, marginBottom: 3 }}>{card}</div>
                    <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color }}>{result}</div>
                    <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.gray, marginTop: 2 }}>Any future date · Any CVC</div>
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
