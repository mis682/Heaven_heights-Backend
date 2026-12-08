const MeterReadingSubmission = require("../models/MeterReadingSubmission");
const { daysBetween } = require("./meterReadingCalc");

// Daily Meter Reading / MD series straight from raw public-form submissions —
// no coordinator review involved, unlike the Daily Report pipeline. Grouped
// by `readingDate` (the date the submitter picked for the reading, not when
// they happened to submit it). When a day has no submission at all it's
// simply absent from `points` (not fabricated as 0) — the per-day delta for
// the day reporting resumes spans however many days were actually missed,
// same "never fabricate a gap" rule as the Daily Report's computation.
async function computeSiteDashboard(siteName, from, to) {
  const subs = await MeterReadingSubmission.find({ siteName, readingDate: { $gte: from, $lte: to } })
    .sort({ readingDate: 1, submittedAt: 1 })
    .select("readingDate meterReading md")
    .lean();

  // One point per reading date — the latest submission for that date wins
  // if more than one came in (e.g. a correction re-submit).
  const byDate = new Map();
  for (const s of subs) byDate.set(s.readingDate, s);

  const priorSub = await MeterReadingSubmission.findOne({ siteName, readingDate: { $lt: from } })
    .sort({ readingDate: -1 })
    .select("readingDate meterReading")
    .lean();

  let lastReading = priorSub ? priorSub.meterReading : null;
  let lastDate = priorSub ? priorSub.readingDate : null;

  const points = [];
  for (const date of [...byDate.keys()].sort()) {
    const sub = byDate.get(date);
    const perDayReading = lastReading != null ? Math.round((sub.meterReading - lastReading) * 100) / 100 : null;
    const spansDays = lastDate ? daysBetween(lastDate, date) : null;
    points.push({ date, reading: sub.meterReading, perDayReading, spansDays, md: sub.md });
    lastReading = sub.meterReading;
    lastDate = date;
  }

  return points;
}

module.exports = { computeSiteDashboard };
