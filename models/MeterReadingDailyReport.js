const mongoose = require("mongoose");

// One combined report per calendar date, covering every site at once (same
// pattern as MaintenanceUniformDailyReport) — coordinator fills in each
// site's meter reading (or marks it Holiday/Closed when no reading was
// taken) and an optional MD value. "Per Day Reading" is NOT stored here —
// it's a derived value (today's reading minus the most recent prior
// submitted reading for that site), computed on read by
// utils/meterReadingCalc.js so it always reflects the latest data.
const MeterReadingEntrySchema = new mongoose.Schema(
  {
    siteName: { type: String, required: true },
    status: { type: String, enum: ["normal", "holiday", "closed"], default: "normal" },
    reading: { type: Number, default: null },
    md: { type: Number, default: null },
  },
  { _id: false }
);

const MeterReadingDailyReportSchema = new mongoose.Schema(
  {
    reportDate: { type: String, required: true, unique: true },
    entries: [MeterReadingEntrySchema],
    status: { type: String, enum: ["draft", "submitted"], default: "draft" },
    preparedBy: { type: String, default: "" },
    submittedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MeterReadingDailyReport", MeterReadingDailyReportSchema);
