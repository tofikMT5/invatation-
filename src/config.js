// ─────────────────────────────────────────────────────────────────────────────
//  THE ONLY FILE YOU NEED TO EDIT.
//  Every name, date and link on the invitation is built from here.
//  Anything left as `null` is hidden gracefully until you fill it in.
// ─────────────────────────────────────────────────────────────────────────────
export const INVITE = {
  // Final https address after you upload the site (needed for the WhatsApp preview picture).
  // Example: "https://tofik-aksha.netlify.app"
  siteUrl: "https://tofikmt5.github.io/invatation-",

  couple: { groom: "Tofik", bride: "Aksha" },

  event: {
    title: "Chudi Rasm",
    subtitle: "The Bangle Ceremony",
    // Date + start time in India time. Example: "2026-12-20T17:00:00+05:30"
    dateISO: null,
    durationMinutes: 180,
    timeNote: "onwards",          // shown after the time ("5:00 pm onwards"); "" for the exact time only
    venueName: "Khamera",
    address: null,                // full address, shown under the venue name
    mapsUrl: null,                // Google Maps share link (enables the "Get directions" button)
    dressCode: null               // optional, e.g. "Green & gold"
  },

  families: {
    surname: null,                // optional; leave null to show first names only
    groom: {
      parents: ["Salim", "Mubina"],
      siblings: [{ name: "Toshif", relation: "Brother" }]
    },
    bride: {
      parents: ["Sameer", "Rizwana"],
      siblings: [
        { name: "Ashmira", relation: "Sister" },
        { name: "Ayman", relation: "Brother" }
      ]
    }
  },

  rsvp: {
    whatsappNumber: null,         // digits with country code, e.g. "919XXXXXXXXX"
    rsvpBy: null,                 // e.g. "15 December 2026" (optional)
    webhookUrl: null,             // optional Google Apps Script / Web3Forms URL to also collect replies
    maxGuests: 6
  },

  features: {
    islamicElements: true         // Bismillah, Arabic dua, Urdu line, "Assalamu Alaikum" - one switch
  },

  // Only used when the link is opened with ?demo=1 (to preview every scene before real details exist).
  demo: {
    dateISO: "2026-12-20T17:00:00+05:30",
    address: "Full venue address will appear here",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Khamera",
    rsvpBy: "15 December 2026",
    guest: "Ayesha Khala"
  }
};
