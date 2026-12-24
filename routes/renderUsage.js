const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/renderUsageController");
const asyncHandler = require("../utils/asyncHandler");

function checkSecret(req, res) {
  if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    res.status(401).json({ message: "Unauthorized" });
    return false;
  }
  return true;
}

// GET stays public/no-auth, same convention as the other ops-monitoring
// reads in routes/media.js (cloudinary-usage, backlog) — no credentials
// exposed, just bandwidth numbers. POST reuses CRON_SECRET (the same
// service-to-service secret already used for the archival cron) since only
// Claude Code's own daily check should ever be writing entries here.
router.get("/", asyncHandler(ctrl.list));
router.post("/", asyncHandler(async (req, res) => {
  if (!checkSecret(req, res)) return;
  await ctrl.upsert(req, res);
}));

module.exports = router;
