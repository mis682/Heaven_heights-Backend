const ExcelJS = require("exceljs");
const MeterReadingDailyReport = require("../models/MeterReadingDailyReport");
const { METER_READING_SITES } = require("../constants/meterReadingSites");
const { enrichEntries, findPriorReading, findPriorMd, daysBetween } = require("../utils/meterReadingCalc");
const { buildMeterReadingReportPdf } = require("../utils/meterReadingReportPdf");
const { buildMeterReadingSiteRangePdf } = require("../utils/meterReadingSiteRangePdf");

const STATUS_OPTIONS = ["normal", "holiday", "closed"];

exports.meta = async (req, res) => {
  res.json({ sites: METER_READING_SITES, statusOptions: STATUS_OPTIONS });
};

exports.getByDate = async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ message: "date is required" });

  const report = await MeterReadingDailyReport.findOne({ reportDate: date });
  const baseEntries = report
    ? report.entries
    : METER_READING_SITES.map((siteName) => ({ siteName, status: "normal", reading: null, md: null }));

  const entries = await enrichEntries(date, baseEntries);
  res.json({
    _id: report?._id || null,
    reportDate: date,
    status: report?.status || "draft",
    preparedBy: report?.preparedBy || "",
    submittedAt: report?.submittedAt || null,
    entries,
  });
};

exports.saveDraft = async (req, res) => {
  const { reportDate, entries, preparedBy } = req.body;
  if (!reportDate) return res.status(400).json({ message: "reportDate is required" });

  const cleanEntries = (entries || []).map((e) => ({
    siteName: e.siteName,
    status: e.status || "normal",
    reading: e.status === "normal" && e.reading !== "" && e.reading != null ? Number(e.reading) : null,
    md: e.status === "normal" && e.md !== "" && e.md != null ? Number(e.md) : null,
  }));

  const report = await MeterReadingDailyReport.findOneAndUpdate(
    { reportDate, status: "draft" },
    { reportDate, entries: cleanEntries, preparedBy },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );

  const enriched = await enrichEntries(reportDate, report.entries);
  res.json({ ...report.toObject(), entries: enriched });
};

exports.submitReport = async (req, res) => {
  const report = await MeterReadingDailyReport.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
  if (report.status === "submitted") return res.status(400).json({ message: "Report already submitted" });

  const hasAnyEntry = (report.entries || []).some((e) => e.status !== "normal" || e.reading != null);
  if (!hasAnyEntry) return res.status(400).json({ message: "Fill at least one site before submitting" });

  report.status = "submitted";
  report.submittedAt = new Date();
  await report.save();

  const enriched = await enrichEntries(report.reportDate, report.entries);
  res.json({ ...report.toObject(), entries: enriched });
};

exports.unlockReport = async (req, res) => {
  const report = await MeterReadingDailyReport.findByIdAndUpdate(req.params.id, { status: "draft", submittedAt: null }, { new: true });
  if (!report) return res.status(404).json({ message: "Report not found" });
  res.json(report);
};

exports.getReport = async (req, res) => {
  const report = await MeterReadingDailyReport.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
  const enriched = await enrichEntries(report.reportDate, report.entries);
  res.json({ ...report.toObject(), entries: enriched });
};

exports.listSubmitted = async (req, res) => {
  const { from, to } = req.query;
  const filter = { status: "submitted" };
  if (from || to) {
    filter.reportDate = {};
    if (from) filter.reportDate.$gte = from;
    if (to) filter.reportDate.$lte = to;
  }
  const reports = await MeterReadingDailyReport.find(filter).sort({ reportDate: -1 }).select("reportDate preparedBy submittedAt entries");
  const summarized = reports.map((r) => ({
    _id: r._id,
    reportDate: r.reportDate,
    preparedBy: r.preparedBy,
    submittedAt: r.submittedAt,
    siteCount: r.entries.filter((e) => e.status === "normal" && e.reading != null).length,
  }));
  res.json(summarized);
};

