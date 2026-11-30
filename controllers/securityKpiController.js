const { computeSecurityKpi } = require("../utils/securityKpi");
const { buildGuardKpiPdf } = require("../utils/guardKpiPdf");

exports.kpi = async (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ message: "from and to are required (YYYY-MM-DD)" });

  const result = await computeSecurityKpi({ from, to });
  res.json({ from, to, ...result });
};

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
  const totals = { total: result.total, onTime: result.onTime, late: result.late, noPhoto: result.missed, latePercent: result.latePercent, missedPercent: result.missedPercent };

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=security-kpi-${from}-to-${to}.pdf`);
  const doc = buildGuardKpiPdf("Security KPI", from, to, rows, totals);
  doc.pipe(res);
  doc.end();
};
