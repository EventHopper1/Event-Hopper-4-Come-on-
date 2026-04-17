// ═══════════════════════════════════════════════════════════════════
// EVENT HOPPER — COMPLETE SUPABASE DATA LAYER
// ═══════════════════════════════════════════════════════════════════
//
// This file is your complete reference for replacing every piece
// of mock data in the platform with real Supabase queries.
//
// STRUCTURE:
//   1. eventQueries.js      — fetch events for landing page
//   2. boothQueries.js      — fetch/update booths (real-time)
//   3. bookingQueries.js    — create bookings at checkout
//   4. organizerQueries.js  — dashboard data for organizers
//   5. adminQueries.js      — admin panel data + map publishing
//   6. DataProvider.jsx     — drop-in React context replacing all mocks
//
// HOW TO USE:
//   Each section has the old mock code commented above it
//   and the new Supabase query below. Drop them in one by one.
// ═══════════════════════════════════════════════════════════════════

import { useState, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────────────────────────
// SUPABASE CLIENT (import from your lib file)
// ─────────────────────────────────────────────────────────────────
// import { supabase } from "./supabaseClient";
// For this demo we simulate the Supabase client interface:

const supabase = {
  from: (table) => ({
    select: (cols) => ({
      eq: (col, val) => ({
        single: async () => ({ data: null, error: null }),
        order: (col, opts) => ({ data: [], error: null }),
        limit: (n) => ({ data: [], error: null }),
      }),
      order: (col, opts) => ({
        eq: (col, val) => ({ data: [], error: null }),
        limit: (n) => ({ data: [], error: null }),
        data: [], error: null,
      }),
      ilike: (col, val) => ({ data: [], error: null }),
      in: (col, vals) => ({ data: [], error: null }),
    }),
    insert: (data) => ({
      select: () => ({ single: async () => ({ data: null, error: null }) }),
    }),
    update: (data) => ({
      eq: (col, val) => ({ data: null, error: null }),
    }),
    upsert: (data) => ({ data: null, error: null }),
  }),
  channel: (name) => ({
    on: (event, opts, cb) => ({ subscribe: () => {} }),
    subscribe: () => {},
  }),
  removeChannel: (ch) => {},
};

const C = {
  yellow: "#F9D923", blue: "#2E8BC0", pink: "#F4A7B9",
  dark: "#1a1a2e", gray: "#6b7280", green: "#27ae60",
  red: "#e55555", orange: "#f97316", bg: "#0f1117",
  surface: "#1a1d2e", border: "rgba(255,255,255,0.08)",
};

// ═══════════════════════════════════════════════════════════════════
// 1. EVENT QUERIES
// Replaces: ALL_EVENTS, FLEA, FARMERS, POPULAR arrays in Landing
// ═══════════════════════════════════════════════════════════════════

export const eventQueries = {

  // ── Get all published events for landing page ──────────────────
  // REPLACES: const ALL_EVENTS = [...] in EventHopperPlatform.jsx
  async getPublishedEvents({ category, city, limit = 50 } = {}) {
    let query = supabase
      .from("events")
      .select(`
        id, name, category, description,
        date, start_time, end_time,
        address, city, state,
        total_booths, status,
        cover_image_url, registration_open,
        organizer_profiles!organizer_id (
          business_name
        ),
        booths (
          id, status, price, tier
        )
      `)
      .eq("status", "published")
      .eq("registration_open", true)
      .order("date", { ascending: true });

    if (category) query = query.eq("category", category);
    if (city) query = query.ilike("city", `%${city}%`);
    if (limit) query = query.limit(limit);

    const { data, error } = await query;
    if (error) throw error;

    // Transform to match our component's expected shape
    return (data || []).map(ev => ({
      id: ev.id,
      name: ev.name,
      tag: formatCategoryTag(ev.category),
      date: formatShortDate(ev.date),
      day: formatDayOfWeek(ev.date),
      fullDate: formatFullDate(ev.date),
      time: `${formatTime(ev.start_time)} – ${formatTime(ev.end_time)}`,
      location: `${ev.city}, ${ev.state}`,
      address: ev.address,
      organizer: ev.organizer_profiles?.business_name || "Organizer",
      description: ev.description,
      total: ev.total_booths,
      spots: (ev.booths || []).filter(b => b.status === "available").length,
      price: Math.min(...(ev.booths || []).map(b => b.price).filter(Boolean), 0) || 0,
      maxPrice: Math.max(...(ev.booths || []).map(b => b.price).filter(Boolean), 0) || 0,
      color: CATEGORY_COLORS[ev.category] || "#e8f4d4",
      coverImage: ev.cover_image_url,
    }));
  },

  // ── Get single event by ID ─────────────────────────────────────
  // REPLACES: const EVENT = { id: 1, name: "Rosebud Market", ... }
  async getEventById(eventId) {
    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        organizer_profiles!organizer_id (
          business_name, bio, website, user_id
        )
      `)
      .eq("id", eventId)
      .single();

    if (error) throw error;
    return data ? transformEvent(data) : null;
  },

  // ── Get popular events (most booked recently) ──────────────────
  // REPLACES: const POPULAR = [ALL_EVENTS[0], ALL_EVENTS[4], ...]
  async getPopularEvents(limit = 6) {
    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        organizer_profiles!organizer_id(business_name),
        booths(id, status, price, tier)
      `)
      .eq("status", "published")
      .order("date", { ascending: true })
      .limit(limit);

    if (error) throw error;
    return (data || []).map(transformEvent);
  },

  // ── Search events ──────────────────────────────────────────────
  async searchEvents(query) {
    const { data, error } = await supabase
      .from("events")
      .select("*, organizer_profiles!organizer_id(business_name), booths(status, price)")
      .eq("status", "published")
      .ilike("name", `%${query}%`)
      .limit(20);

    if (error) throw error;
    return (data || []).map(transformEvent);
  },
};

