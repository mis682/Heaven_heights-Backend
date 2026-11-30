const { computeDoerKpi } = require("../utils/misKpi");

exports.kpi = async (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ message: "from and to are required (YYYY-MM-DD)" });

  const rows = await computeDoerKpi({ from, to });
  const summary = rows.reduce(
    (acc, r) => ({ totalCount: acc.totalCount + r.totalCount, totalOk: acc.totalOk + r.totalOk, totalNotOk: acc.totalNotOk + r.totalNotOk }),
    { totalCount: 0, totalOk: 0, totalNotOk: 0 }
  );
  summary.notOkPercent = summary.totalCount > 0 ? Math.round((summary.totalNotOk / summary.totalCount) * 100) : 0;

  res.json({ from, to, summary, rows });
};
