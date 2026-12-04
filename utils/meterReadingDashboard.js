const MeterReadingSubmission = require("../models/MeterReadingSubmission");
const { daysBetween } = require("./meterReadingCalc");

function istDateKey(date) {
  return new Date(date.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Daily Meter Reading / MD series straight from raw public-form submissions —
// no coordinator review involved, unlike the Daily Report pipeline. When a
// day has no submission at all it's simply absent from `points` (not
// fabricated as 0) — the per-day delta for the day reporting resumes spans
// however many days were actually missed, same "never fabricate a gap"
// rule as the Daily Report's computation.
async function computeSiteDashboard(siteName, from, to) {
  const rangeStart = new Date(`${from}T00:00:00+05:30`);
  const rangeEnd = new Date(`${to}T23:59:59.999+05:30`);

  const subs = await MeterReadingSubmission.find({ siteName, submittedAt: { $gte: rangeStart, $lte: rangeEnd } })
    .sort({ submittedAt: 1 })
    .select("submittedAt meterReading md")
    .lean();

  // One point per IST calendar day — the latest submission on a day wins if
  // more than one came in (e.g. a correction re-submit).
  const byDate = new Map();
  for (const s of subs) byDate.set(istDateKey(s.submittedAt), s);

  const priorSub = await MeterReadingSubmission.findOne({ siteName, submittedAt: { $lt: rangeStart } })
    .sort({ submittedAt: -1 })
    .select("submittedAt meterReading")
    .lean();

  let lastReading = priorSub ? priorSub.meterReading : null;
  let lastDate = priorSub ? istDateKey(priorSub.submittedAt) : null;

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
