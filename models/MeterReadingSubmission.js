const mongoose = require("mongoose");

const MeterReadingSubmissionSchema = new mongoose.Schema(
  {
    siteName: { type: String, required: true, trim: true },
    submittedBy: { type: String, required: true, trim: true },
    // The date this reading is FOR (coordinator/field-person picks it) —
    // distinct from submittedAt, since a reading can be submitted a bit
    // later than the day it was actually taken.
    readingDate: { type: String, required: true },
    meterReading: { type: Number, required: true },
    md: { type: Number, default: null },
    meterImageUrl: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MeterReadingSubmission", MeterReadingSubmissionSchema);
