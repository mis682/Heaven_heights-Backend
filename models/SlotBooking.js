const mongoose = require("mongoose");

const SLOT_TIMINGS = [
  "10:30 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 1:00 PM",
  "1:00 PM - 2:00 PM",
  "2:00 PM - 3:00 PM",
  "3:00 PM - 4:00 PM",
  "4:00 PM - 5:00 PM",
  "5:00 PM - 6:00 PM",
  "6:00 PM - 7:00 PM",
];

const SlotBookingSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    department: { type: String, required: true },
    personName: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    fromLocation: { type: String, required: true, trim: true },
    toLocation: { type: String, required: true, trim: true },
    slotTiming: { type: String, required: true, enum: SLOT_TIMINGS },
    remarks: { type: String, default: "", trim: true },
    // Assigned later by the coordinator from the Submissions page — empty
    // until then.
    vehicleName: { type: String, default: "" },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One booking per date+slot, enforced at the DB level (not just app-level
// filtering) — closes the race window where two people submit the same
// open slot at nearly the same instant.
SlotBookingSchema.index({ date: 1, slotTiming: 1 }, { unique: true });

SlotBookingSchema.statics.SLOT_TIMINGS = SLOT_TIMINGS;

module.exports = mongoose.model("SlotBooking", SlotBookingSchema);
