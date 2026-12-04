const mongoose = require("mongoose");

const MeterReadingSubmissionSchema = new mongoose.Schema(
  {
    siteName: { type: String, required: true, trim: true },
    submittedBy: { type: String, required: true, trim: true },
    meterReading: { type: Number, required: true },
    md: { type: Number, default: null },
    meterImageUrl: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MeterReadingSubmission", MeterReadingSubmissionSchema);
