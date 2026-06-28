import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import { loadZoConfig } from "../src/load-config";

describe("loadZoConfig", () => {
  test("loads the primary config path", async () => {
    const cwd = await mkdtemp(join(tmpdir(), "setup-zo-primary-"));
    await writeFile(
      join(cwd, ".github-zo.yml"),
      `version: "1"
sync:
  targetPath: /Projects/app
`
    );
    const loaded = await loadZoConfig({ cwd });
    expect(loaded.path.endsWith(".github-zo.yml")).toBe(true);
  });

  test("falls back to the legacy config path", async () => {
    const cwd = await mkdtemp(join(tmpdir(), "setup-zo-fallback-"));
    await writeFile(
      join(cwd, ".zo-gh.yml"),
      `version: "1"
sync:
  targetPath: /Projects/legacy
`
    );
    const loaded = await loadZoConfig({ cwd });
    expect(loaded.path.endsWith(".zo-gh.yml")).toBe(true);
  });
});
