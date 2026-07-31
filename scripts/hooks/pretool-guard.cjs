#!/usr/bin/env node
const fs = require("fs");
function readStdin() {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => { data += c; });
    process.stdin.on("end", () => resolve(data));
  });
}
function getCommand(payload) {
  return payload?.toolInput?.command || payload?.input?.command || payload?.command || "";
}
(async () => {
  try {
    const payload = JSON.parse((await readStdin()) || "{}");
    const cmd = getCommand(payload);
    const blocked = [/\bgit\s+reset\s+--hard\b/i, /\bgit\s+checkout\s+--\b/i, /\brm\s+-rf\s+\/$/i, /\bsudo\b/i]
      .some((p) => p.test(cmd));
    if (!blocked) {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow" } }) + "\n");
      process.exit(0);
    }
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "Potentially destructive command blocked by workspace policy" }, stopReason: "Blocked risky command" }) + "\n");
    process.exit(0);
  } catch (e) {
    fs.writeFileSync("./test-results/hook-error.log", `[${new Date().toISOString()}] ${String(e)}\n`, { flag: "a" });
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "Guard hook parse failure; requesting confirmation" } }) + "\n");
    process.exit(0);
  }
})();
