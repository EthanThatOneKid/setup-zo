export type SyncDirection = "github-to-zo" | "zo-to-github" | "bidirectional";
export type ConflictStrategy = "github-wins" | "zo-wins" | "manual";

export interface ZoSyncConfig {
  version: "1";
  sync: {
    branch: string;
    sourcePath: string;
    targetPath: string;
    direction: SyncDirection;
    include: string[];
    exclude: string[];
    events: string[];
    reconcile: {
      cadence: string;
      afterWebhook: boolean;
    };
  };
  conflicts?: {
    strategy: ConflictStrategy;
    allowDeletes: boolean;
    allowRenames: boolean;
  };
  notifications: {
    commitComments: boolean;
    statusComments: boolean;
  };
  space?: { url?: string };
  agent?: { model?: string; personaId?: string; priorStateKey?: string };
}

export interface GitHubEventContext {
  name: string;
  ref?: string;
  repository?: string;
  before?: string;
  after?: string;
}

export interface SyncDecision {
  action: "sync" | "ignore" | "reconcile";
  reason: string;
  event: GitHubEventContext;
}