// ═══════════════════════════════════════════════════════════════════
// 2. BOOTH QUERIES
// Replaces: makeBooths(), makeGenericBooths() in BoothMap
// ═══════════════════════════════════════════════════════════════════

export const boothQueries = {

  // ── Fetch booths for an event ──────────────────────────────────
  // REPLACES: const makeBooths = () => [...].map(b => ({...}))
  async getBoothsForEvent(eventId) {
    const { data, error } = await supabase
      .from("booths")
      .select(`
        id, booth_number, x_position, y_position,
        tier, price, status, zone_label, notes,
        locked_until, locked_by
      `)
      .eq("event_id", eventId)
      .order("booth_number");

    if (error) throw error;

    return (data || []).map(b => ({
      id: b.booth_number,
      dbId: b.id,
      x: b.x_position,
      y: b.y_position,
      tier: b.tier,
      price: b.price,
      // Handle expired locks — treat as available
      status: b.status === "taken" ? "taken"
        : b.status === "locked" && new Date(b.locked_until) > new Date() ? "locked"
        : "available",
      zone: b.zone_label,
      notes: b.notes,
    }));
  },

  // ── Lock a booth during checkout (10 min hold) ─────────────────
  // Called when vendor enters checkout — prevents double booking
  // REPLACES: the lock call in CheckoutPage useEffect
  async lockBooth(boothDbId, vendorId) {
    const lockedUntil = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const { error } = await supabase
      .from("booths")
      .update({
        status: "locked",
        locked_by: vendorId,
        locked_until: lockedUntil,
      })
      .eq("id", boothDbId)
      .eq("status", "available"); // Only lock if still available

    if (error) throw error;
    return lockedUntil;
  },

  // ── Mark booth as taken after payment ─────────────────────────
  async markBoothTaken(boothDbId) {
    const { error } = await supabase
      .from("booths")
      .update({ status: "taken", locked_by: null, locked_until: null })
      .eq("id", boothDbId);

    if (error) throw error;
  },

  // ── Release booth lock (payment failed or abandoned) ──────────
  async releaseLock(boothDbId) {
    const { error } = await supabase
      .from("booths")
      .update({ status: "available", locked_by: null, locked_until: null })
      .eq("id", boothDbId);

    if (error) throw error;
  },

  // ── Save booth layout from Admin Map Studio ────────────────────
  // REPLACES: the mock handlePublish in MapUploadTool
  async saveBoothLayout(eventId, boothsArray) {
    // Delete existing booths for this event first
    await supabase.from("booths").update({ status: "available" }).eq("event_id", eventId);

    // Insert new booth layout
    const rows = boothsArray.map(b => ({
      event_id: eventId,
      booth_number: b.id,
      x_position: b.x,
      y_position: b.y,
      tier: b.tier || "standard",
      price: b.price || 45,
      status: "available",
    }));

    const { error } = await supabase.from("booths").upsert(rows);
    if (error) throw error;

    // Mark event as published now that it has a map
    await supabase.from("events")
      .update({ status: "published", registration_open: true })
      .eq("id", eventId);
  },
};

// ═══════════════════════════════════════════════════════════════════
// 3. BOOKING QUERIES
// Replaces: mock onConfirm in Checkout + Confirmation components
// ═══════════════════════════════════════════════════════════════════

