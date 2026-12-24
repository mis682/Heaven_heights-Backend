const { cloudinary, CLOUDINARY_ACCOUNTS } = require("../middleware/upload");
const CloudinaryAlertState = require("../models/CloudinaryAlertState");

// Shared by GET /api/media/cloudinary-usage and the MCP `cloudinary_usage`
// tool, so both read exactly the same live snapshot.
async function getCloudinaryUsageSnapshot() {
  const results = await Promise.all(
    CLOUDINARY_ACCOUNTS.map(async (account) => {
      try {
        const usage = await cloudinary.api.usage({
          cloud_name: account.cloud_name,
          api_key: account.api_key,
          api_secret: account.api_secret,
        });
        return {
          label: account.label,
          cloud_name: account.cloud_name,
          credits_used: usage.credits?.usage,
          credits_limit: usage.credits?.limit,
          credits_used_percent: usage.credits?.used_percent,
        };
      } catch (err) {
        const error = err?.message || err?.error?.message || (typeof err === "string" ? err : JSON.stringify(err)) || "Unknown error";
        return { label: account.label, cloud_name: account.cloud_name, error };
      }
    })
  );
  const state = await CloudinaryAlertState.findOne().lean();
  const activeAccount = CLOUDINARY_ACCOUNTS[state?.activeAccountIndex || 0]?.label || "Primary";
  return { activeAccount, accounts: results, recentHealthCheckFailures: state?.recentHealthCheckFailures || [] };
}

module.exports = { getCloudinaryUsageSnapshot };
