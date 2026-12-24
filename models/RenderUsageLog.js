const mongoose = require("mongoose");

// One document per day the bandwidth screenshot was checked — mirrors the
// columns already tracked by hand in render-usage-log.md (that file stays
// the human-readable copy; this collection is what the MCP server's
// render_bandwidth_log tool and any other remote caller can actually read,
// since the markdown file only ever lived on the local machine).
const RenderUsageLogSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true }, // "YYYY-MM-DD", IST, the day the screenshot was shared
    totalMB: { type: Number, required: true },
    serviceInitiatedMB: { type: Number, required: true },
    httpResponsesMB: { type: Number, required: true },
    websocketMB: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RenderUsageLog", RenderUsageLogSchema);
