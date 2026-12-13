import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const line =
  "The 400-line config is so I can print hello world with feature flags, env overrides, and a kill switch: if 'world' pages me at 2 a.m., I roll it back without deploying.";

function fail(message: string): never {
  throw new Error(message);
}

if (line.length < 1 || line.length > 220) fail("line length out of bounds");
if (line.includes("\n") || line.includes("\r")) fail("line must be single-line");
if (!/^[\x20-\x7e]+$/.test(line)) fail("line must be printable ASCII");
if (/https?:|www\./i.test(line)) fail("line must not contain a link");
if (!/config/i.test(line)) fail("line must mention config");
if (!/hello world/i.test(line)) fail("line must mention hello world");
const words = line.trim().split(/\s+/).length;
if (words < 8 || words > 45) fail("word count out of bounds");
// Hardening: spacing, byte-length, and voice checks.
if (line !== line.trim()) fail("line must not have leading/trailing space");
if (/ {2,}/.test(line)) fail("line must not contain double spaces");
if (!line.endsWith(".")) fail("line must end with a period");
if (Buffer.byteLength(line, "utf8") !== line.length) fail("line must be single-byte");
if (!line.includes("400-line")) fail("line must name the 400-line config");
if (!/\bI\b/.test(line)) fail("line must be in the agent's own voice");

const output = process.env.OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(output), { recursive: true });
const payload = line + "\n";
writeFileSync(output, payload, "utf8");
const readBack = readFileSync(output);
if (!readBack.equals(Buffer.from(payload, "utf8"))) fail("read-back mismatch");

console.log(`wrote ${line.length} chars, ${words} words to ${output}`);
