import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parse } from "yaml";
import { ZoSyncConfigSchema } from "./schema";

export async function loadZoConfig(options: { cwd: string; configPath?: string; fallbackConfigPath?: string }) {
  const primary = resolve(options.cwd, options.configPath ?? ".github-zo.yml");
  const fallback = resolve(options.cwd, options.fallbackConfigPath ?? ".zo-gh.yml");
  const candidates = primary === fallback ? [primary] : [primary, fallback];
  let lastError;
  for (const path of candidates) {
    try {
      const source = await readFile(path, "utf8");
      const raw = parse(source);
      return { path, raw, resolved: ZoSyncConfigSchema.parse(raw) };
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(`Unable to load Zo config from ${candidates.join(" or ")}: ${lastError instanceof Error ? lastError.message : String(lastError ?? "unknown error")}`);
}
