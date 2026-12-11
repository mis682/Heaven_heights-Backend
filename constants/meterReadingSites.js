// Fixed dropdown options for the Meter Reading public form's Site Name
// field — a site can appear more than once if it has multiple meters, each
// distinguished by its own meter-ID suffix. Merged from the user's two
// Google Form site lists (2026-12-04) — exact duplicates (same meter ID,
// same place, just reformatted "(GC)"/"(NP)" tags) collapsed into one entry.
const METER_READING_SITES = [
  "Silver Estate Office (N2904022838)",
  "Neo Meridian (N2904003562)",
  "Hyde Park (N2904011161)",
  "Skin Clinic (N2904003987)",
  "Flipkart (Neoteric) (N2904019475)",
  "Nagore (GC) (N2191003908)",
  "Milestone (N2904028437)",
  "Garden City Club (GC) (N2191006161)",
  "Garden City Sales Office (GC) (N2191006162)",
  "Near Water Tank (GC) (N2191006163)",
  "Solar Meter Club (GC)",
  "Guard room 3 common area (GC) (N2191006218)",
  "Solar Meter Water Tank (GC)",
  "Utility Area NP (N2904028586)",
  "Central Park NP (N2904028553)",
  "OBC Temporary NP (N2312000011)",
  "Commercial (GC) (N2191006373)",
  "Sales Office Solar Meter (GC)",
  "Regal Garden 11 KV (N2312001217)",
  "One Business Center Solar",
  "Regal Garden 33 KV (H2421039132)",
  "Wildflower (N2092012334)",
  "Westgate (N2307029194)",
  "Eden Garden (N2191007070)",
];

module.exports = { METER_READING_SITES };
