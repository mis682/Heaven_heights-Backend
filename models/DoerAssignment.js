const mongoose = require("mongoose");

// Maps a module (and, for modules covering multiple sites/designations in one
// shared Daily Report — e.g. Maintenance Uniform — a specific scope within
// it) to the person ("doer") accountable for it. Admin-editable from the MIS
// > Doer Management page; read by the MIS > KPI aggregator to attribute each
// Daily Report's ok/notOk counts to a doer.
const DoerAssignmentSchema = new mongoose.Schema(
  {
    moduleKey: { type: String, required: true },
    // Empty for modules that are one doer per whole module. Non-empty for
    // modules with internal scopes (e.g. Maintenance Uniform's
    // "<siteName>|<designation>", Sample Apartment's formNumber).
    scopeKey: { type: String, default: "" },
    scopeLabel: { type: String, required: true, trim: true },
    doerName: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

DoerAssignmentSchema.index({ moduleKey: 1, scopeKey: 1 }, { unique: true });

module.exports = mongoose.model("DoerAssignment", DoerAssignmentSchema);
