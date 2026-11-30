const express = require("express");
const router = express.Router();
const doerCtrl = require("../controllers/doerAssignmentController");
const kpiCtrl = require("../controllers/misKpiController");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth, requirePermission } = require("../middleware/auth");

router.get("/doer-assignments/meta", requireAuth, requirePermission("mis", "view"), asyncHandler(doerCtrl.meta));
router.get("/doer-assignments", requireAuth, requirePermission("mis", "view"), asyncHandler(doerCtrl.list));
router.post("/doer-assignments", requireAuth, requirePermission("mis", "edit"), asyncHandler(doerCtrl.create));
router.put("/doer-assignments/:id", requireAuth, requirePermission("mis", "edit"), asyncHandler(doerCtrl.update));
router.delete("/doer-assignments/:id", requireAuth, requirePermission("mis", "delete"), asyncHandler(doerCtrl.remove));

router.get("/kpi", requireAuth, requirePermission("mis", "view"), asyncHandler(kpiCtrl.kpi));
// No auth — PDF is opened via window.open (no Authorization header to attach), same convention as every other module's kpi/export-pdf route.
router.get("/kpi/export-pdf", asyncHandler(kpiCtrl.kpiExportPdf));

module.exports = router;
