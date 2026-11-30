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

// Full Not-OK drill-down for one doer — every failing checkpoint/staff
// entry across every module/scope assigned to them, so they (or whoever
// manages them) can see exactly which checkpoint, on which date, in which
// module, drove their KPI down. Used by the "Download Detail PDF" button
// per doer row on the MIS KPI page.
async function computeDoerNotOkDetails({ doerName, from, to }) {
  const assignments = await DoerAssignment.find({ doerName }).lean();
  const details = [];

  for (const assignment of assignments) {
    const config = MIS_MODULE_REGISTRY[assignment.moduleKey];
    if (!config) continue;
    const Model = config.model();

    let extraFilter = {};
    if (config.scopes) {
      const scope = config.scopes.find((s) => s.scopeKey === assignment.scopeKey);
      if (!scope) continue;
      extraFilter = scope.extraFilter;
    }

    let groupKey = config.detailGroupKey;
    let groupLabel = config.detailGroupLabel;
    if (config.groupByEntry) {
      // Restrict entries to this doer's exact scope (e.g. one site+designation
      // out of Maintenance Uniform's many) by returning null for the rest —
      // computeChecklistKpi skips any entry whose groupKey is null/undefined.
      groupKey = (e) => (config.groupByEntry(e).scopeKey === assignment.scopeKey ? config.detailGroupKey(e) : null);
    }

    const rows = await computeChecklistKpi(Model, { from, to, extraFilter, goodStatus: config.goodStatus, groupKey, groupLabel });
    for (const row of rows) {
      for (const d of row.notOkDetails) {
        details.push({ module: config.label, scope: assignment.scopeLabel, checkpoint: row.label, date: d.date, status: d.status });
      }
    }
  }

  return details.sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
}

module.exports = { computeDoerKpi, computeDoerNotOkDetails };
