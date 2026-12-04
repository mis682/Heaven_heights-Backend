// Fixed dropdown options for the Meter Reading public form's Site Name
// field — a site can appear more than once if it has multiple meters, each
// distinguished by its own meter-ID suffix. Merged from the user's two
// Google Form site lists (2026-12-04) — exact duplicates (same meter ID,
// same place, just reformatted "(GC)"/"(NP)" tags) collapsed into one entry.
const METER_READING_SITES = [
  "Gulmohar City (N2904013496)",
  "Silver Estate Office (N2904022838)",
  "Neo Meridian (N2904023562)",
  "Hyde Park (N2904003562)",
  "Skin Clinic (N2904003987)",
  "Flipkart (Neoteric) (N2904019475)",
  "GST (Garden Palace) (N2904023517)",
  "Nagore (GC) (N2191003908)",
  "Regal Garden (N2904024865)",
  "Milestone (N2904028437)",
  "Garden City Club (GC) (N2191006161)",
  "Garden City Sales Office (GC) (N2191006162)",
  "Near Water Tank (GC) (N2191006163)",
  "Solar Meter Club (GC) (N2191006161)",
  "Guard room 3 common area (GC) (N2191006218)",
  "Solar Meter Water Tank (GC) (N2191006163)",
  "Utility Area NP (N2904028586)",
  "Central Park NP (N2904028553)",
  "OBC Temporary NP (N2312000011)",
  "Neoteric Reserve Hospitality NP (N2904028600)",
  "Sales Office GLR NP (N2904028597)",
  "Commercial (GC) (N2191006373)",
  "Sales Office Solar Meter (GC) (N2191006162)",
  "Regal Garden Common area (N2312001217)",
  "One Business Center Solar",
  "Main Gate Common Area (RG)",
  "Eden Garden Common Area (N2191007070)",
  "Wildflower",
  "Westgate (N2307029194)",
  "Eden Garden",
];

module.exports = { METER_READING_SITES };
