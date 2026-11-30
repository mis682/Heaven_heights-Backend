const { computeSecurityKpi } = require("../utils/securityKpi");
const { buildGuardKpiPdf } = require("../utils/guardKpiPdf");
const { buildSecurityKpiDetailPdf } = require("../utils/securityKpiDetailPdf");

exports.kpi = async (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ message: "from and to are required (YYYY-MM-DD)" });

  const result = await computeSecurityKpi({ from, to });
  res.json({ from, to, ...result });
};

// Top "Download PDF" button — just the summary (one row: Mukesh Baghel's
// totals), same shape as every other Guard KPI page's PDF export.
exports.kpiExportPdf = async (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ message: "from and to are required (YYYY-MM-DD)" });

  const result = await computeSecurityKpi({ from, to });
  const rows = [
    {
      guardName: result.doerName,
      total: result.total,
      onTime: result.onTime,
      late: result.late,
      noPhoto: result.missed,
      onTimePercent: result.onTimePercent,
    },
  ];
  const totals = {
    total: result.total,
    onTime: result.onTime,
    late: result.late,
    noPhoto: result.missed,
    latePercent: result.latePercent,
    missedPercent: result.missedPercent,
  };

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=security-kpi-${from}-to-${to}.pdf`);
  const doc = buildGuardKpiPdf("Security KPI", from, to, rows, totals);
  doc.pipe(res);
  doc.end();
};

// Row-level PDF icon — the full negative-points breakdown (every Late/Missed
// checkpoint: date, module, guard, checkpoint, scheduled time, status), for
// handing over in an MIS meeting.
exports.kpiDetailExportPdf = async (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ message: "from and to are required (YYYY-MM-DD)" });

  const result = await computeSecurityKpi({ from, to });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=security-kpi-detail-${from}-to-${to}.pdf`);
  const doc = buildSecurityKpiDetailPdf(from, to, result);
  doc.pipe(res);
  doc.end();
};
