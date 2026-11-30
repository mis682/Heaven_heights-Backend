const express = require("express");
const router = express.Router();
const doerCtrl = require("../controllers/doerAssignmentController");
const kpiCtrl = require("../controllers/misKpiController");
const securityKpiCtrl = require("../controllers/securityKpiController");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth, requirePermission } = require("../middleware/auth");

router.get("/doer-assignments/meta", requireAuth, requirePermission("mis", "view"), asyncHandler(doerCtrl.meta));
router.get("/doer-assignments", requireAuth, requirePermission("mis", "view"), asyncHandler(doerCtrl.list));
router.post("/doer-assignments", requireAuth, requirePermission("mis", "edit"), asyncHandler(doerCtrl.create));
router.put("/doer-assignments/:id", requireAuth, requirePermission("mis", "edit"), asyncHandler(doerCtrl.update));
router.delete("/doer-assignments/:id", requireAuth, requirePermission("mis", "delete"), asyncHandler(doerCtrl.remove));

router.get("/kpi", requireAuth, requirePermission("mis", "view"), asyncHandler(kpiCtrl.kpi));
router.get("/kpi/doer-detail", requireAuth, requirePermission("mis", "view"), asyncHandler(kpiCtrl.doerDetail));
// No auth on the PDF routes — opened via window.open (no Authorization header to attach), same convention as every other module's kpi/export-pdf route.
router.get("/kpi/export-pdf", asyncHandler(kpiCtrl.kpiExportPdf));
router.get("/kpi/doer-detail/export-pdf", asyncHandler(kpiCtrl.doerDetailExportPdf));

router.get("/security-kpi", requireAuth, requirePermission("mis", "view"), asyncHandler(securityKpiCtrl.kpi));
router.get("/security-kpi/export-pdf", asyncHandler(securityKpiCtrl.kpiExportPdf));
router.get("/security-kpi/detail/export-pdf", asyncHandler(securityKpiCtrl.kpiDetailExportPdf));

module.exports = router;
