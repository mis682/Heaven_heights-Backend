const Project = require("../models/Project");
const Checkpoint = require("../models/Checkpoint");
const { computeFixedHourGuardKpi } = require("./patrolRoundSla");
const { computeGardenCityGuardKpiRows } = require("../controllers/gardenCityPatrolReportController");
const { computeNightGuardKpi } = require("./nightGuardKpi");

// Every patrol site besides Garden City (which has its own fixed 51-slot
// schedule, handled separately via computeGardenCityGuardKpiRows) — same
// slug list as PATROL_SITES in frontend/src/layouts/navConfig.js minus
// garden-city.
const OTHER_PATROL_SITE_SLUGS = ["regal-garden", "nature-park", "wildflower", "school"];

// Single fixed doer for now — Mukesh Baghel is the only person accountable
// for all guard checkpoints + Night Guard. If this ever needs to split
// across multiple guard supervisors, this would move to the same
// DoerAssignment-driven pattern as misKpi.js.
const SECURITY_DOER_NAME = "Mukesh Baghel";

function addTotals(acc, r) {
  acc.total += r.total;
  acc.onTime += r.onTime;
  acc.late += r.late;
  acc.missed += r.noPhoto;
}

// Combines Patrol (all sites, all guard checkpoints) + Night Guard into one
// On Time / Late / Missed total — same on-time/late/missed semantics as the
// existing per-site Guard KPI pages, just rolled up across every site.
async function computeSecurityKpi({ from, to }) {
  const totals = { total: 0, onTime: 0, late: 0, missed: 0 };
  const details = [];

  const gcRows = await computeGardenCityGuardKpiRows(from, to);
  gcRows.forEach((r) => {
    addTotals(totals, r);
    r.lateDetails.forEach((d) =>
      details.push({
        date: d.date,
        module: "Patrol — Garden City",
        guardName: r.guardName,
        checkpoint: d.checkpointLabel,
        scheduledTime: d.scheduledTime,
        lateByMinutes: d.lateByMinutes,
      })
    );
  });

  for (const slug of OTHER_PATROL_SITE_SLUGS) {
    const project = await Project.findOne({ slug });
    if (!project) continue;
    const checkpoints = await Checkpoint.find({ projectId: project._id }).sort({ order: 1 });
    const checkpointLabel = (id) => checkpoints.find((c) => c.checkpointId === id)?.name || `Checkpoint ${id}`;

    const rows = await computeFixedHourGuardKpi({ projectId: project._id, projectSlug: slug, from, to, checkpointCount: project.checkpointCount });
    rows.forEach((r) => {
      addTotals(totals, r);
      r.lateDetails.forEach((d) =>
        details.push({
          date: d.date,
          module: `Patrol — ${project.name}`,
          guardName: r.guardName,
          checkpoint: checkpointLabel(d.checkpointId),
          scheduledTime: new Date(d.roundStart).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true }),
          lateByMinutes: d.lateByMinutes,
        })
      );
    });
  }

  const ngRows = await computeNightGuardKpi({ from, to });
  ngRows.forEach((r) => {
    addTotals(totals, r);
    r.lateDetails.forEach((d) =>
      details.push({
        date: new Date(d.before).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
        module: "Night Guard",
        guardName: r.guardName,
        checkpoint: "Hourly check-in",
        scheduledTime: new Date(d.before).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true }),
        lateByMinutes: d.lateByMinutes,
      })
    );
  });

  details.sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));

  return {
    doerName: SECURITY_DOER_NAME,
    total: totals.total,
    onTime: totals.onTime,
    late: totals.late,
    missed: totals.missed,
    onTimePercent: totals.total > 0 ? Math.round((totals.onTime / totals.total) * 100) : 0,
    latePercent: totals.total > 0 ? Math.round((totals.late / totals.total) * 100) : 0,
    missedPercent: totals.total > 0 ? Math.round((totals.missed / totals.total) * 100) : 0,
    details,
  };
}

module.exports = { computeSecurityKpi, SECURITY_DOER_NAME };
