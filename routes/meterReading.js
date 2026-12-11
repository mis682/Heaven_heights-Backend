const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/meterReadingController");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth, requirePermission } = require("../middleware/auth");
const { upload } = require("../middleware/upload");

router.get("/meta", asyncHandler(ctrl.meta));
router.post("/", upload.fields([{ name: "meterImage", maxCount: 1 }]), asyncHandler(ctrl.createSubmission));

router.get("/", requireAuth, requirePermission("meterReading", "view"), asyncHandler(ctrl.listSubmissions));
router.get("/dashboard", requireAuth, requirePermission("meterReading", "view"), asyncHandler(ctrl.dashboard));
// No auth — opened via window.open (no Authorization header to attach), same convention as every other module's export routes.
router.get("/dashboard/export-pdf", asyncHandler(ctrl.exportDashboardPdf));
router.put("/:id", requireAuth, requirePermission("meterReading", "edit"), asyncHandler(ctrl.updateSubmission));
router.delete("/:id", requireAuth, requirePermission("meterReading", "delete"), asyncHandler(ctrl.deleteSubmission));

module.exports = router;
