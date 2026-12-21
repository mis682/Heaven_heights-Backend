const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/authController");
const asyncHandler = require("../utils/asyncHandler");
const { requireAuth } = require("../middleware/auth");
const { upload } = require("../middleware/upload");

router.post("/login", asyncHandler(ctrl.login));
router.post("/verify", asyncHandler(ctrl.verify));
router.put("/me/photo", requireAuth, upload.single("photo"), asyncHandler(ctrl.updateMyPhoto));

module.exports = router;
