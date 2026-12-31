import { spawnSync } from "node:child_process";

const schemaUrl =
  process.env.OPENAPI_SCHEMA_URL || "http://127.0.0.1:8001/openapi.json";
const result = spawnSync(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["openapi-typescript", schemaUrl, "-o", "src/api/generated/schema.d.ts"],
  { stdio: "inherit", shell: process.platform === "win32" },
);
if (result.error) throw result.error;
process.exit(result.status ?? 1);
