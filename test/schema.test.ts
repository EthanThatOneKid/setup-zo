import { describe, expect, test } from "bun:test";
import { ZoSyncConfigSchema } from "../src/schema";

describe("ZoSyncConfigSchema", () => {
  test("fills in sensible defaults", () => {
    const config = ZoSyncConfigSchema.parse({ version: "1", sync: { targetPath: "/Projects/app" } });
    expect(config.sync.branch).toBe("main");
    expect(config.sync.sourcePath).toBe(".");
    expect(config.sync.direction).toBe("github-to-zo");
    expect(config.notifications.commitComments).toBe(false);
  });

  test("requires conflicts for bidirectional sync", () => {
    expect(() => ZoSyncConfigSchema.parse({ version: "1", sync: { targetPath: "/Projects/app", direction: "bidirectional" } })).toThrow(/conflicts is required/);
  });
});
