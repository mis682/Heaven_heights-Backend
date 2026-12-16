// Garden City's 100 housekeeping checkpoints are split across 3 public
// forms so no single person has to photograph all of them in one sitting —
// each form covers a fixed, non-overlapping checkpoint range. Mirrors
// client/src/layouts/navConfig.js's GC_HOUSEKEEPING_FORMS — kept in sync
// manually, same convention as PATROL_SITES there (static, rarely changes).
const GC_HOUSEKEEPING_FORMS = [
  { formNumber: 1, label: "GC Form 1", checkpointStart: 1, checkpointEnd: 35 },
  { formNumber: 2, label: "GC Form 2", checkpointStart: 36, checkpointEnd: 70 },
  { formNumber: 3, label: "GC Form 3", checkpointStart: 71, checkpointEnd: 100 },
];

function getFormByNumber(formNumber) {
  return GC_HOUSEKEEPING_FORMS.find((f) => f.formNumber === Number(formNumber));
}

module.exports = { GC_HOUSEKEEPING_FORMS, getFormByNumber };
