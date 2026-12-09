/* ─────────────────────────────────────────────────────────────────────────
 * My Optus app (demo) — config. Mobile, home internet and devices.
 *
 * This is the ONE file you edit to flip the app from local mock to live SP.
 * MOCK_MODE false loads the Data 360 Web SDK beacon and lets Salesforce
 * Personalization serve the DH decision into the "For you" hero.
 * ───────────────────────────────────────────────────────────────────────── */
window.DEMO_CONFIG = {
  MOCK_MODE: false,

  // Shown in the header / footer. Pure cosmetics.
  BRAND: "Optus",

  // Beacon from the 4b Website/App connector (harness shared across demos).
  BEACON_URL: "https://cdn.c360a.salesforce.com/beacon/c360a/5e39738b-7dd0-46b3-b82d-10a7983da2fd/scripts/c360a.min.js",

  // API name of the SP personalization point that serves the app slot.
  // Generic on purpose — ONE point serves every demo vertical.
  PERSONALIZATION_POINT: "DA_Perso_Point",

  // Engagement channel passed as dynamic context to the recommender rules.
  CHANNEL: "Web",

  // Data 360 Decisioning API endpoint (tenant endpoint + /personalization/decisions).
  DECISION_ENDPOINT: "https://mm4gcmjwmzrwcnjzm02g8n3bg0.c360a.salesforce.com/personalization/decisions",

  // Data space the personalization point lives in (profile graph scope).
  DATASPACE: "default",

  // Live re-poll interval (ms) for the "For you" slot. The flip beat: fire a
  // fresh arbitration -> the new offer swaps into the hero.
  POLL_MS: 4000,

  // Where the logged-in "For you" hero sources its offer:
  //   "fallback" -> ALWAYS render the local per-persona home offer (app.js
  //                 FALLBACK_OFFER). Guaranteed-clean Optus mock-up, no
  //                 Data Cloud dependency.
  //   "auto"     -> prefer the live SP decision, but only accept it when the
  //                 served offer is a known Optus offer (brand token); else
  //                 show the local one. Safe (never serves a ghost) AND live.
  //   "live"     -> trust whatever SP serves, no Optus guard.
  HERO_SOURCE: "auto",

  // How the "For you" slot renders the SP decision: "treatment" drops the
  // hydrated card in whole; "fields" paints the native hero from fields.
  RENDER_MODE: "fields",

  // Catalogue = Optus shop categories. One fund, many covers —
  // hospital, extras and combined plus ambulance and overseas. Browsing a cover
  // sends a Product Browse engagement event (SP re-shapes in session).
  CATALOG: {
    phones: {
      id: "PROD_PHONES", category: "CAT_PHONES", label: "Phones",
      sub: "iPhone 18 Pro and more", price: "from $0 upfront",
      img: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80&auto=format&fit=crop"
    },
    sim: {
      id: "PROD_SIM", category: "CAT_SIM", label: "SIM Plans",
      sub: "Bring your own phone", price: "see plans",
      img: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=600&q=80&auto=format&fit=crop"
    },
    home: {
      id: "PROD_HOME", category: "CAT_HOME", label: "Home Internet",
      sub: "nbn and 5G Home Internet", price: "see plans",
      img: "https://images.unsplash.com/photo-1606904825846-647eb07f5be2?w=600&q=80&auto=format&fit=crop"
    },
    watch: {
      id: "PROD_WATCH", category: "CAT_WATCH", label: "Watches",
      sub: "Apple Watch Series 12", price: "New",
      img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80&auto=format&fit=crop"
    },
    tablet: {
      id: "PROD_TABLET", category: "CAT_TABLET", label: "Tablets",
      sub: "iPad with its own data", price: "see deals",
      img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80&auto=format&fit=crop"
    }
  }
};
