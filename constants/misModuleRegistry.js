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
//
// `detailGroupKey`/`detailGroupLabel` — the per-checkpoint (or per-staff,
// for Maintenance Uniform) grouping used ONLY for the doer drill-down/PDF
// (misKpi.js's computeDoerNotOkDetails), so a doer can see exactly which
// checkpoint failed on which date — mirrors the exact groupKey/groupLabel
// each module's own existing report controller already uses.
const CHECKPOINT_LABEL_DETAIL = {
  detailGroupKey: (e) => e.checkpointLabel,
  detailGroupLabel: (e) => e.checkpointLabel,
};

const MIS_MODULE_REGISTRY = {
  gcHousekeeping: {
    label: "Garden City Housekeeping",
    model: () => require("../models/GCHousekeepingDailyReport"),
    goodStatus: "Cleaned",
    detailGroupKey: (e) => e.checkpointId,
    detailGroupLabel: (e) => `Checkpoint-${e.checkpointId}`,
  },
  gcClub: {
    label: "Garden City Club",
    model: () => require("../models/GCClubDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  reserveClub: {
    label: "Neoteric Reserve Club",
    model: () => require("../models/ReserveClubDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  regalGardenClub: {
    label: "Regal Garden Club",
    model: () => require("../models/RegalGardenClubDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  oneBusinessCenter: {
    label: "One Business Center",
    model: () => require("../models/OneBusinessCenterDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  naturePark: {
    label: "Nature Park",
    model: () => require("../models/NatureParkDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  regalGarden: {
    label: "Regal Garden",
    model: () => require("../models/RegalGardenDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  edenGarden: {
    label: "Eden Garden",
    model: () => require("../models/EdenGardenDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  neoMeridian: {
    label: "Neo Meridian",
    model: () => require("../models/NeoMeridianDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  milestone: {
    label: "Milestone",
    model: () => require("../models/MilestoneDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  school: {
    label: "School",
    model: () => require("../models/SchoolDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  weeklyUpdate: {
    label: "Weekly Update Other Projects",
    model: () => require("../models/WeeklyUpdateDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  hydePark: {
    label: "Hyde Park",
    model: () => require("../models/HydeParkDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  silverEstateOffice: {
    label: "Silver Estate Office",
    model: () => require("../models/SilverEstateOfficeDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  headOffice: {
    label: "Head Office",
    model: () => require("../models/HeadOfficeDailyReport"),
    goodStatus: (e) => e.status === getCheckpointGoodStatus(e.checkpointLabel),
    ...CHECKPOINT_LABEL_DETAIL,
  },
  pmRegalGarden: {
    label: "Regal Garden (Property Management)",
    model: () => require("../models/PmRegalGardenDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  pmEdenGarden: {
    label: "Eden Garden (Property Management)",
    model: () => require("../models/PmEdenGardenDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  pmGardenCity: {
    label: "Garden City (Property Management)",
    model: () => require("../models/PmGardenCityDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
  },
  sampleApartment: {
    label: "Sample Apartment",
    model: () => require("../models/SampleApartmentDailyReport"),
    goodStatus: "Clean",
    ...CHECKPOINT_LABEL_DETAIL,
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
    detailGroupKey: (e) => String(e.staffId || e.staffName),
    detailGroupLabel: (e) => e.staffName,
  },
};

module.exports = { MIS_MODULE_REGISTRY };
