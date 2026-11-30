const { computeDoerKpi, computeDoerNotOkDetails } = require("../utils/misKpi");
const { buildMisKpiPdf } = require("../utils/misKpiPdf");
const { buildMisDoerDetailPdf } = require("../utils/misDoerDetailPdf");

function summarize(rows) {
  const summary = rows.reduce(
    (acc, r) => ({ totalCount: acc.totalCount + r.totalCount, totalOk: acc.totalOk + r.totalOk, totalNotOk: acc.totalNotOk + r.totalNotOk }),
    { totalCount: 0, totalOk: 0, totalNotOk: 0 }
  );
  summary.notOkPercent = summary.totalCount > 0 ? Math.round((summary.totalNotOk / summary.totalCount) * 100) : 0;
  return summary;
}

exports.kpi = async (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ message: "from and to are required (YYYY-MM-DD)" });

  const rows = await computeDoerKpi({ from, to });
  res.json({ from, to, summary: summarize(rows), rows });
};

exports.kpiExportPdf = async (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ message: "from and to are required (YYYY-MM-DD)" });

  const rows = await computeDoerKpi({ from, to });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=mis-kpi-${from}-to-${to}.pdf`);
  const doc = buildMisKpiPdf(from, to, summarize(rows), rows);
  doc.pipe(res);
  doc.end();
};

exports.doerDetail = async (req, res) => {
  const { doerName, from, to } = req.query;
  if (!doerName || !from || !to) return res.status(400).json({ message: "doerName, from and to are required" });

  const details = await computeDoerNotOkDetails({ doerName, from, to });
  res.json({ doerName, from, to, details });
};

exports.doerDetailExportPdf = async (req, res) => {
  const { doerName, from, to } = req.query;
  if (!doerName || !from || !to) return res.status(400).json({ message: "doerName, from and to are required" });

  const details = await computeDoerNotOkDetails({ doerName, from, to });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=mis-kpi-${doerName.replace(/\s+/g, "-")}-${from}-to-${to}.pdf`);
  const doc = buildMisDoerDetailPdf(doerName, from, to, details);
  doc.pipe(res);
  doc.end();
};
