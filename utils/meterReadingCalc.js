const MeterReadingDailyReport = require("../models/MeterReadingDailyReport");

function daysBetween(fromDateStr, toDateStr) {
  const a = new Date(`${fromDateStr}T00:00:00Z`);
  const b = new Date(`${toDateStr}T00:00:00Z`);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

function round2(n) {
  return Math.round(n * 100) / 100;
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

// Same idea as findPriorReading but for MD — some sites need MD tracked
// daily too, independent of whether the meter-reading side was Holiday/
// Closed that day (MD isn't gated on `status`, only on having a value).
async function findPriorMd(siteName, reportDate) {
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
    if (entry && entry.md != null) {
      return { md: entry.md, reportDate: r.reportDate };
    }
  }
  return null;
}

// Enriches a report's raw entries with derived `perDayReading`/`spansDays`
// and `perDayMd`/`mdSpansDays` — never fabricated/averaged, always the real
// delta against the last actual value. `null` when there's nothing to
// compare against yet (first-ever value for that site) or when this entry
// itself has no reading/MD (Holiday/Closed/not filled).
async function enrichEntries(reportDate, entries) {
  const enriched = [];
  for (const entry of entries) {
    const plain = entry.toObject ? entry.toObject() : { ...entry };
    let perDayReading = null;
    let spansDays = null;
    let perDayMd = null;
    let mdSpansDays = null;

    if (plain.status === "normal" && plain.reading != null) {
      const prior = await findPriorReading(plain.siteName, reportDate);
      if (prior) {
        perDayReading = round2(plain.reading - prior.reading);
        spansDays = daysBetween(prior.reportDate, reportDate);
      }
    }

    if (plain.md != null) {
      const priorMd = await findPriorMd(plain.siteName, reportDate);
      if (priorMd) {
        perDayMd = round2(plain.md - priorMd.md);
        mdSpansDays = daysBetween(priorMd.reportDate, reportDate);
      }
    }

    enriched.push({ ...plain, perDayReading, spansDays, perDayMd, mdSpansDays });
  }
  return enriched;
}

module.exports = { enrichEntries, findPriorReading, findPriorMd, daysBetween };
