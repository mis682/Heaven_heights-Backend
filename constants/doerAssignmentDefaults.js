// One-time seed for the Doer Assignment collection — the module/site →
// doer mapping the user supplied on 2026-11-30 for the new MIS module.
// Used by doerAssignmentController.js to auto-populate an empty collection
// on first load; afterwards all changes go through the admin-editable API,
// this file is never read again.
const DOER_ASSIGNMENT_DEFAULTS = [
  { moduleKey: "gcHousekeeping", scopeKey: "", scopeLabel: "Garden City Housekeeping", doerName: "Ranvijay" },
  { moduleKey: "oneBusinessCenter", scopeKey: "", scopeLabel: "One Business Center Housekeeping", doerName: "Avinash" },
  { moduleKey: "naturePark", scopeKey: "", scopeLabel: "Nature Park Housekeeping", doerName: "Shailendra" },
  { moduleKey: "regalGarden", scopeKey: "", scopeLabel: "Regal Garden Housekeeping", doerName: "Pramod" },
  { moduleKey: "edenGarden", scopeKey: "", scopeLabel: "Eden Garden Housekeeping", doerName: "Ranvijay" },
  { moduleKey: "neoMeridian", scopeKey: "", scopeLabel: "Neo Meridian Housekeeping", doerName: "Vinod" },
  { moduleKey: "milestone", scopeKey: "", scopeLabel: "Milestone Housekeeping", doerName: "Vinod" },
  { moduleKey: "school", scopeKey: "", scopeLabel: "School Housekeeping", doerName: "Dharmveer" },
  { moduleKey: "hydePark", scopeKey: "", scopeLabel: "Hyde Park Housekeeping", doerName: "Vinod" },
  { moduleKey: "pmRegalGarden", scopeKey: "", scopeLabel: "Regal Garden Property Management", doerName: "Shivam" },
  { moduleKey: "pmEdenGarden", scopeKey: "", scopeLabel: "Eden Garden Prop. Mgmt", doerName: "Piyush Verma" },
  { moduleKey: "pmGardenCity", scopeKey: "", scopeLabel: "Garden City Prop Mgmt", doerName: "Piyush Verma" },
  { moduleKey: "gcClub", scopeKey: "", scopeLabel: "Garden City Club", doerName: "Ajeet Karothiya" },
  { moduleKey: "regalGardenClub", scopeKey: "", scopeLabel: "Regal Garden Club", doerName: "Pramod" },

  // Not in misModuleRegistry (Security-excluded) — stored for record-keeping
  // only; the KPI endpoint silently skips it.
  { moduleKey: "patrol", scopeKey: "", scopeLabel: "All Security Checkpoint", doerName: "Mukesh Baghel" },

  // Sample Apartment — split by form (formNumber), matches misModuleRegistry's `scopes`.
  { moduleKey: "sampleApartment", scopeKey: "2", scopeLabel: "Garden City Sample Unit Cleaning Form", doerName: "Palak Jhariya" },
  { moduleKey: "sampleApartment", scopeKey: "3", scopeLabel: "Regal Garden Sample Unit Form", doerName: "Ritika Gupta" },

  // Maintenance Uniform — Housekeeping/Gardener, per site. GST and Neo
  // Meridian are treated as one combined scope per the user's instruction
  // (both roll up under Vinod).
  { moduleKey: "maintenanceUniform", scopeKey: "Garden City|House Keeping", scopeLabel: "Garden City - House Keeping", doerName: "Ranvijay" },
  { moduleKey: "maintenanceUniform", scopeKey: "Garden City|Gardener", scopeLabel: "Garden City - Gardener", doerName: "Ranvijay" },
  { moduleKey: "maintenanceUniform", scopeKey: "Regal Garden|House Keeping", scopeLabel: "Regal Garden - House Keeping", doerName: "Pramod" },
  { moduleKey: "maintenanceUniform", scopeKey: "Regal Garden|Gardener", scopeLabel: "Regal Garden - Gardener", doerName: "Pramod" },
  { moduleKey: "maintenanceUniform", scopeKey: "Nature Park|House Keeping", scopeLabel: "Nature Park - House Keeping", doerName: "Shailendra" },
  { moduleKey: "maintenanceUniform", scopeKey: "Nature Park|Gardener", scopeLabel: "Nature Park - Gardener", doerName: "Shailendra" },
  { moduleKey: "maintenanceUniform", scopeKey: "One Business Center|Gardener", scopeLabel: "One Business Center - Gardener", doerName: "Shailendra" },
  { moduleKey: "maintenanceUniform", scopeKey: "One Business Center|House Keeping", scopeLabel: "One Business Center - House Keeping", doerName: "Avinash" },
  { moduleKey: "maintenanceUniform", scopeKey: "Garden City Club|House Keeping", scopeLabel: "Garden City Club - House Keeping", doerName: "Ajeet Karothiya" },
  { moduleKey: "maintenanceUniform", scopeKey: "Hyde Park|House Keeping", scopeLabel: "Hyde Park - House Keeping", doerName: "Vinod" },
  { moduleKey: "maintenanceUniform", scopeKey: "Milestone|House Keeping", scopeLabel: "Milestone - House Keeping", doerName: "Vinod" },
  { moduleKey: "maintenanceUniform", scopeKey: "Neo Meridian|House Keeping", scopeLabel: "Neo Meridian - House Keeping", doerName: "Vinod" },
  { moduleKey: "maintenanceUniform", scopeKey: "GST|House Keeping", scopeLabel: "GST - House Keeping (counted as Neo Meridian)", doerName: "Vinod" },

  // Maintenance Uniform — Security Guard, all sites, one doer.
  { moduleKey: "maintenanceUniform", scopeKey: "Garden City|Security Guard", scopeLabel: "Garden City - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "Regal Garden|Security Guard", scopeLabel: "Regal Garden - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "Nature Park|Security Guard", scopeLabel: "Nature Park - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "One Business Center|Security Guard", scopeLabel: "One Business Center - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "Neoteric Reserve|Security Guard", scopeLabel: "Neoteric Reserve - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "Garden City Club|Security Guard", scopeLabel: "Garden City Club - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "GST|Security Guard", scopeLabel: "GST - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "Hyde Park|Security Guard", scopeLabel: "Hyde Park - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "Milestone|Security Guard", scopeLabel: "Milestone - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "Neo Meridian|Security Guard", scopeLabel: "Neo Meridian - Security Guard", doerName: "Mukesh Baghel" },
  { moduleKey: "maintenanceUniform", scopeKey: "Regal Garden Club|Security Guard", scopeLabel: "Regal Garden Club - Security Guard", doerName: "Mukesh Baghel" },
];

module.exports = { DOER_ASSIGNMENT_DEFAULTS };
