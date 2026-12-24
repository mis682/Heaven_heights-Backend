const express = require("express");
const router = express.Router();
const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const { createMcpServer } = require("../mcp/server");

// Bearer-token gate — the only thing standing between this endpoint and
// anyone on the internet, since none of the tools themselves require a
// logged-in app user. Same shared-secret pattern as CRON_SECRET, deliberately
// a separate env var (MCP_ACCESS_TOKEN) so rotating one never touches the
// other service's access.
function checkAccessToken(req, res) {
  if (!process.env.MCP_ACCESS_TOKEN) {
    res.status(503).json({ message: "MCP server not configured" });
    return false;
  }
  if (req.headers.authorization !== `Bearer ${process.env.MCP_ACCESS_TOKEN}`) {
    res.status(401).json({ message: "Unauthorized" });
    return false;
  }
  return true;
}

// Stateless — a fresh McpServer + transport per request, same pattern as the
// SDK's own simpleStatelessStreamableHttp example. No session store needed
// since every tool call here is an independent read; nothing is carried
// between requests.
router.post("/", async (req, res) => {
  if (!checkAccessToken(req, res)) return;

  const server = createMcpServer();
  try {
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
    res.on("close", () => {
      transport.close();
      server.close();
    });
  } catch (err) {
    console.error("[mcp] request failed", err);
    if (!res.headersSent) {
      res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal server error" }, id: null });
    }
  }
});

router.get("/", (req, res) => {
  if (!checkAccessToken(req, res)) return;
  res.writeHead(405).end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed." }, id: null }));
});

router.delete("/", (req, res) => {
  if (!checkAccessToken(req, res)) return;
  res.writeHead(405).end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed." }, id: null }));
});

module.exports = router;
