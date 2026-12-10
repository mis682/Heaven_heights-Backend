const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/slotBookingController");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth, requirePermission } = require("../middleware/auth");

// Meta and create stay public — this is the Slot Booking Form anyone can
// fill in, no login.
router.get("/meta", asyncHandler(ctrl.meta));
router.get("/booked-slots", asyncHandler(ctrl.bookedSlots));
router.post("/", asyncHandler(ctrl.createSubmission));

router.get("/", requireAuth, requirePermission("vehicleManagement", "view"), asyncHandler(ctrl.listSubmissions));
router.put("/:id/vehicle", requireAuth, requirePermission("vehicleManagement", "edit"), asyncHandler(ctrl.assignVehicle));
router.put("/:id", requireAuth, requirePermission("vehicleManagement", "edit"), asyncHandler(ctrl.updateSubmission));
router.delete("/:id", requireAuth, requirePermission("vehicleManagement", "delete"), asyncHandler(ctrl.deleteSubmission));

module.exports = router;
