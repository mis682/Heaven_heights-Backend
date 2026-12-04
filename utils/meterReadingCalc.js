const MeterReadingDailyReport = require("../models/MeterReadingDailyReport");

function daysBetween(fromDateStr, toDateStr) {
  const a = new Date(`${fromDateStr}T00:00:00Z`);
  const b = new Date(`${toDateStr}T00:00:00Z`);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

// Finds the most recent SUBMITTED report strictly before `reportDate` that
// has a real numeric reading (status "normal") for `siteName` — skips over
// any Holiday/Closed/not-yet-reported gap in between, however many days
// wide, so the delta always compares against the last ACTUAL reading rather
// than silently treating a gap as zero consumption.
async function findPriorReading(siteName, reportDate) {
  const priorReports = await MeterReadingDailyReport.find({
    status: "submitted",
    reportDate: { $lt: reportDate },
    "entries.siteName": siteName,
  })
    .sort({ reportDate: -1 })
    .select("reportDate entries")
    .lean();

  for (const r of priorReports) {
    const entry = r.entries.find((e) => e.siteName === siteName);
    if (entry && entry.status === "normal" && entry.reading != null) {
      return { reading: entry.reading, reportDate: r.reportDate };
    }
  }
  return null;
}

// Enriches a report's raw entries with a derived `perDayReading` (and
// `spansDays`, >1 when the delta covers a gap of Holiday/Closed/missing
// days) — never fabricated/averaged, always the real delta against the
// last actual reading. `null` when there's nothing to compare against yet
// (first-ever reading for that site) or when this entry itself has no
// reading (Holiday/Closed/not filled).
async function enrichEntries(reportDate, entries) {
  const enriched = [];
  for (const entry of entries) {
    const plain = entry.toObject ? entry.toObject() : { ...entry };
    if (plain.status !== "normal" || plain.reading == null) {
      enriched.push({ ...plain, perDayReading: null, spansDays: null });
      continue;
    }

    const prior = await findPriorReading(plain.siteName, reportDate);
    if (!prior) {
      enriched.push({ ...plain, perDayReading: null, spansDays: null });
      continue;
    }

    enriched.push({
      ...plain,
      perDayReading: Math.round((plain.reading - prior.reading) * 100) / 100,
      spansDays: daysBetween(prior.reportDate, reportDate),
    });
  }
  return enriched;
}

module.exports = { enrichEntries, findPriorReading, daysBetween };