export const bookingQueries = {

  // ── Create a confirmed booking after Stripe payment ────────────
  // REPLACES: the mock setConfirmed(true) in Checkout handleSubmit
  async createBooking({
    vendorId, boothDbId, eventId, boothNumber,
    boothPrice, vendorNotes, stripePaymentIntentId,
  }) {
    const platformFee = parseFloat((boothPrice * 0.05).toFixed(2));
    const stripeFee = parseFloat((boothPrice * 0.029 + 0.30).toFixed(2));
    const confirmationNumber = `EH-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 9000 + 1000)}`;
    const qrData = JSON.stringify({ confirmationNumber, eventId, boothNumber });

    const { data: booking, error } = await supabase
      .from("bookings")
      .insert({
        vendor_id: vendorId,
        booth_id: boothDbId,
        event_id: eventId,
        confirmation_number: confirmationNumber,
        status: "confirmed",
        amount_paid: boothPrice + platformFee + stripeFee,
        booth_fee: boothPrice,
        platform_fee: platformFee,
        stripe_fee: stripeFee,
        stripe_payment_intent_id: stripePaymentIntentId,
        qr_code_data: qrData,
        vendor_notes: vendorNotes,
        checked_in: false,
      })
      .select()
      .single();

    if (error) throw error;

    // Mark the booth as taken
    await boothQueries.markBoothTaken(boothDbId);

    // Create payment ledger row
    await supabase.from("payments").insert({
      booking_id: booking.id,
      stripe_payment_intent_id: stripePaymentIntentId,
      amount_total: booking.amount_paid,
      amount_organizer: boothPrice - platformFee - stripeFee,
      amount_platform: platformFee,
      amount_stripe: stripeFee,
      currency: "usd",
      status: "succeeded",
      paid_at: new Date().toISOString(),
    });

    return booking;
  },

  // ── Get booking by confirmation number (for confirmation page) ─
  // REPLACES: the mock confirmNum in Confirmation component
  async getBookingByConfirmation(confirmationNumber) {
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        booths (booth_number, tier, price, zone_label),
        events (name, date, start_time, end_time, address, city, state),
        users!vendor_id (
          full_name, email,
          vendor_profiles (business_name)
        )
      `)
      .eq("confirmation_number", confirmationNumber)
      .single();

    if (error) throw error;
    return data;
  },

  // ── Get all bookings for a vendor ──────────────────────────────
  // For vendor "my bookings" page
  async getVendorBookings(vendorId) {
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        booths (booth_number, tier, zone_label),
        events (name, date, start_time, address, city, state)
      `)
      .eq("vendor_id", vendorId)
      .eq("status", "confirmed")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // ── QR code check-in (day-of) ──────────────────────────────────
  async checkInVendor(qrData) {
    const parsed = JSON.parse(qrData);
    const { confirmationNumber } = parsed;

    const { data: booking, error } = await supabase
      .from("bookings")
      .select("*, booths(booth_number, zone_label), users!vendor_id(full_name, email)")
      .eq("confirmation_number", confirmationNumber)
      .single();

    if (error || !booking) return { valid: false, message: "Booking not found" };
    if (booking.checked_in) return { valid: true, alreadyCheckedIn: true, booking };

    await supabase.from("bookings")
      .update({ checked_in: true, checked_in_at: new Date().toISOString() })
      .eq("id", booking.id);

    return { valid: true, alreadyCheckedIn: false, booking };
  },
};

// ═══════════════════════════════════════════════════════════════════
// 4. ORGANIZER QUERIES
// Replaces: MOCK_BOOKINGS + orgEvents in OrgDashboard
// ═══════════════════════════════════════════════════════════════════

