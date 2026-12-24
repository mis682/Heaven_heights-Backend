const RenderUsageLog = require("../models/RenderUsageLog");

// Read-only, newest-first — same reasoning as /api/media/cloudinary-usage
// and /backlog (kept public, no credentials exposed, just bandwidth numbers).
exports.list = async (req, res) => {
  const days = parseInt(req.query.days, 10) || 10;
  const entries = await RenderUsageLog.find({}).sort({ date: -1 }).limit(days).lean();
  res.json(entries.reverse());
};

// Upsert-by-date — re-checking the same day (e.g. a same-day re-check,
// same convention as the render-usage-log.md entries) overwrites that day's
// row instead of creating a duplicate.
exports.upsert = async (req, res) => {
  const { date, totalMB, serviceInitiatedMB, httpResponsesMB, websocketMB, notes } = req.body;
  if (!date || totalMB == null || serviceInitiatedMB == null || httpResponsesMB == null) {
    return res.status(400).json({ message: "date, totalMB, serviceInitiatedMB and httpResponsesMB are required" });
  }
  const entry = await RenderUsageLog.findOneAndUpdate(
    { date },
    { date, totalMB, serviceInitiatedMB, httpResponsesMB, websocketMB: websocketMB || 0, notes: notes || "" },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json(entry);
};
