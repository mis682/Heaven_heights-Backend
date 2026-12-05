const HeadOfficeSubmission = require("../models/HeadOfficeSubmission");
const { notifyWebhook } = require("../utils/webhook");
const { sendAlertEmail } = require("../utils/mailer");
const { buildIstDateRangeFilter } = require("../utils/istDateRange");
const { getFormByNumber } = require("../constants/headOfficeForms");

// Photos upload straight from the browser to Cloudinary (see
// api/media/upload-signature) before this ever runs — this just receives
// the resulting URLs as plain JSON, not the files themselves.
exports.createSubmission = async (req, res) => {
  const { submittedBy } = req.body;
  const form = getFormByNumber(req.body.formNumber);
  if (!form) return res.status(400).json({ message: "Invalid form number" });
  if (!submittedBy) return res.status(400).json({ message: "submittedBy is required" });

  const textAnswers = Array.isArray(req.body.textAnswers) ? req.body.textAnswers : [];
  const rawPhotos = Array.isArray(req.body.photos) ? req.body.photos : [];
  const photos = rawPhotos.map((p) => ({
    checkpointLabel: p.checkpointLabel,
    photoUrl: p.photoUrl,
    capturedAt: p.capturedAt ? new Date(p.capturedAt) : new Date(),
    geoLocation: p.geoLocation || {},
  }));

  const submission = await HeadOfficeSubmission.create({
    formNumber: form.formNumber,
    submittedBy,
    photos,
    textAnswers,
  });

  const messageLines = [
    `🏢 *${submittedBy}* submitted *${form.label}* (Head Office) — ${photos.length} checkpoints`,
    "",
    ...photos.map((p) => `${p.checkpointLabel}: ${p.photoUrl}`),
    ...textAnswers.map((t) => `${t.label}: ${t.value}`),
  ];

  notifyWebhook(
    {
      type: "head_office",
      formNumber: form.formNumber,
      formLabel: form.label,
      submittedBy,
      checkpointsCovered: photos.length,
      submittedAt: submission.submittedAt,
      message: messageLines.join("\n"),
    },
    "N8N_HEAD_OFFICE_WEBHOOK_URL"
  );

  res.status(201).json(submission);
};

exports.listSubmissions = async (req, res) => {
  const { formNumber, dateFrom, dateTo } = req.query;
  const filter = {};
  if (formNumber) filter.formNumber = Number(formNumber);
  const dateFilter = buildIstDateRangeFilter(dateFrom, dateTo);
  if (dateFilter) filter.submittedAt = dateFilter;

  const submissions = await HeadOfficeSubmission.find(filter).sort({ submittedAt: -1 });
  res.json(
    submissions.map((s) => ({
      _id: s._id,
      formNumber: s.formNumber,
      submittedBy: s.submittedBy,
      submittedAt: s.submittedAt,
      photoCount: s.photos.length,
    }))
  );
};

// Reported by the public form itself when a submission attempt ultimately
// fails client-side (photo upload or final save) — this never reaches
// createSubmission, so without this there would be zero trace anywhere
// that a doer ever hit a failure. Fire-and-forget email alert, same
// philosophy as the Cloudinary usage alerts — never blocks the doer's UI.
exports.reportFailure = async (req, res) => {
  const { formNumber, submittedBy, stage, errorMessage } = req.body;
  const form = getFormByNumber(formNumber);

  sendAlertEmail({
    subject: `Head Office form submission failed — ${form?.label || `Form ${formNumber}`}`,
    text:
      `A Head Office public form submission failed and was NOT saved.\n\n` +
      `Form: ${form?.label || formNumber}\n` +
      `Submitted by: ${submittedBy || "(not entered yet)"}\n` +
      `Failed at stage: ${stage}\n` +
      `Error: ${errorMessage}\n\n` +
      `The doer saw an error and will likely retry — if they don't, this submission is lost.`,
  }).catch(() => {});

  res.status(202).json({ message: "Reported" });
};

exports.getSubmission = async (req, res) => {
  const submission = await HeadOfficeSubmission.findById(req.params.id);
  if (!submission) return res.status(404).json({ message: "Submission not found" });
  res.json(submission);
};
