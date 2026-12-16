const SlotBooking = require("../models/SlotBooking");

// Reuses the exact same Department/Vehicle lists as Vehicle Management's
// Daily Basis Ride (same module, kept in sync manually).
const DEPARTMENTS = ["Sales", "CRM", "Planning", "Project", "Admin"];
const VEHICLES = ["TATA EV", "Honda City"];

exports.meta = async (req, res) => {
  res.json({ departments: DEPARTMENTS, vehicles: VEHICLES, slotTimings: SlotBooking.SLOT_TIMINGS });
};

// Which slots are already taken for a given date — the public form uses
// this to hide already-booked slots from its dropdown, so two people can't
// pick the same date+slot.
exports.bookedSlots = async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ message: "date is required" });

  const bookings = await SlotBooking.find({ date }).select("slotTiming").lean();
  res.json({ date, bookedSlots: bookings.map((b) => b.slotTiming) });
};

exports.createSubmission = async (req, res) => {
  const { date, department, personName, description, fromLocation, toLocation, slotTiming, remarks } = req.body;
  if (!date || !department || !personName || !description || !fromLocation || !toLocation || !slotTiming) {
    return res.status(400).json({
      message: "date, department, personName, description, fromLocation, toLocation and slotTiming are required",
    });
  }
  if (!DEPARTMENTS.includes(department)) return res.status(400).json({ message: "Invalid department" });
  if (!SlotBooking.SLOT_TIMINGS.includes(slotTiming)) return res.status(400).json({ message: "Invalid slotTiming" });

  try {
    const booking = await SlotBooking.create({ date, department, personName, description, fromLocation, toLocation, slotTiming, remarks: remarks || "" });
    res.status(201).json(booking);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Yeh slot is date ke liye already book ho chuka hai — koi aur slot select karein." });
    }
    throw err;
  }
};

exports.listSubmissions = async (req, res) => {
  const { date } = req.query;
  const filter = {};
  if (date) filter.date = date;

  const bookings = await SlotBooking.find(filter).sort({ date: -1, slotTiming: 1, createdAt: -1 });
  res.json(bookings);
};

// Coordinator assigns which vehicle covers this booking — the quick inline
// picker on the Submissions page, same pattern as Key Handover's inline
// Out-Time picker.
exports.assignVehicle = async (req, res) => {
  const { id } = req.params;
  const { vehicleName } = req.body;
  if (vehicleName && !VEHICLES.includes(vehicleName)) return res.status(400).json({ message: "Invalid vehicleName" });

  const booking = await SlotBooking.findByIdAndUpdate(id, { vehicleName: vehicleName || "" }, { new: true });
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  res.json(booking);
};

exports.updateSubmission = async (req, res) => {
  const { date, department, personName, description, fromLocation, toLocation, slotTiming, remarks } = req.body;
  if (!date || !department || !personName || !description || !fromLocation || !toLocation || !slotTiming) {
    return res.status(400).json({
      message: "date, department, personName, description, fromLocation, toLocation and slotTiming are required",
    });
  }
  if (!DEPARTMENTS.includes(department)) return res.status(400).json({ message: "Invalid department" });
  if (!SlotBooking.SLOT_TIMINGS.includes(slotTiming)) return res.status(400).json({ message: "Invalid slotTiming" });

  try {
    const booking = await SlotBooking.findByIdAndUpdate(
      req.params.id,
      { date, department, personName, description, fromLocation, toLocation, slotTiming, remarks: remarks || "" },
      { new: true, runValidators: true }
    );
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json(booking);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Yeh slot is date ke liye already book ho chuka hai — koi aur slot select karein." });
    }
    throw err;
  }
};

exports.deleteSubmission = async (req, res) => {
  const booking = await SlotBooking.findByIdAndDelete(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  res.json({ message: "Deleted" });
};
