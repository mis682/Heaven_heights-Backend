const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/meterReadingReportController");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth, requirePermission } = require("../middleware/auth");

router.get("/meta", requireAuth, requirePermission("meterReading", "view"), asyncHandler(ctrl.meta));
router.get("/by-date", requireAuth, requirePermission("meterReading", "view"), asyncHandler(ctrl.getByDate));
router.post("/draft", requireAuth, requirePermission("meterReading", "edit"), asyncHandler(ctrl.saveDraft));
router.post("/:id/submit", requireAuth, requirePermission("meterReading", "edit"), asyncHandler(ctrl.submitReport));
router.post("/:id/unlock", requireAuth, requirePermission("meterReading", "edit"), asyncHandler(ctrl.unlockReport));
router.get("/submitted", requireAuth, requirePermission("meterReading", "view"), asyncHandler(ctrl.listSubmitted));
router.get("/site-history", requireAuth, requirePermission("meterReading", "view"), asyncHandler(ctrl.siteHistory));
router.get("/kpi", requireAuth, requirePermission("meterReading", "view"), asyncHandler(ctrl.kpi));
// No auth on the export routes — opened via <a href>/window.open (no Authorization header to attach), same convention as every other module's export routes.
router.get("/site-history/export-pdf", asyncHandler(ctrl.exportSiteHistoryPdf));
router.get("/:id", requireAuth, requirePermission("meterReading", "view"), asyncHandler(ctrl.getReport));
router.get("/:id/export", asyncHandler(ctrl.exportExcel));
router.get("/:id/export-pdf", asyncHandler(ctrl.exportPdf));

module.exports = router;
