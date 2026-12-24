const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { z } = require("zod");

const { getCloudinaryUsageSnapshot } = require("../utils/cloudinaryUsageSnapshot");
const { getBacklogSnapshot } = require("../utils/backlogSnapshot");
const RenderUsageLog = require("../models/RenderUsageLog");
const { computeSecurityKpi } = require("../utils/securityKpi");
const { computeDoerKpi, computeDoerNotOkDetails } = require("../utils/misKpi");

function textResult(data) {
  return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
}

// Every tool here only ever reads (Model.find/.lean(), the existing
// read-only report-computation utilities) — nothing in this file calls
// .save()/.create()/.updateOne()/.deleteOne() on anything, so there is no
// tool on this server that can change app data, independent of which DB
// credentials the underlying connection happens to use.
function createMcpServer() {
  const server = new McpServer({ name: "heaven-heights", version: "1.0.0" });

  server.tool(
    "cloudinary_usage",
    "Live Cloudinary credit usage (%) across every account in the failover chain, plus which account is currently active.",
    {},
    async () => textResult(await getCloudinaryUsageSnapshot())
  );

  server.tool(
    "backlog_count",
    "Current count of photos still sitting on Cloudinary (not yet archived to Drive), broken down by module.",
    {},
    async () => textResult(await getBacklogSnapshot())
  );

  server.tool(
    "render_bandwidth_log",
    "Recent daily Render bandwidth-usage log entries (total/Service-Initiated/HTTP Responses GB, oldest first).",
    { days: z.number().int().positive().max(90).optional().describe("How many most-recent entries to return (default 10).") },
    async ({ days }) => {
      const entries = await RenderUsageLog.find({})
        .sort({ date: -1 })
        .limit(days || 10)
        .lean();
      return textResult(entries.reverse());
    }
  );

  server.tool(
    "security_kpi",
    "Security module (Patrol all sites + Night Guard) On Time / Late / Missed compliance totals and %, for a date range, plus the detail list of every late/missed check-in.",
    {
      from: z.string().describe("Start date, YYYY-MM-DD"),
      to: z.string().describe("End date, YYYY-MM-DD"),
    },
    async ({ from, to }) => textResult(await computeSecurityKpi({ from, to }))
  );

  server.tool(
    "housekeeping_kpi",
    "Housekeeping/Property Management/Hospitality doer-wise compliance KPI (OK/Not OK counts and %) for a date range, one row per assigned doer.",
    {
      from: z.string().describe("Start date, YYYY-MM-DD"),
      to: z.string().describe("End date, YYYY-MM-DD"),
    },
    async ({ from, to }) => textResult(await computeDoerKpi({ from, to }))
  );

  server.tool(
    "housekeeping_doer_details",
    "Every Not-OK checkpoint entry (date, module, checkpoint, status) for one named Housekeeping doer, over a date range — the drill-down behind that doer's KPI %.",
    {
      doerName: z.string().describe("Exact doer name, as shown on the MIS KPI page"),
      from: z.string().describe("Start date, YYYY-MM-DD"),
      to: z.string().describe("End date, YYYY-MM-DD"),
    },
    async ({ doerName, from, to }) => textResult(await computeDoerNotOkDetails({ doerName, from, to }))
  );

  return server;
}

module.exports = { createMcpServer };
