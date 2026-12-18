// Eden Garden forms — same shape as regalGardenForms.js (named checklists
// per form, since each form's checklist is its own distinct list, not a
// shared numeric range). Each checkpoint has a type: "photo" (default) or
// "text", and is required unless explicitly marked { required: false }.
// 2 forms expected, added once the coordinator shares them.
function photo(label, opts = {}) {
  return { label, type: "photo", ...opts };
}

// Floors not listed here have just 1 dustbin.
const EG_DUSTBIN_COUNTS = { 2: 2, 5: 2, 7: 2, 10: 2 };
const EG_FLOORS = Array.from({ length: 10 }, (_, i) => i + 1);
const floorSuffix = (floor) => (floor === 1 ? "st" : floor === 2 ? "nd" : floor === 3 ? "rd" : "th");

const EDEN_GARDEN_FORMS = [
  {
    formNumber: 1,
    label: "EG Form-1",
    // All corridors (floor by floor), then all dustbins (floor by floor),
    // then Fire System last — grouped by checkpoint type rather than
    // interleaved per floor.
    checkpoints: [
      ...EG_FLOORS.flatMap((floor) => {
        const suffix = floorSuffix(floor);
        return [photo(`Corridor-1 (${floor}${suffix} Floor)`), photo(`Corridor-2 (${floor}${suffix} Floor)`)];
      }),
      ...EG_FLOORS.flatMap((floor) => {
        const suffix = floorSuffix(floor);
        const dustbinCount = EG_DUSTBIN_COUNTS[floor] || 1;
        return Array.from({ length: dustbinCount }, (_, i) => photo(`Dustbin-${i + 1} (${floor}${suffix} Floor)`));
      }),
      photo("Fire System (Terrace Floor)"),
    ],
  },
  {
    formNumber: 2,
    label: "EG Form-2",
    checkpoints: [
      "Lift-1",
      "Lift-2",
      "Lift-3",
      "Lift-4",
      "Lift Lobby-1 (Ground Floor)",
      "Lift Lobby-2 (Ground Floor)",
      "Outer Parking-1",
      "Outer Parking-2",
      "Outer Parking-3",
      "Outer Parking-4",
      "Driveway (Lobby 1 to Lobby 2)",
    ].map((label) => photo(label)),
  },
];

function getFormByNumber(formNumber) {
  return EDEN_GARDEN_FORMS.find((f) => f.formNumber === Number(formNumber));
}

module.exports = { EDEN_GARDEN_FORMS, getFormByNumber, photo };
