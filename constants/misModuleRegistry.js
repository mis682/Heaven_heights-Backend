const { getCheckpointGoodStatus } = require("./headOfficeForms");

// Every non-security checklist module the MIS KPI module can compute
// ok/notOk counts for, keyed the same as constants/permissionModules.js.
// Security-section modules (patrol, nightGuard, fireMockDrill,
// maintenanceStaffInOut, keyHandover) and non-checklist modules
// (vehicleManagement, maintenanceAudit, attendance, payroll, ...) are
// intentionally absent — a Doer Assignment can still reference them (for
// record-keeping, see doerAssignmentController.js), but misKpi.js silently
// skips any moduleKey not listed here.
//
// Three shapes:
//   - flat module (most): one doer for the whole module, computed as a
//     single aggregate across all its Daily Report entries in range.
//   - `scopes`: module's Daily Report is split by a report-level field
//     (formNumber) into sub-forms that need separate doers — one
//     computeChecklistKpi call per scope, filtered via extraFilter.
//   - `groupByEntry`: module's Daily Report entries carry their own
//     scope fields (e.g. Maintenance Uniform's siteName+designation) — one
//     computeChecklistKpi call covers every scope at once via groupKey.
const MIS_MODULE_REGISTRY = {
  gcHousekeeping: {
    label: "Garden City Housekeeping",
    model: () => require("../models/GCHousekeepingDailyReport"),
    goodStatus: "Cleaned",
  },
  gcClub: {
    label: "Garden City Club",
    model: () => require("../models/GCClubDailyReport"),
    goodStatus: "Clean",
  },
  reserveClub: {
    label: "Neoteric Reserve Club",
    model: () => require("../models/ReserveClubDailyReport"),
    goodStatus: "Clean",
  },
  regalGardenClub: {
    label: "Regal Garden Club",
    model: () => require("../models/RegalGardenClubDailyReport"),
    goodStatus: "Clean",
  },
  oneBusinessCenter: {
    label: "One Business Center",
    model: () => require("../models/OneBusinessCenterDailyReport"),
    goodStatus: "Clean",
  },
  naturePark: {
    label: "Nature Park",
    model: () => require("../models/NatureParkDailyReport"),
    goodStatus: "Clean",
  },
  regalGarden: {
    label: "Regal Garden",
    model: () => require("../models/RegalGardenDailyReport"),
    goodStatus: "Clean",
  },
  edenGarden: {
    label: "Eden Garden",
    model: () => require("../models/EdenGardenDailyReport"),
    goodStatus: "Clean",
  },
  neoMeridian: {
    label: "Neo Meridian",
    model: () => require("../models/NeoMeridianDailyReport"),
    goodStatus: "Clean",
  },
  milestone: {
    label: "Milestone",
    model: () => require("../models/MilestoneDailyReport"),
    goodStatus: "Clean",
  },
  school: {
    label: "School",
    model: () => require("../models/SchoolDailyReport"),
    goodStatus: "Clean",
  },
  weeklyUpdate: {
    label: "Weekly Update Other Projects",
    model: () => require("../models/WeeklyUpdateDailyReport"),
    goodStatus: "Clean",
  },
  hydePark: {
    label: "Hyde Park",
    model: () => require("../models/HydeParkDailyReport"),
    goodStatus: "Clean",
  },
  silverEstateOffice: {
    label: "Silver Estate Office",
    model: () => require("../models/SilverEstateOfficeDailyReport"),
    goodStatus: "Clean",
  },
  headOffice: {
    label: "Head Office",
    model: () => require("../models/HeadOfficeDailyReport"),
    goodStatus: (e) => e.status === getCheckpointGoodStatus(e.checkpointLabel),
  },
  pmRegalGarden: {
    label: "Regal Garden (Property Management)",
    model: () => require("../models/PmRegalGardenDailyReport"),
    goodStatus: "Clean",
  },
  pmEdenGarden: {
    label: "Eden Garden (Property Management)",
    model: () => require("../models/PmEdenGardenDailyReport"),
    goodStatus: "Clean",
  },
  pmGardenCity: {
    label: "Garden City (Property Management)",
    model: () => require("../models/PmGardenCityDailyReport"),
    goodStatus: "Clean",
  },
  sampleApartment: {
    label: "Sample Apartment",
    model: () => require("../models/SampleApartmentDailyReport"),
    goodStatus: "Clean",
    scopes: [
      { scopeKey: "1", scopeLabel: "EG Sample Apartments Cleaning Form", extraFilter: { formNumber: 1 } },
      { scopeKey: "2", scopeLabel: "Garden City Sample Unit Cleaning Form", extraFilter: { formNumber: 2 } },
      { scopeKey: "3", scopeLabel: "Regal Garden Sample Unit Form", extraFilter: { formNumber: 3 } },
    ],
  },
  maintenanceUniform: {
    label: "Maintenance Uniform",
    model: () => require("../models/MaintenanceUniformDailyReport"),
    goodStatus: "OK",
    groupByEntry: (e) => ({
      scopeKey: `${e.siteName}|${e.designation}`,
      scopeLabel: `${e.siteName} - ${e.designation}`,
    }),
  },
};

module.exports = { MIS_MODULE_REGISTRY };
