const SlotBooking = require("../models/SlotBooking");

// Reuses the exact same Department/Vehicle lists as Vehicle Management's
// Daily Basis Ride (same module, kept in sync manually).
const DEPARTMENTS = ["Sales", "CRM", "Planning", "Project", "Admin"];
const VEHICLES = ["TATA EV", "Honda City"];

exports.meta = async (req, res) => {
  res.json({ departments: DEPARTMENTS, vehicles: VEHICLES, slotTimings: SlotBooking.SLOT_TIMINGS });
};

exports.createSubmission = async (req, res) => {
  const { date, department, personName, description, fromLocation, toLocation, slotTiming } = req.body;
  if (!date || !department || !personName || !description || !fromLocation || !toLocation || !slotTiming) {
    return res.status(400).json({
      message: "date, department, personName, description, fromLocation, toLocation and slotTiming are required",
    });
  }
  if (!DEPARTMENTS.includes(department)) return res.status(400).json({ message: "Invalid department" });
  if (!SlotBooking.SLOT_TIMINGS.includes(slotTiming)) return res.status(400).json({ message: "Invalid slotTiming" });

  const booking = await SlotBooking.create({ date, department, personName, description, fromLocation, toLocation, slotTiming });
  res.status(201).json(booking);
};

exports.listSubmissions = async (req, res) => {
  const { date } = req.query;
  const filter = {};
  if (date) filter.date = date;

  const bookings = await SlotBooking.find(filter).sort({ date: -1, slotTiming: 1, createdAt: -1 });
  res.json(bookings);
};

// Coordinator assigns which vehicle covers this booking — the only field
// editable from the Submissions page, same pattern as Key Handover's
// inline Out-Time picker.
exports.assignVehicle = async (req, res) => {
  const { id } = req.params;
  const { vehicleName } = req.body;
  if (vehicleName && !VEHICLES.includes(vehicleName)) return res.status(400).json({ message: "Invalid vehicleName" });

  const booking = await SlotBooking.findByIdAndUpdate(id, { vehicleName: vehicleName || "" }, { new: true });
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  res.json(booking);
};
