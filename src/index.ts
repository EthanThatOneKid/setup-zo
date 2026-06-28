import * as core from "@actions/core";
import { loadZoConfig } from "./load-config";
import { readGitHubEventContext } from "./github-event";
import { resolveSyncDecision } from "./decision";

async function run() {
  const cwd = process.env.GITHUB_WORKSPACE ?? process.cwd();
  const configPath = core.getInput("config-path") || ".github-zo.yml";
  const fallbackConfigPath = core.getInput("fallback-config-path") || ".zo-gh.yml";
  const loaded = await loadZoConfig({ cwd, configPath, fallbackConfigPath });
  const event = await readGitHubEventContext();
  const decision = resolveSyncDecision(loaded.resolved, event);
  core.setOutput("config-path", loaded.path);
  core.setOutput("config-json", JSON.stringify(loaded.resolved));
  core.setOutput("decision-json", JSON.stringify(decision));
  core.setOutput("should-sync", String(decision.action === "sync"));
}

run().catch((error) => core.setFailed(error instanceof Error ? error.message : String(error)));
