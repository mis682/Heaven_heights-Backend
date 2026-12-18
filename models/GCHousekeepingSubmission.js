const mongoose = require("mongoose");

const GCHousekeepingSubmissionSchema = new mongoose.Schema(
  {
    // Still allows 4 even though GC_HOUSEKEEPING_FORMS no longer lists a 4th
    // form (restructured to 3 forms / 100 checkpoints) — historical Form 4
    // submissions already in the DB must stay valid on re-save (e.g. the
    // archival job's doc.save() after moving a photo to Drive), or every
    // touched Form 4 document throws a validation error. New submissions
    // against form 4 are already blocked upstream by getFormByNumber
    // returning undefined, so this enum only needs to protect old data.
    formNumber: { type: Number, required: true, enum: [1, 2, 3, 4] },
    submittedBy: { type: String, required: true, trim: true },
    submittedAt: { type: Date, default: Date.now },
    // Photos upload one at a time as they're captured (see addPhoto in the
    // controller), so a submission sits at "in_progress" the whole time a
    // guard is working through checkpoints — only flips to "submitted" once
    // every checkpoint has a photo and they hit Submit. This means a killed
    // tab/interrupted call never loses anything already uploaded; only the
    // remaining checkpoints need retaking.
    status: { type: String, enum: ["in_progress", "submitted"], default: "in_progress" },
    photos: [
      {
        checkpointId: { type: Number, required: true },
        photoUrl: { type: String, required: true },
        capturedAt: Date,
        geoLocation: {
          lat: Number,
          lng: Number,
          address: String,
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("GCHousekeepingSubmission", GCHousekeepingSubmissionSchema);
