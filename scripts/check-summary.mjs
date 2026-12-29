// Checks the agent's recall summary against the bulletin it was given, so the agent never grades its own work.
// Exits 1 with one reason when a fact is missing, which tells recall-triage.yml to retry or escalate.
import { existsSync, readFileSync } from "node:fs";

const recallId = process.env.RECALL_ID ?? "";
const bulletinPath = `data/bulletins/${recallId}.json`;
const summaryPath = "recall-summary.md";

/** Prints the reason and stops with a failing exit code. */
function fail(reason) {
  console.error(`check-summary: ${reason}`);
  process.exit(1);
}

if (!existsSync(bulletinPath)) fail(`${bulletinPath} is missing`);
if (!existsSync(summaryPath)) fail(`${summaryPath} is missing`);

const bulletin = JSON.parse(readFileSync(bulletinPath, "utf8"));
const summary = readFileSync(summaryPath, "utf8");
const facts = [bulletin.recallId, bulletin.partNumber, ...bulletin.modelYears.map(String)];
const missing = facts.filter((fact) => !summary.includes(fact));

if (missing.length > 0) fail(`the summary is missing ${missing.join(", ")}`);
console.log(`check-summary: all ${facts.length} facts match ${bulletinPath}`);
