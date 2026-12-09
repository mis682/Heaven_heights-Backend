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

  // MD's own "last known" tracker is separate from the reading one — a
  // submission can have a reading but no MD (it's optional on the form), so
  // the last MD actually seen can be several submissions further back.
  const priorMdSub = await MeterReadingSubmission.findOne({ siteName, readingDate: { $lt: from }, md: { $ne: null } })
    .sort({ readingDate: -1 })
    .select("readingDate md")
    .lean();

  let lastReading = priorSub ? priorSub.meterReading : null;
  let lastDate = priorSub ? priorSub.readingDate : null;
  let lastMd = priorMdSub ? priorMdSub.md : null;
  let lastMdDate = priorMdSub ? priorMdSub.readingDate : null;

  const points = [];
  for (const date of [...byDate.keys()].sort()) {
    const sub = byDate.get(date);
    const perDayReading = lastReading != null ? Math.round((sub.meterReading - lastReading) * 100) / 100 : null;
    const spansDays = lastDate ? daysBetween(lastDate, date) : null;

    let perDayMd = null;
    let mdSpansDays = null;
    if (sub.md != null) {
      if (lastMd != null) {
        perDayMd = Math.round((sub.md - lastMd) * 100) / 100;
        mdSpansDays = daysBetween(lastMdDate, date);
      }
      lastMd = sub.md;
      lastMdDate = date;
    }

    points.push({ date, reading: sub.meterReading, perDayReading, spansDays, md: sub.md, perDayMd, mdSpansDays });
    lastReading = sub.meterReading;
    lastDate = date;
  }

  return points;
}

module.exports = { computeSiteDashboard };
