const DoerAssignment = require("../models/DoerAssignment");
const { MIS_MODULE_REGISTRY } = require("../constants/misModuleRegistry");
const { computeChecklistKpi } = require("./checklistKpi");

const FLAT_GROUP = { groupKey: () => "all", groupLabel: () => "all" };

function addToDoer(totals, doerName, row) {
  if (!totals.has(doerName)) totals.set(doerName, { ok: 0, notOk: 0, total: 0 });
  const t = totals.get(doerName);
  t.ok += row.ok || 0;
  t.notOk += row.notOk || 0;
  t.total += row.total || 0;
}

// Aggregates ok/notOk/total across every non-security checklist module
// (see misModuleRegistry.js), per doer, for a date range — summing each
// doer's modules/scopes (from DoerAssignment) into one row per person.
async function computeDoerKpi({ from, to }) {
  const assignments = await DoerAssignment.find({}).lean();
  const byModule = new Map();
  for (const a of assignments) {
    if (!byModule.has(a.moduleKey)) byModule.set(a.moduleKey, []);
    byModule.get(a.moduleKey).push(a);
  }

  const doerTotals = new Map();

  for (const [moduleKey, moduleAssignments] of byModule) {
    const config = MIS_MODULE_REGISTRY[moduleKey];
    if (!config) continue; // security/non-checklist module — not part of MIS KPI
    const Model = config.model();

    if (config.scopes) {
      for (const assignment of moduleAssignments) {
        const scope = config.scopes.find((s) => s.scopeKey === assignment.scopeKey);
        if (!scope) continue;
        const rows = await computeChecklistKpi(Model, {
          from,
          to,
          extraFilter: scope.extraFilter,
          goodStatus: config.goodStatus,
          ...FLAT_GROUP,
        });
        if (rows[0]) addToDoer(doerTotals, assignment.doerName, rows[0]);
      }
    } else if (config.groupByEntry) {
      const rows = await computeChecklistKpi(Model, {
        from,
        to,
        goodStatus: config.goodStatus,
        groupKey: (e) => config.groupByEntry(e).scopeKey,
        groupLabel: (e) => config.groupByEntry(e).scopeLabel,
      });
      for (const row of rows) {
        const assignment = moduleAssignments.find((a) => a.scopeKey === row.key);
        if (assignment) addToDoer(doerTotals, assignment.doerName, row);
      }
    } else {
      const assignment = moduleAssignments.find((a) => a.scopeKey === "") || moduleAssignments[0];
      const rows = await computeChecklistKpi(Model, { from, to, goodStatus: config.goodStatus, ...FLAT_GROUP });
      if (rows[0]) addToDoer(doerTotals, assignment.doerName, rows[0]);
    }
  }

  return [...doerTotals.entries()]
    .map(([doerName, t]) => ({
      doerName,
      totalCount: t.total,
      totalOk: t.ok,
      totalNotOk: t.notOk,
      notOkPercent: t.total > 0 ? Math.round((t.notOk / t.total) * 100) : 0,
    }))
    .sort((a, b) => a.doerName.localeCompare(b.doerName));
}

module.exports = { computeDoerKpi };
