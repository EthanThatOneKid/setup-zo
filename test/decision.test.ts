import { describe, expect, test } from "bun:test";
import { resolveSyncDecision } from "../src/decision";

const config = {
  version: "1",
  sync: {
    branch: "main",
    sourcePath: ".",
    targetPath: "/Projects/app",
    direction: "github-to-zo",
    include: ["**/*"],
    exclude: [],
    events: ["push"],
    reconcile: { cadence: "daily", afterWebhook: true },
  },
  notifications: { commitComments: false, statusComments: false },
};

describe("resolveSyncDecision", () => {
  test("syncs a push on the configured branch", () => {
    expect(resolveSyncDecision(config, { name: "push", ref: "refs/heads/main" }).action).toBe("sync");
  });
  test("ignores a push on a different branch", () => {
    expect(resolveSyncDecision(config, { name: "push", ref: "refs/heads/dev" }).action).toBe("ignore");
  });
  test("ignores events outside sync.events", () => {
    expect(resolveSyncDecision(config, { name: "release" }).action).toBe("ignore");
  });
});
