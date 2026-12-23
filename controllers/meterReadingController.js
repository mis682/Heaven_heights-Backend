const MeterReadingSubmission = require("../models/MeterReadingSubmission");
const { fileToUrl } = require("../middleware/upload");
const { notifyWebhook } = require("../utils/webhook");
const { METER_READING_SITES } = require("../constants/meterReadingSites");
const { METER_READING_AUTHORISED_PERSONS } = require("../constants/meterReadingAuthorisedPersons");
const { computeSiteDashboard } = require("../utils/meterReadingDashboard");
const { buildMeterReadingSiteRangePdf } = require("../utils/meterReadingSiteRangePdf");
const { buildIstDateRangeFilter } = require("../utils/istDateRange");

exports.meta = async (req, res) => {
  res.json({ sites: METER_READING_SITES, authorisedPersons: METER_READING_AUTHORISED_PERSONS });
};

exports.createSubmission = async (req, res) => {
  const { siteName, submittedBy, readingDate, meterReading, md } = req.body;
  if (!siteName || !submittedBy || !readingDate || meterReading === undefined || meterReading === "") {
    return res.status(400).json({ message: "siteName, submittedBy, readingDate and meterReading are required" });
  }

  const meterImage = req.files?.meterImage?.[0];

  const submission = await MeterReadingSubmission.create({
    siteName,
    submittedBy,
    readingDate,
    meterReading: Number(meterReading),
    md: md !== undefined && md !== "" ? Number(md) : null,
    meterImageUrl: meterImage ? fileToUrl(meterImage) : "",
  });

  const messageLines = [
    `📟 Meter Reading — *${siteName}* (${readingDate})`,
    `Authorised Person: ${submittedBy}`,
    `Meter Reading: ${submission.meterReading}`,
    `MD: ${submission.md ?? "—"}`,
  ];
  // Embedded as a "Label: cloudinary-url" line (not just the separate
  // meterImageUrl field below) so the existing n8n Code node — which scans
  // the message text for cloudinary.com URLs to turn into Slack image
  // blocks — picks it up the same way it does for other modules' photos.
  if (submission.meterImageUrl) messageLines.push(`Meter Image: ${submission.meterImageUrl}`);

  notifyWebhook(
    {
      type: "meterReading",
      siteName,
      submittedBy,
      readingDate,
      meterReading: submission.meterReading,
      md: submission.md,
      meterImageUrl: submission.meterImageUrl,
      submittedAt: submission.submittedAt,
      message: messageLines.join("\n"),
    },
    "N8N_HH_METER_READING_WEBHOOK_URL"
  );

  res.status(201).json(submission);
};

exports.listSubmissions = async (req, res) => {
  const { siteName, submittedBy, dateFrom, dateTo } = req.query;
  const filter = {};
  if (siteName) filter.siteName = siteName;
  if (submittedBy) filter.submittedBy = submittedBy;
  // Only applied when the coordinator actually picks a date — unlike other
  // modules, this page defaults to showing everything (up to 1000, newest
  // first), not a rolling recent window.
  if (dateFrom || dateTo) filter.submittedAt = buildIstDateRangeFilter(dateFrom, dateTo);

  const submissions = await MeterReadingSubmission.find(filter).sort({ submittedAt: -1 }).limit(1000);
  res.json(submissions);
};

// Text/number fields only — the meter image captured at submission time
// isn't editable here (stays as originally uploaded), same convention as
// Vehicle Management's ride edit.
exports.updateSubmission = async (req, res) => {
  const { siteName, submittedBy, readingDate, meterReading, md } = req.body;
  if (!siteName || !submittedBy || !readingDate || meterReading === undefined || meterReading === "") {
    return res.status(400).json({ message: "siteName, submittedBy, readingDate and meterReading are required" });
  }

  const submission = await MeterReadingSubmission.findByIdAndUpdate(
    req.params.id,
    {
      siteName,
      submittedBy,
      readingDate,
      meterReading: Number(meterReading),
      md: md !== undefined && md !== "" ? Number(md) : null,
    },
    { new: true, runValidators: true }
  );
  if (!submission) return res.status(404).json({ message: "Submission not found" });
  res.json(submission);
};

exports.deleteSubmission = async (req, res) => {
  const submission = await MeterReadingSubmission.findByIdAndDelete(req.params.id);
  if (!submission) return res.status(404).json({ message: "Submission not found" });
  res.json({ message: "Deleted" });
};

// Automatic, review-free daily series straight from raw submissions — backs
// the Dashboard graph.
exports.dashboard = async (req, res) => {
  const { siteName, from, to } = req.query;
  if (!siteName || !from || !to) return res.status(400).json({ message: "siteName, from and to are required" });

  const points = await computeSiteDashboard(siteName, from, to);
  res.json({ siteName, from, to, points });
};

exports.exportDashboardPdf = async (req, res) => {
  const { siteName, from, to } = req.query;
  if (!siteName || !from || !to) return res.status(400).json({ message: "siteName, from and to are required" });

  const points = await computeSiteDashboard(siteName, from, to);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=meter-reading-dashboard-${siteName}-${from}-to-${to}.pdf`);
  const doc = buildMeterReadingSiteRangePdf(siteName, from, to, points, { includeStatus: false });
  doc.pipe(res);
  doc.end();
};