// Per-site time series — Date | Reading | Per Day Reading | MD | Per Day MD
// | Status — across a date range, for the Admin Report View's site dropdown.
// Shared by the JSON route and its PDF export.
async function computeSiteHistoryRows(site, from, to) {
  const reports = await MeterReadingDailyReport.find({
    status: "submitted",
    reportDate: { $gte: from, $lte: to },
    "entries.siteName": site,
  })
    .sort({ reportDate: 1 })
    .select("reportDate entries")
    .lean();

  const rows = [];
  for (const r of reports) {
    const entry = r.entries.find((e) => e.siteName === site);
    if (!entry) continue;

    let reading = null;
    let perDayReading = null;
    let spansDays = null;
    if (entry.status === "normal" && entry.reading != null) {
      reading = entry.reading;
      const prior = await findPriorReading(site, r.reportDate);
      if (prior) {
        perDayReading = Math.round((entry.reading - prior.reading) * 100) / 100;
        spansDays = daysBetween(prior.reportDate, r.reportDate);
      }
    }

    let perDayMd = null;
    let mdSpansDays = null;
    if (entry.md != null) {
      const priorMd = await findPriorMd(site, r.reportDate);
      if (priorMd) {
        perDayMd = Math.round((entry.md - priorMd.md) * 100) / 100;
        mdSpansDays = daysBetween(priorMd.reportDate, r.reportDate);
      }
    }

    rows.push({ date: r.reportDate, reading, perDayReading, spansDays, md: entry.md, perDayMd, mdSpansDays, status: entry.status });
  }

  return rows;
}

exports.siteHistory = async (req, res) => {
  const { site, from, to } = req.query;
  if (!site || !from || !to) return res.status(400).json({ message: "site, from and to are required" });

  const rows = await computeSiteHistoryRows(site, from, to);
  res.json({ site, from, to, rows });
};

exports.exportSiteHistoryPdf = async (req, res) => {
  const { site, from, to } = req.query;
  if (!site || !from || !to) return res.status(400).json({ message: "site, from and to are required" });

  const rows = await computeSiteHistoryRows(site, from, to);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=meter-reading-${site}-${from}-to-${to}.pdf`);
  const doc = buildMeterReadingSiteRangePdf(site, from, to, rows, { includeStatus: true });
  doc.pipe(res);
  doc.end();
};

// Total/average/highest/lowest per-day consumption per site, over a date
// range — only counts entries with a real computable perDayReading (not
// Holiday/Closed/first-ever/not-filled).
exports.kpi = async (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ message: "from and to are required" });

  const reports = await MeterReadingDailyReport.find({ status: "submitted", reportDate: { $gte: from, $lte: to } })
    .sort({ reportDate: 1 })
    .select("reportDate entries")
    .lean();

  const bySite = new Map();
  for (const r of reports) {
    for (const entry of r.entries) {
      if (entry.status !== "normal" || entry.reading == null) continue;
      const prior = await findPriorReading(entry.siteName, r.reportDate);
      if (!prior) continue;
      const perDayReading = Math.round((entry.reading - prior.reading) * 100) / 100;

      if (!bySite.has(entry.siteName)) bySite.set(entry.siteName, { siteName: entry.siteName, total: 0, days: 0, max: -Infinity, min: Infinity });
      const s = bySite.get(entry.siteName);
      s.total += perDayReading;
      s.days += 1;
      s.max = Math.max(s.max, perDayReading);
      s.min = Math.min(s.min, perDayReading);
    }
  }

  const rows = [...bySite.values()]
    .map((s) => ({
      siteName: s.siteName,
      totalConsumption: Math.round(s.total * 100) / 100,
      averagePerDay: s.days > 0 ? Math.round((s.total / s.days) * 100) / 100 : 0,
      highestDay: s.max === -Infinity ? 0 : s.max,
      lowestDay: s.min === Infinity ? 0 : s.min,
      daysReported: s.days,
    }))
    .sort((a, b) => a.siteName.localeCompare(b.siteName));

  res.json({ from, to, rows });
};

exports.exportExcel = async (req, res) => {
  const report = await MeterReadingDailyReport.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
  const enriched = await enrichEntries(report.reportDate, report.entries);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(`MeterReading_${report.reportDate}`);
  sheet.columns = [
    { header: "Site Name", key: "siteName", width: 36 },
    { header: "Status", key: "status", width: 12 },
    { header: "Meter Reading", key: "reading", width: 16 },
    { header: "Per Day Reading", key: "perDayReading", width: 18 },
    { header: "MD", key: "md", width: 10 },
    { header: "Per Day MD", key: "perDayMd", width: 14 },
  ];
  enriched.forEach((e) => {
    sheet.addRow({
      siteName: e.siteName,
      status: e.status,
      reading: e.reading ?? "",
      perDayReading: e.perDayReading ?? "",
      md: e.md ?? "",
      perDayMd: e.perDayMd ?? "",
    });
  });
  sheet.getRow(1).font = { bold: true };

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename=meter-reading-${report.reportDate}.xlsx`);
  await workbook.xlsx.write(res);
  res.end();
};

exports.exportPdf = async (req, res) => {
  const report = await MeterReadingDailyReport.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
  const enriched = await enrichEntries(report.reportDate, report.entries);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=meter-reading-${report.reportDate}.pdf`);
  const doc = buildMeterReadingReportPdf(report.reportDate, enriched);
  doc.pipe(res);
  doc.end();
};