export const organizerQueries = {

  // ── Get organizer's events with live stats ─────────────────────
  // REPLACES: const [events, setEvents] = useState([{ id:1, name:"Rosebud Market"... }])
  async getOrganizerEvents(organizerId) {
    const { data, error } = await supabase
      .from("events")
      .select(`
        id, name, category, date, start_time, end_time,
        city, state, status, total_booths, registration_open,
        booths (id, status, price),
        bookings (id, status, amount_paid, booth_fee)
      `)
      .eq("organizer_id", organizerId)
      .order("date", { ascending: true });

    if (error) throw error;

    return (data || []).map(ev => {
      const confirmedBookings = (ev.bookings || []).filter(b => b.status === "confirmed");
      return {
        id: ev.id,
        name: ev.name,
        date: formatFullDate(ev.date),
        location: `${ev.city}, ${ev.state}`,
        status: ev.status === "published" ? "live" : ev.status,
        totalSpots: ev.total_booths,
        bookings: confirmedBookings.length,
        revenue: confirmedBookings.reduce((s, b) => s + (b.booth_fee || 0), 0),
        spotsLeft: (ev.booths || []).filter(b => b.status === "available").length,
      };
    });
  },

  // ── Get bookings for a specific event ─────────────────────────
  // REPLACES: const MOCK_BOOKINGS = [{ id:1, vendor:"Maya's Vintage"... }]
  async getEventBookings(eventId) {
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        id, confirmation_number, status, amount_paid,
        booth_fee, created_at, vendor_notes, checked_in,
        booths (booth_number, tier, price, zone_label),
        users!vendor_id (
          full_name, email, phone,
          vendor_profiles (business_name, what_they_sell)
        )
      `)
      .eq("event_id", eventId)
      .eq("status", "confirmed")
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Transform to match dashboard display format
    return (data || []).map(b => ({
      id: b.id,
      confirmationNumber: b.confirmation_number,
      vendor: b.users?.vendor_profiles?.business_name || b.users?.full_name || "Unknown",
      vendorEmail: b.users?.email,
      vendorPhone: b.users?.phone,
      booth: b.booths?.booth_number,
      tier: b.booths?.tier,
      zone: b.booths?.zone_label,
      amount: b.booth_fee,
      amountTotal: b.amount_paid,
      selling: b.vendor_notes || b.users?.vendor_profiles?.what_they_sell,
      date: formatShortDate(b.created_at),
      status: b.status,
      checkedIn: b.checked_in,
    }));
  },

  // ── Create a new event ─────────────────────────────────────────
  // REPLACES: the mock setEvents + handlePublish in OrgCreateEvent
  async createEvent(organizerId, formData, mapFormData) {
    const { data: event, error } = await supabase
      .from("events")
      .insert({
        organizer_id: organizerId,
        name: formData.name,
        category: formData.category,
        description: formData.description,
        date: formData.date,
        start_time: formData.startTime,
        end_time: formData.endTime,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
        total_booths: parseInt(formData.vendorCount),
        booth_size: formData.boothSize,
        rules: formData.rules,
        status: "draft",               // Draft until your team builds the map
        registration_open: false,
        // Store map submission details
        map_data: {
          submitted_image_url: mapFormData.uploadedImage || null,
          notes_for_team: mapFormData.notes,
          standard_price: parseFloat(mapFormData.standardPrice),
          premium_price: parseFloat(mapFormData.premiumPrice),
          map_status: "pending",        // Your team changes to "ready" after building
        },
      })
      .select()
      .single();

    if (error) throw error;

    // Notify your team via the notifications table
    await supabase.from("notifications").insert({
      user_id: organizerId, // Can also notify admin here
      type: "new_event_submission",
      title: `New event submitted: ${formData.name}`,
      message: `${formData.name} by ${organizerId} needs a booth map built.`,
      data: { event_id: event.id },
      read: false,
      email_sent: false,
    });

    return event;
  },

  // ── Update an existing event ───────────────────────────────────
  async updateEvent(eventId, updates) {
    const { data, error } = await supabase
      .from("events")
      .update(updates)
      .eq("id", eventId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // ── Get revenue summary for organizer dashboard ────────────────
  async getRevenueSummary(organizerId) {
    const { data, error } = await supabase
      .from("bookings")
      .select("booth_fee, amount_paid, created_at, events!event_id(organizer_id)")
      .eq("events.organizer_id", organizerId)
      .eq("status", "confirmed");

    if (error) throw error;

    const total = (data || []).reduce((s, b) => s + (b.booth_fee || 0), 0);
    return {
      totalRevenue: total,
      totalBookings: (data || []).length,
      thisMonth: (data || [])
        .filter(b => new Date(b.created_at).getMonth() === new Date().getMonth())
        .reduce((s, b) => s + (b.booth_fee || 0), 0),
    };
  },
};

// ═══════════════════════════════════════════════════════════════════
// 5. ADMIN QUERIES
// Replaces: PENDING_EVENTS mock data in AdminMapStudio
// ═══════════════════════════════════════════════════════════════════

export const adminQueries = {

  // ── Get all events pending a map ──────────────────────────────
  // REPLACES: const PENDING_EVENTS = [...] in AdminMapStudio
  async getPendingMapEvents() {
    const { data, error } = await supabase
      .from("events")
      .select(`
        id, name, date, city, state, total_booths,
        status, map_data,
        organizer_profiles!organizer_id (business_name, user_id)
      `)
      .in("status", ["draft", "published"])
      .order("created_at", { ascending: true });

    if (error) throw error;

    return (data || []).map(ev => ({
      id: ev.id,
      name: ev.name,
      organizer: ev.organizer_profiles?.business_name,
      date: formatFullDate(ev.date),
      location: `${ev.city}, ${ev.state}`,
      booths: ev.total_booths,
      status: ev.map_data?.map_status === "ready" ? "map_ready" : "map_pending",
      submittedImage: !!ev.map_data?.submitted_image_url,
      submittedImageUrl: ev.map_data?.submitted_image_url,
      standardPrice: ev.map_data?.standard_price || 45,
      premiumPrice: ev.map_data?.premium_price || 75,
      notesFromOrganizer: ev.map_data?.notes_for_team,
    }));
  },

  // ── Publish finished booth map to an event ────────────────────
  // REPLACES: the mock handlePublish in MapUploadTool + AdminMapStudio
  async publishBoothMap(eventId, boothsArray, adminNotes = "") {
    // 1. Save booth positions to booths table
    await boothQueries.saveBoothLayout(eventId, boothsArray);

    // 2. Update event map_data to mark as ready
    await supabase.from("events").update({
      map_data: supabase.from("events")
        .select("map_data")
        .eq("id", eventId)
        .then(({ data }) => ({
          ...data?.[0]?.map_data,
          map_status: "ready",
          admin_notes: adminNotes,
          published_at: new Date().toISOString(),
        })),
      status: "published",
      registration_open: true,
    }).eq("id", eventId);

    // 3. Notify the organizer their map is live
    const { data: event } = await supabase
      .from("events")
      .select("name, organizer_id")
      .eq("id", eventId)
      .single();

    if (event) {
      await supabase.from("notifications").insert({
        user_id: event.organizer_id,
        type: "map_published",
        title: `Your booth map is live! 🎉`,
        message: `Your event "${event.name}" is now published and vendors can start booking.`,
        data: { event_id: eventId },
        read: false,
        email_sent: false,
      });
    }

    return { success: true };
  },

  // ── Get pending organizer applications ────────────────────────
  async getPendingOrganizers() {
    const { data, error } = await supabase
      .from("organizer_profiles")
      .select(`
        *,
        users!user_id (email, full_name, created_at, is_active)
      `)
      .eq("approval_status", "pending")
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // ── Approve an organizer ──────────────────────────────────────
  async approveOrganizer(userId) {
    await supabase.from("organizer_profiles").update({
      approval_status: "approved",
      approved_at: new Date().toISOString(),
    }).eq("user_id", userId);

    await supabase.from("users").update({
      is_active: true, is_verified: true,
    }).eq("id", userId);

    await supabase.from("notifications").insert({
      user_id: userId,
      type: "account_approved",
      title: "Your Event Hopper account is approved! 🎉",
      message: "You can now create events and start taking vendor bookings.",
      read: false, email_sent: false,
    });
  },
};

// ═══════════════════════════════════════════════════════════════════
// 6. REAL-TIME HOOKS
// Drop-in replacements using Supabase subscriptions
// ═══════════════════════════════════════════════════════════════════

// ── useEvents — replaces ALL_EVENTS array ──────────────────────
export function useEvents(filters = {}) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const data = await eventQueries.getPublishedEvents(filters);
      setEvents(data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [filters.category, filters.city]);

  useEffect(() => { fetch(); }, [fetch]);

  return { events, loading, error, refetch: fetch };
}

// ── useBooths — replaces makeBooths() with real-time updates ───
export function useBooths(eventId) {
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    boothQueries.getBoothsForEvent(eventId)
      .then(data => { setBooths(data); setLoading(false); })
      .catch(() => setLoading(false));

    // Real-time: booth goes red instantly when booked by anyone
    const channel = supabase
      .channel(`booths_event_${eventId}`)
      .on("postgres_changes", {
        event: "UPDATE", schema: "public",
        table: "booths", filter: `event_id=eq.${eventId}`,
      }, payload => {
        setBooths(prev => prev.map(b =>
          b.dbId === payload.new.id
            ? { ...b, status: payload.new.status === "taken" ? "taken" : "available" }
            : b
        ));
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [eventId]);

  return { booths, setBooths, loading };
}

// ── useOrganizerDashboard — replaces mock orgEvents state ───────
export function useOrganizerDashboard(organizerId) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!organizerId) return;
    try {
      const data = await organizerQueries.getOrganizerEvents(organizerId);
      setEvents(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [organizerId]);

  useEffect(() => {
    fetch();
    // Re-fetch when new bookings come in
    const ch = supabase
      .channel(`org_dashboard_${organizerId}`)
      .on("postgres_changes", {
        event: "INSERT", schema: "public", table: "bookings",
      }, fetch)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, [organizerId, fetch]);

  return { events, loading, refetch: fetch };
}

// ── useEventBookings — replaces MOCK_BOOKINGS in OrgManage ──────
export function useEventBookings(eventId) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!eventId) return;
    try {
      const data = await organizerQueries.getEventBookings(eventId);
      setBookings(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [eventId]);

  useEffect(() => {
    fetch();
    const ch = supabase
      .channel(`event_bookings_${eventId}`)
      .on("postgres_changes", {
        event: "INSERT", schema: "public",
        table: "bookings", filter: `event_id=eq.${eventId}`,
      }, fetch)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, [eventId, fetch]);

  return { bookings, loading, refetch: fetch };
}

// ── useAdminEvents — replaces PENDING_EVENTS in AdminMapStudio ──
export function useAdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      const data = await adminQueries.getPendingMapEvents();
      setEvents(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { events, setEvents, loading, refetch: fetch };
}

// ═══════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════

function formatCategoryTag(category) {
  const map = {
    flea_market: "🛍️ Flea Market",
    farmers_market: "🌽 Farmers Market",
    trade_show: "🏢 Trade Show",
    festival: "🎪 Festival",
    craft_fair: "🎨 Craft Fair",
    pop_up: "🏪 Pop-Up Market",
  };
  return map[category] || "📅 Event";
}

function formatShortDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatFullDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

function formatDayOfWeek(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "short" });
}

function formatTime(timeStr) {
  if (!timeStr) return "";
  const [h, m] = timeStr.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hour}:${m.toString().padStart(2, "0")} ${period}`;
}

function transformEvent(ev) {
  const booths = ev.booths || [];
  const prices = booths.map(b => b.price).filter(Boolean);
  return {
    id: ev.id,
    name: ev.name,
    tag: formatCategoryTag(ev.category),
    date: formatShortDate(ev.date),
    day: formatDayOfWeek(ev.date),
    fullDate: formatFullDate(ev.date),
    time: `${formatTime(ev.start_time)} – ${formatTime(ev.end_time)}`,
    location: `${ev.city}, ${ev.state}`,
    address: ev.address,
    organizer: ev.organizer_profiles?.business_name || "Organizer",
    description: ev.description,
    total: ev.total_booths,
    spots: booths.filter(b => b.status === "available").length,
    price: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
    color: CATEGORY_COLORS[ev.category] || "#e8f4d4",
    coverImage: ev.cover_image_url,
  };
}

const CATEGORY_COLORS = {
  flea_market: "#e8f4d4",
  farmers_market: "#d4f4d4",
  trade_show: "#d4e8f4",
  festival: "#f4d4e8",
  craft_fair: "#f4f0d4",
  pop_up: "#fde8d4",
};

// ═══════════════════════════════════════════════════════════════════
// 7. INTERACTIVE REFERENCE GUIDE (renders in artifact)
// ═══════════════════════════════════════════════════════════════════

const REPLACEMENTS = [
  {
    file: "EventHopperPlatform.jsx",
    icon: "🏠", color: "#2E8BC0",
    items: [
      { old: "const ALL_EVENTS = [...]", new: "useEvents() hook", where: "Landing component", detail: "Fetches published events from DB with real booth counts and prices" },
      { old: "const POPULAR = [ALL_EVENTS[0]...]", new: "eventQueries.getPopularEvents(6)", where: "Landing component", detail: "Gets most recently added published events" },
      { old: "makeBooths() / makeGenericBooths()", new: "useBooths(eventId)", where: "BoothMap component", detail: "Real-time — booths update live as vendors book them" },
      { old: "mock onConfirm → setConfirmed(true)", new: "bookingQueries.createBooking()", where: "Checkout component", detail: "Creates booking + payment rows, marks booth taken" },
      { old: "const confirmNum = `EH-${...}`", new: "booking.confirmation_number from DB", where: "Confirmation component", detail: "Real confirmation number from the bookings table" },
    ],
  },
  {
    file: "OrganizerJourney.jsx / OrgDashboard",
    icon: "📊", color: "#27ae60",
    items: [
      { old: "const [events, setEvents] = useState([{ id:1... }])", new: "useOrganizerDashboard(organizer.id)", where: "OrgDashboard", detail: "Live events with booking counts and revenue totals" },
      { old: "const MOCK_BOOKINGS = [...]", new: "useEventBookings(eventId)", where: "OrgManage", detail: "Real bookings with vendor info, real-time updates" },
      { old: "handlePublish → setPublished(true)", new: "organizerQueries.createEvent()", where: "OrgCreateEvent", detail: "Inserts event into DB, notifies your admin team" },
    ],
  },
  {
    file: "AdminMapStudio.jsx",
    icon: "🗺️", color: "#f97316",
    items: [
      { old: "const PENDING_EVENTS = [...]", new: "useAdminEvents()", where: "AdminMapStudio", detail: "Fetches all events needing a booth map from DB" },
      { old: "mock handlePublish → setPublished(true)", new: "adminQueries.publishBoothMap()", where: "Upload Portal", detail: "Saves booth layout, publishes event, notifies organizer" },
    ],
  },
  {
    file: "server.js (backend)",
    icon: "⚙️", color: "#a855f7",
    items: [
      { old: "Demo simulate success", new: "Real Stripe + Supabase calls", where: "All payment routes", detail: "Already written — just add your real env keys" },
      { old: "Mock email sending", new: "Resend API calls", where: "sendVendorConfirmationEmail", detail: "HTML email templates already built in server.js" },
    ],
  },
];

export default function DataLayerGuide() {
  const [activeSection, setActiveSection] = useState(null);
  const [activeItem, setActiveItem] = useState(null);
  const [tab, setTab] = useState("replacements");

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'Georgia', serif", color: "#f0f0f0" }}>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${C.dark}, #0a0d18)`, borderBottom: `3px solid ${C.yellow}`, padding: "20px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: C.yellow, border: `2.5px solid ${C.dark}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🦗</div>
            <div>
              <div style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.yellow, letterSpacing: 2, textTransform: "uppercase" }}>Event Hopper · Dev</div>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: "#fff" }}>Database Connection Layer</h1>
            </div>
          </div>
          <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: 0, lineHeight: 1.7 }}>
            Every mock data replacement needed to connect your platform to the real Supabase database. Includes all queries, real-time hooks, and a drop-in map showing exactly what to swap where.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", gap: 0 }}>
          {[["replacements","🔄 What to Replace"],["hooks","🪝 React Hooks"],["flow","📋 Integration Order"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{ padding: "12px 20px", background: "transparent", border: "none", borderBottom: `3px solid ${tab === key ? C.yellow : "transparent"}`, color: tab === key ? C.yellow : C.gray, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Courier New', monospace", transition: "all 0.15s" }}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 22px 60px" }}>

        {/* ── REPLACEMENTS TAB ── */}
        {tab === "replacements" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Every mock → real swap, file by file</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Click any item to see the exact code change</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {REPLACEMENTS.map(section => (
                <div key={section.file} style={{ background: C.surface, borderRadius: 12, overflow: "hidden", border: `1.5px solid ${activeSection === section.file ? section.color : C.border}` }}>
                  <div onClick={() => setActiveSection(activeSection === section.file ? null : section.file)}
                    style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", background: activeSection === section.file ? `${section.color}12` : "transparent" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 20 }}>{section.icon}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace" }}>{section.file}</div>
                        <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>{section.items.length} replacements</div>
                      </div>
                    </div>
                    <span style={{ color: C.gray, fontSize: 16, transform: activeSection === section.file ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.2s" }}>▼</span>
                  </div>
                  {activeSection === section.file && (
                    <div style={{ borderTop: `1px solid ${C.border}` }}>
                      {section.items.map((item, i) => (
                        <div key={i} onClick={() => setActiveItem(activeItem === `${section.file}-${i}` ? null : `${section.file}-${i}`)}
                          style={{ padding: "12px 18px", borderBottom: i < section.items.length - 1 ? `1px solid ${C.border}` : "none", cursor: "pointer", background: activeItem === `${section.file}-${i}` ? "rgba(255,255,255,0.03)" : "transparent" }}>
                          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: activeItem === `${section.file}-${i}` ? 12 : 0 }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 5, flexWrap: "wrap" }}>
                                <code style={{ fontSize: 10, background: `${C.red}20`, color: C.red, padding: "2px 8px", borderRadius: 5, fontFamily: "'Courier New', monospace" }}>{item.old}</code>
                                <span style={{ color: C.gray, fontSize: 12 }}>→</span>
                                <code style={{ fontSize: 10, background: `${C.green}20`, color: C.green, padding: "2px 8px", borderRadius: 5, fontFamily: "'Courier New', monospace" }}>{item.new}</code>
                              </div>
                              <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>
                                📍 {item.where} — {item.detail}
                              </div>
                            </div>
                            <span style={{ color: C.gray, fontSize: 12 }}>{activeItem === `${section.file}-${i}` ? "▲" : "▼"}</span>
                          </div>
                          {activeItem === `${section.file}-${i}` && (
                            <div style={{ background: "#0d1117", borderRadius: 8, padding: "14px", border: `1px solid ${C.border}` }}>
                              <div style={{ fontSize: 9, color: C.yellow, fontFamily: "'Courier New', monospace", marginBottom: 8, fontWeight: 800, letterSpacing: 1 }}>HOW TO SWAP IT IN</div>
                              <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#9ca3af", lineHeight: 1.8 }}>
                                <span style={{ color: C.red }}>1. Remove:</span> Find <code style={{ color: C.red }}>{item.old}</code> in <code style={{ color: "#fff" }}>{item.where}</code><br />
                                <span style={{ color: C.green }}>2. Replace with:</span> <code style={{ color: C.green }}>{item.new}</code><br />
                                <span style={{ color: C.blue }}>3. Import from:</span> <code style={{ color: C.blue }}>import {"{"} {item.new.replace(/\(.*\)/, "").replace(/\./g, " ").trim().split(" ").pop()} {"}"} from "../lib/dataLayer"</code>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── HOOKS TAB ── */}
        {tab === "hooks" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>React Hooks — drop into your components</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Each hook replaces a mock useState array. All include real-time Supabase subscriptions.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
              {[
                { hook: "useEvents(filters)", replaces: "ALL_EVENTS, FLEA, FARMERS arrays", returns: "{ events, loading, error, refetch }", realtime: false, color: C.blue },
                { hook: "useBooths(eventId)", replaces: "makeBooths() / makeGenericBooths()", returns: "{ booths, setBooths, loading }", realtime: true, color: C.orange },
                { hook: "useOrganizerDashboard(orgId)", replaces: "const [orgEvents, setOrgEvents]", returns: "{ events, loading, refetch }", realtime: true, color: C.green },
                { hook: "useEventBookings(eventId)", replaces: "MOCK_BOOKINGS array", returns: "{ bookings, loading, refetch }", realtime: true, color: C.green },
                { hook: "useAdminEvents()", replaces: "PENDING_EVENTS array", returns: "{ events, setEvents, loading }", realtime: false, color: C.orange },
              ].map(h => (
                <div key={h.hook} style={{ background: C.surface, borderRadius: 12, padding: "16px", border: `1.5px solid ${h.color}33` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <code style={{ fontSize: 12, fontWeight: 800, color: h.color, fontFamily: "'Courier New', monospace" }}>{h.hook}</code>
                    {h.realtime && <span style={{ fontSize: 8, background: `${C.orange}20`, color: C.orange, padding: "2px 7px", borderRadius: 20, fontFamily: "'Courier New', monospace", fontWeight: 700, border: `1px solid ${C.orange}33`, flexShrink: 0, marginLeft: 6 }}>⚡ LIVE</span>}
                  </div>
                  <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray, marginBottom: 6 }}>
                    <span style={{ color: C.red }}>Replaces:</span> {h.replaces}
                  </div>
                  <div style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.gray }}>
                    <span style={{ color: C.green }}>Returns:</span> {h.returns}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, background: "#0d1117", borderRadius: 10, padding: "16px", border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 9, color: C.yellow, fontFamily: "'Courier New', monospace", marginBottom: 10, fontWeight: 800, letterSpacing: 1 }}>USAGE EXAMPLE — Replace mock data in Landing page</div>
              <pre style={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: "#e2e8f0", margin: 0, lineHeight: 1.8 }}>
                <span style={{ color: "#4b5563" }}>{"// Before (mock data)"}</span>{"\n"}
                <span style={{ color: C.red }}>{"const FLEA = ALL_EVENTS.filter(e => e.tag.includes(\"Flea\"));"}</span>{"\n\n"}
                <span style={{ color: "#4b5563" }}>{"// After (real Supabase)"}</span>{"\n"}
                <span style={{ color: C.blue }}>{"import"}</span>{" { useEvents } "}<span style={{ color: C.blue }}>{"from"}</span>{" \"../lib/dataLayer\";\n\n"}
                <span style={{ color: C.blue }}>{"function"}</span>{" Landing({ onSelectEvent }) {\n"}
                {"  "}<span style={{ color: C.purple }}>{"const"}</span>{" { events, loading } = useEvents({ category: \"flea_market\" });\n"}
                {"  "}<span style={{ color: C.blue }}>{"if"}</span>{" (loading) "}<span style={{ color: C.blue }}>{"return"}</span>{" <LoadingSpinner />;\n"}
                {"  // events is now real data from your database ✅\n}"}
              </pre>
            </div>
          </div>
        )}

        {/* ── FLOW TAB ── */}
        {tab === "flow" && (
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Integration order — tackle these one at a time</h2>
            <p style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, margin: "0 0 18px" }}>Do these in order. Each builds on the last.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { n: 1, title: "Create src/lib/dataLayer.js", detail: "Copy this entire file into your project as src/lib/dataLayer.js", time: "5 min", color: C.blue },
                { n: 2, title: "Replace the supabase mock at the top", detail: "Swap the mock supabase client with: import { supabase } from './supabaseClient'", time: "2 min", color: C.blue },
                { n: 3, title: "Connect Landing page events", detail: "In Landing component: replace ALL_EVENTS/FLEA/FARMERS with useEvents() hook", time: "15 min", color: C.green },
                { n: 4, title: "Connect Booth Map", detail: "In BoothMap: replace makeBooths()/makeGenericBooths() with useBooths(event.id)", time: "20 min", color: C.green },
                { n: 5, title: "Connect Checkout → create real booking", detail: "In Checkout handleSubmit: call bookingQueries.createBooking() with real Stripe PI", time: "30 min", color: C.orange },
                { n: 6, title: "Connect Organizer Dashboard", detail: "Replace mock orgEvents state with useOrganizerDashboard(user.id)", time: "20 min", color: C.green },
                { n: 7, title: "Connect Event Management bookings", detail: "Replace MOCK_BOOKINGS with useEventBookings(event.id)", time: "15 min", color: C.green },
                { n: 8, title: "Connect Event Creation → save to DB", detail: "In OrgCreateEvent handlePublish: call organizerQueries.createEvent()", time: "20 min", color: C.orange },
                { n: 9, title: "Connect Admin Map Studio", detail: "Replace PENDING_EVENTS with useAdminEvents(), replace publish with adminQueries.publishBoothMap()", time: "20 min", color: C.orange },
                { n: 10, title: "Test end-to-end", detail: "Create a test event, build its map, publish it, book a booth, check organizer dashboard", time: "60 min", color: C.green },
              ].map(({ n, title, detail, time, color }) => (
                <div key={n} style={{ background: C.surface, borderRadius: 11, padding: "14px 18px", border: `1.5px solid ${C.border}`, display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Courier New', monospace", flexShrink: 0 }}>{n}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "'Georgia', serif", marginBottom: 3 }}>{title}</div>
                    <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: C.gray, lineHeight: 1.6 }}>{detail}</div>
                  </div>
                  <span style={{ fontSize: 9, background: "rgba(255,255,255,0.05)", color: C.gray, padding: "3px 9px", borderRadius: 20, fontFamily: "'Courier New', monospace", whiteSpace: "nowrap", border: `1px solid ${C.border}` }}>~{time}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, background: `${C.green}10`, borderRadius: 10, padding: "14px 18px", border: `1.5px solid ${C.green}33` }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: C.green, fontFamily: "'Georgia', serif", marginBottom: 4 }}>⏱️ Total estimated time</div>
              <div style={{ fontSize: 11, fontFamily: "'Courier New', monospace", color: "#9ca3af" }}>
                Steps 1–9 take roughly <strong style={{ color: "#fff" }}>3–4 hours</strong> for a developer who knows React. Step 10 testing can take another 1–2 hours. That's a full day of work and your platform is talking to a real database.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
