const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/meterReadingController");
const asyncHandler = require("../utils/asyncHandler");
const { upload } = require("../middleware/upload");

router.get("/meta", asyncHandler(ctrl.meta));
router.post("/", upload.fields([{ name: "meterImage", maxCount: 1 }]), asyncHandler(ctrl.createSubmission));

module.exports = router;
