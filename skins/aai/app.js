/* ─────────────────────────────────────────────────────────────────────────
 * Storefront — personalization logic (vertical-agnostic harness).
 *
 * Architecture this site demonstrates (the realistic combo):
 *   DH (outbound)  : arbitrates per individual under contact policy / cross-
 *                    domain rules, writes the winning offer into Data 360.
 *                    -> this is the FRAME the visitor inherits on arrival, and
 *                       it is the SAME creative the outbound channel (email)
 *                       already delivered. Inbound == outbound.
 *   SP (inbound)   : serves that frame instantly via a Personalization Point,
 *                    reading the DH decision off the Real-Time profile graph.
 *
 * ZERO per-demo code. This file knows NOTHING about offers, verticals, or
 * creative. The Personalization Point returns the fully-hydrated treatment
 * (heading / body / CTA / image), and we just render whatever comes back.
 * A new demo = publish new Offer Treatments + fire arbitration + swap
 * config.js branding. No edits here, ever.
 *
 * MOCK_MODE renders a neutral placeholder so the shell is demoable with no org.
 * ───────────────────────────────────────────────────────────────────────── */
(function () {
  const cfg = window.DEMO_CONFIG;

  // Personas = identities only (Contact Ids + display labels). No offer
  // knowledge — the decision for each is served live by SP. Swapping personas
  // per demo is a config concern, not a code concern; kept here for the demo
  // switcher convenience only.
  // AA Insurance re-skin: the "account" is an insurance customer profile —
  // policies, AA Insurance Rewards and recent activity the engine reads to
  // decide the next best step. Contact Ids are the 4b personas created by
  // scripts/apex/build_aai_personas.apex (paste the printed Ids below; see
  // docs/aai-demo-runsheet.md "Storefront").
  const MIA_ID    = "003g700000tOvNFAA0";
  const ROBYN_ID  = "003g700000tOvNGAA0";
  const WIREMU_ID = "003g700000tOvNHAA0";
  const PERSONAS = [
    { id: MIA_ID, name: "Mia Tane", tag: "First car · quote saved · moving to Wellington",
      account: {
        since: "Grey Lynn, Auckland · quote saved last night", tier: "AA Insurance Rewards · Explorer",
        stats: [
          { value: "750", label: "Rewards points" },
          { value: "$13.80/wk", label: "Saved quote" },
          { value: "Wellington", label: "Moving soon" }
        ],
        policies: [
          { kind: "Saved quote", label: "Car + contents bundle", ref: "2017 Mazda 2 GSX · NKR218",
            premium: "$13.80 a week", status: "Finish by Friday" },
          { kind: "Contents", label: "Laptop + flat contents", ref: "$15,000 · in the bundle",
            premium: "Covered anywhere in NZ", status: "In your quote" }
        ],
        activity: [
          { what: "Asked an AI about first-car cover", when: "Last night", amt: "Arrived from ChatGPT" },
          { what: "Quote started · car + contents", when: "Last night", amt: "0:42 to price" },
          { what: "Read: moving house and your cover", when: "Last week", amt: "Blog" }
        ]
      } },
    { id: ROBYN_ID, name: "Robyn Hale", tag: "18 years · car, home, contents · renewal in 45 days",
      account: {
        since: "AA Insurance customer since 2008 · Tauranga", tier: "AA Member · Premier",
        stats: [
          { value: "18 yrs", label: "Without a claim" },
          { value: "3", label: "Policies" },
          { value: "45 days", label: "To renewal" }
        ],
        policies: [
          { kind: "Car", label: "Comprehensive · 2019 Toyota RAV4", ref: "Agreed value",
            premium: "Renews in 45 days", status: "Review due", renewsInDays: 45 },
          { kind: "Home + contents", label: "Home and contents package", ref: "Tauranga",
            premium: "Renews in 45 days", status: "Review due", renewsInDays: 45 }
        ],
        activity: [
          { what: "Called us · asked about her renewal", when: "Today", amt: "Contact centre" },
          { what: "Renewal notice sent", when: "3 days ago", amt: "Email" },
          { what: "Bach insured elsewhere · renewal arrived", when: "This week", amt: "Omokoroa" }
        ]
      } },
    { id: WIREMU_ID, name: "Wiremu Parata", tag: "Car claim open · courtesy car in use",
      account: {
        since: "AA Insurance customer since 2020 · Christchurch", tier: "Claim in progress",
        stats: [
          { value: "Open", label: "Car claim" },
          { value: "Day 6", label: "At the repairer" },
          { value: "In use", label: "Courtesy car" }
        ],
        policies: [
          { kind: "Claim", label: "Car claim · rear-ended at the lights", ref: "Approved repairer",
            premium: "Repairs under way", status: "In progress" },
          { kind: "Car", label: "Comprehensive · 2016 Mazda CX-5", ref: "Agreed value",
            premium: "Lifetime repair guarantee", status: "Active" }
        ],
        activity: [
          { what: "Repairer update · parts ordered", when: "Today", amt: "Claims team" },
          { what: "Courtesy car collected", when: "5 days ago", amt: "Christchurch" },
          { what: "Claim lodged", when: "6 days ago", amt: "0800 500 213" }
        ]
      } }
  ];

  // Neutral local sample for MOCK_MODE / offline shell. Deliberately generic —
  // no demo-specific offer copy, so this file stays vertical-agnostic.
  const MOCK_ITEM = {
    OfferHeading__c: "Your personalised offer appears here",
    OfferBody__c: "Set <strong>MOCK_MODE: false</strong> in config.js to serve a live decision from Salesforce Personalization.",
    CallToActionText__c: "Get a quote",
    CallToActionUrl__c: "#",
    ImageUrl__c: "https://www.aainsurance.co.nz/i/Motor_Hero_Homepage_895x600.jpg?xid=70piar1ns1oi|60TtPf71C7SyOqtr7sQ71T|707acbce1062d5dc2f7342de1ee027bc&w=1000&q=75",
    OfferId__c: "SAMPLE"
  };

  // Generic, UN-PERSONALISED opening offer shown to an anonymous visitor (no
  // identity selected). Picking a customer swaps this for the DH-arbitrated,
  // SP-served personal offer (the inbound-parity beat).
  const GENERIC_OFFER = {
    eyebrow: "AA Insurance",
    heading: "Car, home and contents insurance, made simple.",
    body: "<strong>New Zealand's most trusted brand for Car, Home and Contents Insurance.</strong> Sign in and your next step re-shapes to you.",
    cta: "Get a quote",
    url: "#",
    img: "https://www.aainsurance.co.nz/i/Motor_Hero_Homepage_895x600.jpg?xid=70piar1ns1oi|60TtPf71C7SyOqtr7sQ71T|707acbce1062d5dc2f7342de1ee027bc&w=1000&q=75"
  };

  // Local creative per AAI offer code (AA_*), same copy family as the RTOM
  // treatments — used for the per-persona fallback and to fill an image if a
  // live serve carries none. A live SP decision ALWAYS overrides the fallback.
  const OFFER_CREATIVE = {
    AA_FIRST_CAR: { eyebrow: "First-car cover", heading: "Your first car, covered before you drive it home",
      body: "Comprehensive cover for first-time drivers: <strong>agreed value cover and a lifetime repair guarantee</strong>, with your excess explained in plain English.",
      cta: "Get a quote", img: "https://www.aainsurance.co.nz/i/880x580-px-AAI_website_tile_Young_Drivers_Road_Ready.jpg?xid=70piar1ns1oi|EkvP2bC0VNI9DaToyANWW|ca2fba511230779377302cec2661458b&w=1000&q=75" },
    AA_CONTENTS: { eyebrow: "Renters cover", heading: "Renting? Cover your stuff from $4 a week",
      body: "Your <strong>laptop, phone and e-scooter</strong> covered at the flat and when you are out and about, anywhere in New Zealand.",
      cta: "Get a quote", img: "https://www.aainsurance.co.nz/i/3W3A9137_800x600.jpg?xid=70piar1ns1oi|5VMOejO58vlZqJdWZM8OqI|5797f8f36c2f4c2ac9d18f8da0378ee9&w=1000&q=75" },
    AA_TRAVEL: { eyebrow: "AA Insurance Rewards", heading: "Heading away? 10 percent off travel insurance",
      body: "As a Rewards member you get <strong>10 percent off travel insurance</strong>, with 24/7 emergency help.",
      cta: "Get a quote", img: "https://www.aainsurance.co.nz/i/Get_you_sorted_768w.png?xid=70piar1ns1oi|3n7fNcUdAq7VB1rSEK1YCS|5132ee9875615307f86c6e22c3beae0f&w=1000&q=75" },
    AA_QUOTE_SAVED: { eyebrow: "Your saved quote", heading: "Your car and contents quote is saved",
      body: "<strong>$13.80 a week</strong> for your Mazda and your contents. Buy this week and get <strong>500 bonus points</strong>.",
      cta: "Finish my quote", img: "https://www.aainsurance.co.nz/i/First_Keys_Hero_Homepage_880x580v2.png?xid=70piar1ns1oi|3ZpyrZk5XqpJyGMgjboqzJ|507b56e1d60908398879c7d369565b6a&w=1000&q=75" },
    AA_RW_QUESTS: { eyebrow: "AA Insurance Rewards", heading: "Two quests to go: 600 more points",
      body: "Add your licence photo and save AA Roadservice to finish your welcome quests.",
      cta: "Finish my quests", img: "https://www.aainsurance.co.nz/i/Wear_and_tear_768w.png?xid=70piar1ns1oi|zX7oPduPCGOpMGjo02D63|d3d3395ae38c96e2a5bac39e95186cec&w=1000&q=75" },
    AA_LOYALTY_CREDIT: { eyebrow: "Your renewal", heading: "Your renewal, explained, with a loyalty credit",
      body: "18 years without a claim. We have applied a <strong>loyalty credit</strong> and explained every change line by line.",
      cta: "See my renewal", img: "https://www.aainsurance.co.nz/i/Own_the_Home_Hero_Homepage_900x720.png?xid=70piar1ns1oi|76EaRZqLrvP2Iz8CgJenH3|f5383a0ec22501aa3a3a2335f74acd1b&w=1000&q=75" },
    AA_CLAIM_CARE: { eyebrow: "Your claim", heading: "Your claim: what happens next",
      body: "Your car is with an <strong>approved repairer</strong> and your courtesy car is sorted. Track every step in the app.",
      cta: "Track my claim", img: "https://www.aainsurance.co.nz/i/Car_pickup_768w.png?xid=70piar1ns1oi|4VhkCWjAyhSkpa6pHMsG2F|dbb8af19df6e50a7d618d98ec0f9ac65&w=1000&q=75" }
  };

  // Per-persona local offer shown when the live serve has not resolved yet
  // (fresh identity, item graph mid-refresh). Keyed by Contact Id -> offer code.
  const FALLBACK_CODE = {
    [MIA_ID]:    "AA_FIRST_CAR",      // Mia — first-car cover (Beat 3 flips to contents)
    [ROBYN_ID]:  "AA_LOYALTY_CREDIT", // Robyn — renewal in 45 days
    [WIREMU_ID]: "AA_CLAIM_CARE"      // Wiremu — open claim: care only
  };
  const FALLBACK_OFFER = {};
  Object.keys(FALLBACK_CODE).forEach(id => {
    const c = OFFER_CREATIVE[FALLBACK_CODE[id]];
    if (c) FALLBACK_OFFER[id] = Object.assign({ url: "#", code: FALLBACK_CODE[id] }, c);
  });

  // Accept a live SP decision only when it serves an AAI offer, so a stale
  // serve from a previous demo vertical (Westpac, NRMA, telco) is ignored and
  // the local offer shows instead. Offer Ids churn on every rebuild, so we key
  // on the AA_ offer code or the AA Insurance brand token in the treatment.
  const AAI_OFFER_IDS = new Set([]);   // optional exact 15-char Id guard
  const OTHER_BRANDS = /\b(westpac|nrma|my nrma|suncorp|medibank|bupa|telco|ampol|chargefox)\b/i;
  function codeOf(item) {
    const txt = [pick(item, "OfferTreatmentCode__c"), pick(item, "OfferCode__c", "offerCode"),
                 pick(item, "Id__c"), pick(item, "TreatmentOutput__c", "treatmentOutput")].join(" ");
    const m = /\bAA_[A-Z0-9_]+/.exec(txt);
    return m ? m[0].replace(/_(EMAIL|SMS|PUSH|WEB)$/, "") : null;
  }
  function isBrandItem(item) {
    const oid = pick(item, "OfferId__c", "offerId");
    if (oid && AAI_OFFER_IDS.has(String(oid).substring(0, 15))) return true;
    const txt = ((pick(item, "TreatmentOutput__c", "treatmentOutput") || "") + " " +
                (pick(item, "OfferHeading__c", "offerHeading") || "") + " " +
                (pick(item, "OfferBody__c", "offerBody") || ""))
                .replace(/https?:\/\/[^\s"'<>)]+/g, " ");   // ignore URLs (AAI images are hosted on the telco-storefront site)
    if (/AA Insurance|aainsurance/i.test(txt) || codeOf(item)) return true;
    if (OTHER_BRANDS.test(txt)) return false;           // leftover Westpac / NRMA / telco serve
    return !!codeOf(item) || /aa insurance|aainsurance/i.test(txt);
  }

  const CAT_LABEL = {
    CAT_CAR: "Car", CAT_CONTENTS: "Contents", CAT_HOME: "Home",
    CAT_TRAVEL: "Travel", CAT_CLAIMS: "Help"
  };

  let state = { individualId: "", lastCategory: null, lastDecision: null };
  let pollTimer = null;

  /* ---------- response mapping (vertical-agnostic) ---------- */
  // Pull the first non-empty value across possible field-name casings the SDK
  // might hand back (DMO __c names, camelCase, or plain).
  function pick(item, ...names) {
    for (const n of names) {
      if (item && item[n] != null && item[n] !== "") return item[n];
    }
    return null;
  }
  // The catalog graph carries no standalone image on this org, so extract the
  // <img src> out of the hydrated TreatmentOutput HTML (always present).
  function imageFromTreatment(html) {
    if (!html) return null;
    const m = /<img[^>]+src=["']([^"']+)["']/i.exec(html);
    return m ? m[1] : null;
  }

  /* ---------- rendering ---------- */
  function renderItem(item, source) {
    if (!item) return renderEmpty(source);

    // Default path: drop the fully-hydrated treatment card in whole. It already
    // carries image + heading + body + CTA, identical to the outbound email.
    // Set RENDER_MODE:"fields" in config.js to render into the native hero
    // instead (structured fields; needs an image, see dropInTreatment note).
    const treatment = pick(item, "TreatmentOutput__c", "treatmentOutput");
    if (cfg.RENDER_MODE !== "fields" && treatment) {
      return dropInTreatment(treatment, source, item);
    }

    const heading = pick(item, "OfferHeading__c", "offerHeading", "heading") || "";
    const body    = pick(item, "OfferBody__c", "offerBody", "body") || "";
    const cta     = pick(item, "CallToActionText__c", "callToActionText", "cta") || "Learn more";
    const url     = pick(item, "CallToActionUrl__c", "callToActionUrl") || "#";
    const liveCode = codeOf(item);
    const img     = pick(item, "ImageUrl__c", "imageUrl")
                    || imageFromTreatment(pick(item, "TreatmentOutput__c", "treatmentOutput"))
                    || (liveCode && OFFER_CREATIVE[liveCode] && OFFER_CREATIVE[liveCode].img);
    const code    = liveCode || pick(item, "OfferId__c", "OfferTreatmentCode__c", "Id__c") || "—";

    setEyebrow("Recommended for you"); // personalised again (generic reset)
    document.getElementById("offer-heading").textContent = heading;
    document.getElementById("offer-body").innerHTML = body; // body carries <strong>/entities
    const ctaEl = document.getElementById("offer-cta");
    ctaEl.textContent = cta;
    ctaEl.setAttribute("href", url);
    document.getElementById("offer-code").textContent = code;
    document.getElementById("offer-source").textContent = source;

    const art = document.getElementById("offer-art");
    if (img) {
      art.style.backgroundImage =
        `linear-gradient(120deg, rgba(9,67,143,.35), rgba(9,67,143,.0)), url('${img}')`;
    }

    state.lastDecision = {
      offerId: pick(item, "OfferId__c"),
      treatment: pick(item, "Id__c", "OfferTreatmentCode__c"),
      heading, source,
      individualId: state.individualId || "anonymous",
      channel: cfg.CHANNEL, ts: new Date().toISOString()
    };
    document.getElementById("decision-json").textContent =
      JSON.stringify(state.lastDecision, null, 2);
  }

  // Populate the logged-in AA Insurance customer summary from the selected persona.
  // Demo dressing only — this is NOT SP/decision data; it just makes the offer
  // land inside a believable account context. Hidden when anonymous.
  function renderAccount(persona) {
    const panel = document.getElementById("account-summary");
    if (!panel) return;
    const a = persona && persona.account;
    if (!a) { panel.hidden = true; const act = document.getElementById("acct-activity"); if (act) act.hidden = true; return; }

    document.getElementById("acct-avatar").textContent = (persona.name || "s").trim()[0];
    document.getElementById("acct-name").textContent = (persona.name || "").split(" ")[0];
    document.getElementById("acct-since").textContent = a.since || "Welcome back";
    document.getElementById("acct-tier").textContent = a.tier || "AA Insurance customer";

    // Signature stats row (points / standing / renewal) — mirrors the canonical
    // story. Demo dressing; hidden if a persona defines no stats.
    const statsEl = document.getElementById("acct-stats");
    if (statsEl) {
      statsEl.innerHTML = "";
      (a.stats || []).forEach(s => {
        const el = document.createElement("div");
        el.className = "stat";
        el.innerHTML = `<span class="sv">${s.value}</span><span class="sl">${s.label}</span>`;
        statsEl.appendChild(el);
      });
      statsEl.style.display = (a.stats && a.stats.length) ? "" : "none";
    }

    // Render one card per care item. An item due soon ("due" / "overdue" /
    // "review" or within 7 days) is flagged so the care-continuity beat lands
    // in context.
    const grid = document.getElementById("acct-policies");
    grid.innerHTML = "";
    (a.policies || []).forEach(p => {
      const soon = (p.renewsInDays != null && p.renewsInDays <= 7) ||
                   /(due|overdue|review|paused|lapsed)/i.test(p.status || "");
      const el = document.createElement("div");
      el.className = "pcell policy" + (soon ? " low" : "");
      el.innerHTML = `
        <span class="plabel">${p.kind || "Service"}</span>
        <span class="pval">${p.label || "—"}</span>
        <span class="pfine">${p.ref || ""}</span>
        <div class="policy-foot">
          <span class="prem">${p.premium || ""}</span>
          <span class="renew${soon ? " due" : ""}">${p.status || ""}</span>
        </div>`;
      grid.appendChild(el);
    });

    // Recent activity list (demo dressing).
    const act = document.getElementById("acct-activity");
    const rows = document.getElementById("activity-rows");
    if (act && rows) {
      rows.innerHTML = "";
      (a.activity || []).forEach(r => {
        const el = document.createElement("div");
        el.className = "arow";
        el.innerHTML = `<div><b>${r.what}</b><span class="awhen">${r.when}</span></div><span class="aamt${/^\+/.test(r.amt) ? " in" : ""}">${r.amt}</span>`;
        rows.appendChild(el);
      });
      act.hidden = !(a.activity && a.activity.length);
    }

    panel.hidden = false;
  }

  function renderEmpty(source) {
    document.getElementById("offer-heading").textContent = "Loading your next step…";
    document.getElementById("offer-body").textContent =
      "Fetching the next step decided for your account.";
    const ctaEl = document.getElementById("offer-cta");
    ctaEl.textContent = "—"; ctaEl.setAttribute("href", "#");
    document.getElementById("offer-code").textContent = "—";
    document.getElementById("offer-source").textContent = source || "waiting";
    document.getElementById("decision-json").textContent =
      JSON.stringify({ individualId: state.individualId || "anonymous", status: "no-decision" }, null, 2);
  }

  function setEyebrow(text) {
    const el = document.querySelector("#foryou .eyebrow");
    if (el) el.textContent = text;
  }

  // Render the logged-in persona's local HOME offer into the native hero. Used
  // when SP has not served yet so the mock-up is always complete. Clears any
  // dropped-in treatment card first so the native .copy/.art hero is visible.
  // Returns true if a fallback was rendered, false if none is defined.
  function renderFallback(id, source) {
    const f = FALLBACK_OFFER[id];
    if (!f) return false;

    const slot = document.getElementById("treatment-slot");
    if (slot) {
      slot.remove();
      document.querySelectorAll("#foryou .copy, #foryou .art")
        .forEach(n => (n.style.display = ""));
    }

    setEyebrow(f.eyebrow);
    document.getElementById("offer-heading").textContent = f.heading;
    document.getElementById("offer-body").innerHTML = f.body;
    const ctaEl = document.getElementById("offer-cta");
    ctaEl.textContent = f.cta; ctaEl.setAttribute("href", f.url);
    document.getElementById("offer-code").textContent = f.code || "home";
    document.getElementById("offer-source").textContent = source || "home offer · awaiting live decision";

    const art = document.getElementById("offer-art");
    art.style.backgroundImage =
      `linear-gradient(120deg, rgba(9,67,143,.35), rgba(9,67,143,.0)), url('${f.img}')`;

    state.lastDecision = {
      offerId: null, treatment: null, heading: f.heading,
      source: source || "fallback", individualId: id, channel: cfg.CHANNEL,
      ts: new Date().toISOString()
    };
    document.getElementById("decision-json").textContent =
      JSON.stringify({ individualId: id, status: "home offer (local) — awaiting live SP decision" }, null, 2);
    return true;
  }

  // Render the generic, un-personalised AA Insurance hero for an anonymous visitor.
  // Paints the native hero fields directly (synthetic content, not an SP call),
  // hides the member account chrome, and restores the native hero if a
  // drop-in treatment card was previously injected (persona -> anonymous).
  function renderGeneric() {
    renderAccount(null); // no account chrome when anonymous

    // If a hydrated treatment card was dropped in earlier, remove it and bring
    // the native .copy/.art hero back so the generic creative is visible.
    const slot = document.getElementById("treatment-slot");
    if (slot) {
      slot.remove();
      document.querySelectorAll("#foryou .copy, #foryou .art")
        .forEach(n => (n.style.display = ""));
    }

    setEyebrow(GENERIC_OFFER.eyebrow);
    document.getElementById("offer-heading").textContent = GENERIC_OFFER.heading;
    document.getElementById("offer-body").innerHTML = GENERIC_OFFER.body;
    const ctaEl = document.getElementById("offer-cta");
    ctaEl.textContent = GENERIC_OFFER.cta;
    ctaEl.setAttribute("href", GENERIC_OFFER.url);
    document.getElementById("offer-code").textContent = "—";
    document.getElementById("offer-source").textContent = "generic · not personalised";

    const art = document.getElementById("offer-art");
    art.style.backgroundImage =
      `linear-gradient(120deg, rgba(9,67,143,.35), rgba(9,67,143,.0)), url('${GENERIC_OFFER.img}')`;

    state.lastDecision = null;
    document.getElementById("decision-json").textContent =
      JSON.stringify({ individualId: "anonymous", status: "generic offer — no personalization" }, null, 2);
  }

  // Drop the hydrated treatment card in whole. Hides the native hero layout
  // once and injects the HTML into a single slot inside the "For you" section.
  function dropInTreatment(html, source, item) {
    const sec = document.getElementById("foryou");
    let slot = document.getElementById("treatment-slot");
    if (!slot) {
      sec.querySelectorAll(".copy, .art").forEach(n => (n.style.display = "none"));
      slot = document.createElement("div");
      slot.id = "treatment-slot";
      slot.className = "treatment-slot";
      // center the card in the hero without depending on styles.css
      slot.style.cssText = "width:100%;display:flex;justify-content:center;padding:24px 0;";
      sec.appendChild(slot);
    }
    slot.innerHTML = html || "";

    const code = pick(item, "OfferId__c", "OfferTreatmentCode__c", "Id__c") || "—";
    state.lastDecision = {
      offerId: pick(item, "OfferId__c"),
      treatment: pick(item, "Id__c", "OfferTreatmentCode__c"),
      source, individualId: state.individualId || "anonymous",
      channel: cfg.CHANNEL, ts: new Date().toISOString()
    };
    document.getElementById("offer-code") && (document.getElementById("offer-code").textContent = code);
    document.getElementById("offer-source") && (document.getElementById("offer-source").textContent = source);
    document.getElementById("decision-json").textContent =
      JSON.stringify(state.lastDecision, null, 2);
  }

  /* ---------- SP personalization request ----------
   * Requests the Personalization Point via the Data 360 Decisioning API
   * (POST {tenantEndpoint}/personalization/decisions) and renders the returned
   * treatment. Request/response bodies follow the confirmed API contract.
   *
   * Two runtime unknowns, both self-revealing (logged, not guessed):
   *  1. CORS — a browser POST to the tenant endpoint must be allowed for this
   *     (unauthenticated) point. If it's blocked we pivot to the SDK wrapper,
   *     whose available methods we log once below for exactly that pivot.
   *  2. Identity — context.individualId is our deviceId (= Contact Id via
   *     setAnonymousId). The pipeline looks it up in the profile data graph, so
   *     the web-created Individual must UNIFY with the CRM unified individual
   *     that holds the decision. Empty data[] => that hop isn't resolving. */
  function requestDecision() {
    if (cfg.MOCK_MODE) return renderItem(MOCK_ITEM, "MOCK · local sample");

    // One-time: surface the live SDK Personalization method surface so we can
    // confirm the CORS-cleared browser method from the actual loaded beacon.
    const SI = window.SalesforceInteractions;
    if (SI && SI.Personalization && !requestDecision._probed) {
      requestDecision._probed = true;
      try {
        console.log("[storefront] SalesforceInteractions.Personalization surface:",
          Object.keys(SI.Personalization));
      } catch (e) {}
    }

    const id = state.individualId;
    if (!id) return renderGeneric(); // anonymous visitor -> un-personalised brand hero

    // Mock-up mode: skip SP entirely and render the local home offer. The
    // logged-in page is a complete AA Insurance visual with no Data Cloud dependency.
    if ((cfg.HERO_SOURCE || "live") === "fallback") {
      if (renderFallback(id, "home offer · local mock-up")) return;
    }

    if (!cfg.DECISION_ENDPOINT) {
      console.warn("[storefront] DECISION_ENDPOINT not set in config.js — paste the " +
        "Data Cloud Tenant Specific Endpoint + /personalization/decisions.");
      return renderEmpty("decision endpoint not configured");
    }

    const body = {
      context: {
        individualId: id,
        dataspace: cfg.DATASPACE || "default",
        requestUrl: location.href
      },
      personalizationPoints: [ { name: cfg.PERSONALIZATION_POINT } ]
    };

    fetch(cfg.DECISION_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body)
    })
      .then((r) => r.json())
      .then((resp) => {
        const item = firstItem(resp);
        // In "auto" only accept a live decision that serves a known AAI offer;
        // otherwise fall through to the local home offer (ignores stale serves).
        const accept = item && (item.TreatmentOutput__c || item.OfferHeading__c || item.personalizationContentId)
          && ((cfg.HERO_SOURCE || "live") !== "auto" || isBrandItem(item));
        if (accept) {
          const prevOffer = state.lastDecision && state.lastDecision.offerId;
          const newOffer  = pick(item, "OfferId__c", "OfferTreatmentCode__c", "Id__c");
          renderItem(item, "DH decision · served by SP (live)");
          // Visible "stale offer vanishes, fresh one appears" beat: flash the
          // slot only when a re-decision actually changed the served offer.
          if (prevOffer && newOffer && prevOffer !== newOffer) flashForYou();
        } else {
          console.warn("[storefront] empty personalization — identity likely not " +
            "resolving to the unified profile that holds the decision; " +
            "showing local home offer", resp);
          if (!renderFallback(id, "home offer · awaiting live decision"))
            renderEmpty("no decision for this identity");
        }
      })
      .catch((err) => {
        console.warn("[storefront] decision request failed (CORS? endpoint?)", err);
        if (!renderFallback(id, "home offer · live decision unavailable"))
          renderEmpty("decision request error — see console");
      });
  }

  // Data 360 Decisioning API contract (POST /personalization/decisions):
  //   { personalizations: [ { data: [ {<content obj>} ], attributes: {...} } ] }
  // The content object in data[0] carries the response-template Item Attributes
  // (OfferHeading__c / OfferBody__c / TreatmentOutput__c / ...). `attributes`
  // holds the manual decision attrs (e.g. Introduction Text) — merge both so
  // renderItem's pick() sees everything.
  function firstItem(resp) {
    if (!resp) return null;
    const p = resp.personalizations && resp.personalizations[0];
    if (p && Array.isArray(p.data) && p.data.length) {
      return Object.assign({}, p.attributes || {}, p.data[0]);
    }
    // tolerate other envelopes (older SDKs / simulate shapes)
    const arr = resp.data || resp.items || resp.recommendations ||
                (Array.isArray(resp) ? resp : null);
    if (Array.isArray(arr) && arr.length) return arr[0].attributes || arr[0];
    return resp.attributes || resp;
  }

  // Brief outline pulse on the "For you" section when the served offer changes,
  // so the live swap reads on screen without depending on styles.css.
  function flashForYou() {
    const sec = document.getElementById("foryou");
    if (!sec) return;
    sec.style.transition = "box-shadow .25s ease";
    sec.style.boxShadow = "0 0 0 3px rgba(255,212,0,.95)";
    setTimeout(() => { sec.style.boxShadow = "none"; }, 900);
  }

  // Re-poll the SP decision on cfg.POLL_MS so a signal-driven re-decision is
  // seen swapping live. Restarted whenever identity changes; no-op in mock or
  // when POLL_MS <= 0 / no identity selected.
  function startPolling() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    const ms = Number(cfg.POLL_MS) || 0;
    if (cfg.MOCK_MODE || ms <= 0 || !state.individualId) return;
    pollTimer = setInterval(requestDecision, ms);
  }

  /* ---------- browse (shared by catalog cards + nav) ---------- */
  function highlight(category) {
    document.querySelectorAll(".product").forEach(n =>
      n.classList.toggle("viewed", n.dataset.cat === category));
    document.querySelectorAll("nav a[data-cat]").forEach(n =>
      n.classList.toggle("active", n.dataset.cat === category));
  }
  function browse(product) {
    state.lastCategory = product.category;
    highlight(product.category);
    onBrowse(product);
  }

  /* ---------- catalog ---------- */
  function buildCatalog() {
    const grid = document.getElementById("catalog");
    Object.values(cfg.CATALOG).forEach(p => {
      const el = document.createElement("article");
      el.className = "product";
      el.dataset.cat = p.category;
      el.innerHTML = `
        <div class="ph" style="background-image:url('${p.img}')"></div>
        <div class="meta">
          <div class="chip">${CAT_LABEL[p.category] || p.category}</div>
          <div class="name">${p.label}</div>
          <div class="sub">${p.sub || ""}</div>
          <div class="price">${p.price || ""}</div>
        </div>`;
      el.onclick = () => browse(p);
      grid.appendChild(el);
    });
  }

  /* ---------- nav (browse by category) ---------- */
  function wireNav() {
    document.querySelectorAll("nav a[data-cat]").forEach(a => {
      a.onclick = (e) => {
        e.preventDefault();
        const cat = a.dataset.cat;
        const p = Object.values(cfg.CATALOG).find(x => x.category === cat)
                  || { id: "PROD_" + cat, category: cat, label: a.textContent };
        browse(p);
      };
    });
  }

  /* ---------- identity ---------- */
  function buildIdentity() {
    const sel = document.getElementById("who");
    PERSONAS.forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.name} · ${p.tag}`;
      sel.appendChild(opt);
    });
    sel.onchange = () => {
      state.individualId = sel.value;
      state.lastCategory = null;
      highlight(null);
      renderAccount(PERSONAS.find(p => p.id === sel.value)); // log in / out of The AA app
      setIdentity(state.individualId);
      requestDecision(); // fresh arrival = serve the DH decision for this person
      startPolling();    // watch for live re-decisions on this identity
    };
  }

  /* ---------- live vs mock seam ---------- */
  // onBrowse: fire a browse event. Mock re-renders the sample; live sends the
  // event to Data 360 then re-requests the decision so SP can re-shape it.
  function onBrowse(product) {
    if (cfg.MOCK_MODE) return renderItem(MOCK_ITEM, "MOCK · local sample");
    if (window.SalesforceInteractions) {
      SalesforceInteractions.sendEvent({
        interaction: {
          name: "View Catalog Object",
          catalogObject: {
            type: "Product", id: product.id,
            attributes: { productCategory: product.category, category: "Engagement" }
          }
        }
      });
      requestDecision(); // SP re-decides against updated in-session context
    }
  }

  function setIdentity(id) {
    if (cfg.MOCK_MODE) return;
    if (window.SalesforceInteractions && id) SalesforceInteractions.setAnonymousId(id);
  }

  /* ---------- live init (beacon) ----------
   * The beacon is embedded statically in index.html <head> per the connector
   * Integration Guide, so here we just wait for the SDK global to appear, then
   * serve the first decision. Fallback-inject only if the static tag is absent. */
  function initLive() {
    const ready = () => {
      console.log("[storefront] SDK ready; personalization point:", cfg.PERSONALIZATION_POINT);
      setIdentity(state.individualId); // register the signed-in individual with the SDK
      requestDecision();
      startPolling();
    };
    if (window.SalesforceInteractions) return ready();
    let waited = 0;
    const t = setInterval(() => {
      if (window.SalesforceInteractions) { clearInterval(t); return ready(); }
      if ((waited += 200) >= 4000) {
        clearInterval(t);
        const s = document.createElement("script");
        s.src = cfg.BEACON_URL; s.async = true; s.onload = ready;
        document.head.appendChild(s);
      }
    }, 200);
  }

  // Which identity the storefront opens on (the parity beat starts logged in).
  //   ?who=<first name | contact id>  -> that persona
  //   ?who=anon | anonymous           -> anonymous / generic (no login)
  //   (no param)                      -> Mia (first persona) by default
  // On refresh the same identity is kept, so "fire decisions -> refresh" shows
  // the newly-served offer against a stable logged-in member.
  function resolveOpeningPersona() {
    const who = (new URLSearchParams(location.search).get("who") || "").trim().toLowerCase();
    if (who === "anon" || who === "anonymous") return null;
    if (who) {
      const m = PERSONAS.find(p =>
        p.id.toLowerCase() === who ||
        p.name.toLowerCase().split(" ")[0] === who ||
        p.name.toLowerCase().includes(who));
      if (m) return m;
    }
    return PERSONAS.find(p => p.name.toLowerCase().startsWith("sarah")) || PERSONAS[0] || null;
  }

  /* ---------- boot ---------- */
  function boot() {
    const pill = document.getElementById("mode-pill");
    if (cfg.BRAND) document.querySelectorAll("[data-brand]").forEach(n => n.firstChild.textContent = cfg.BRAND);
    buildIdentity();
    buildCatalog();
    wireNav();
    if (cfg.MOCK_MODE || !cfg.BEACON_URL) {
      pill.textContent = "MOCK"; pill.className = "pill mock";
      renderItem(MOCK_ITEM, "MOCK · local sample");
    } else {
      pill.textContent = "LIVE · Salesforce Personalization"; pill.className = "pill live";
      // Open LOGGED IN (default: Mia) so the parity beat starts in a real
      // AA Insurance customer account and the served offer updates on refresh as
      // decisions fire. ?who=anon opens anonymous/generic instead.
      const opening = resolveOpeningPersona();
      if (opening) {
        document.getElementById("who").value = opening.id;
        state.individualId = opening.id;
        renderAccount(opening);
      } else {
        renderGeneric();
      }
      initLive();
    }
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
