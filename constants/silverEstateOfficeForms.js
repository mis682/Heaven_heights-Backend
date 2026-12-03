// Silver Estate Office forms — same shape as hydeParkForms.js / milestoneForms.js
// (named checklist, single form). All 22 checkpoints are plain photo
// checkpoints — no text/select-type rows in this one. 1 form.
function photo(label, opts = {}) {
  return { label, type: "photo", ...opts };
}

const SILVER_ESTATE_OFFICE_FORMS = [
  {
    formNumber: 1,
    label: "Silver Estate Office Cleaning Form",
    checkpoints: [
      "Parking Area",
      "Reception Mirror",
      "Reception Desk",
      "Reception Area",
      "Lounge -1",
      "Lounge -2",
      "Kitchen",
      "Conference Area",
      "Conference Area Lobby",
      "Ajay Sir Cabin Desk",
      "Conference Mirror-1",
      "Conference Mirror-2",
      "Male Washroom",
      "Sales Area",
      "Aditya Sir Desk",
      "Bade Sir Desk",
      "Bade Sir Cabin",
      "Bade Sir Cabin's Dustbin",
      "Work Station-1",
      "Work Station-2",
      "Work Station-3",
      "Lunch Room Table",
    ].map((label) => photo(label)),
  },
];

function getFormByNumber(formNumber) {
  return SILVER_ESTATE_OFFICE_FORMS.find((f) => f.formNumber === Number(formNumber));
}

module.exports = { SILVER_ESTATE_OFFICE_FORMS, getFormByNumber, photo };
