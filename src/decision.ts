export function resolveSyncDecision(config, event) {
  if (!config.sync.events.includes("*") && !config.sync.events.includes(event.name)) {
    return { action: "ignore", reason: `event ${event.name} is not enabled by sync.events`, event };
  }
  if (event.name === "push" && event.ref) {
    const branch = event.ref.startsWith("refs/heads/") ? event.ref.slice("refs/heads/".length) : event.ref;
    if (branch !== config.sync.branch) {
      return { action: "ignore", reason: `push branch ${branch} does not match configured branch ${config.sync.branch}`, event };
    }
  }
  return { action: "sync", reason: "event is in scope", event };
}
