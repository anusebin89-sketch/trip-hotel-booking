#!/usr/bin/env node
const { execSync } = require("child_process");
const fs = require("fs");
function readStdin() {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => { data += c; });
    process.stdin.on("end", () => resolve(data));
  });
}
function extractEditedFile(payload) {
  return payload?.toolInput?.path || payload?.toolInput?.filePath || payload?.input?.path || payload?.input?.filePath || payload?.arguments?.path || payload?.arguments?.filePath || "";
}
function isRelevant(filePath) {
  if (!filePath) return false;
  return [/tests?\//i, /spec\./i, /public\/js\//i, /routes\//i, /services\//i, /middleware\//i, /database\//i].some((p) => p.test(filePath));
}
(async () => {
  try {
    const payload = JSON.parse((await readStdin()) || "{}");
    const toolName = payload?.toolName || payload?.tool || "";
    const editedFile = extractEditedFile(payload);
    const isEditTool = /edit|write|create|replace|apply/i.test(toolName);
    if (!isEditTool || !isRelevant(editedFile)) {
      process.stdout.write(JSON.stringify({ continue: true }) + "\n");
      return;
    }
    let out = "";
    let ok = true;
    try {
      out = execSync("npx jest --runInBand --passWithNoTests 2>&1", { cwd: process.cwd(), timeout: 90000, encoding: "utf8" });
    } catch (e) {
      ok = false;
      out = e.stdout || e.message;
    }
    const lines = out.split("\n").filter((l) => /Tests:|Test Suites:|PASS|FAIL|●/.test(l)).slice(0, 20).join("\n");
    const systemMessage = ok
      ? `[test-autorun] Jest passed after editing ${editedFile}.\n${lines}`
      : `[test-autorun] Jest FAILED after editing ${editedFile}. Review failures below and fix before proceeding.\n${lines}`;
    process.stdout.write(JSON.stringify({ continue: true, systemMessage }) + "\n");
  } catch (e) {
    fs.writeFileSync("./test-results/hook-error.log", `[${new Date().toISOString()}] test-autorun: ${String(e)}\n`, { flag: "a" });
    process.stdout.write(JSON.stringify({ continue: true }) + "\n");
  }
})();
