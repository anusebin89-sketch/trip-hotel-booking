#!/usr/bin/env node
const fs = require("fs");
const REQUIRED = ["correctness", "error handling", "code clarity", "dependency safety"];
function readStdin() {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => { data += c; });
    process.stdin.on("end", () => resolve(data));
  });
}
function text(v) { return typeof v === "string" ? v : ""; }
(async () => {
  try {
    const payload = JSON.parse((await readStdin()) || "{}");
    const name = text(payload?.subagentName || payload?.agentName || payload?.hookEventContext?.subagent?.name).toLowerCase();
    if (!name.includes("pr-creator-specialist")) {
      process.stdout.write(JSON.stringify({ continue: true }) + "\n");
      return;
    }
    const content = [
      text(payload?.response?.content),
      text(payload?.result?.content),
      text(payload?.assistantMessage?.content),
      text(payload?.output),
      text(payload?.text),
      text(payload?.message),
    ].join("\n").toLowerCase();
    if (!content.trim()) {
      process.stdout.write(JSON.stringify({ continue: true, systemMessage: "PR checkpoint hook skipped: no subagent output text found in hook payload." }) + "\n");
      return;
    }
    const missing = REQUIRED.filter((k) => !content.includes(k));
    if (missing.length === 0) {
      process.stdout.write(JSON.stringify({ continue: true, systemMessage: "PR checkpoint hook passed: all required checkpoint gates are present." }) + "\n");
      return;
    }
    process.stdout.write(JSON.stringify({ continue: false, stopReason: `PR checkpoint hook blocked output. Missing gates: ${missing.join(", ")}`, systemMessage: `Add missing checkpoint gates to PR draft: ${missing.join(", ")}` }) + "\n");
  } catch (e) {
    fs.writeFileSync("./test-results/hook-error.log", `[${new Date().toISOString()}] ${String(e)}\n`, { flag: "a" });
    process.stdout.write(JSON.stringify({ continue: true, systemMessage: "PR checkpoint hook parse failure: allowing flow to continue." }) + "\n");
  }
})();
