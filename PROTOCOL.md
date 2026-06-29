# Zo sync protocol

The Zo sync protocol defines how a GitHub repository and a [Zo cloud computer](https://docs.zocomputer.com) stay in sync — what config drives it, what events trigger it, and how conflicts are resolved.

## What is Zo?

[Zo Computer](https://zo.computer) is a personal cloud server. It has a filesystem, shell, AI, and can run services, host websites, and automate tasks. See [docs.zocomputer.com](https://docs.zocomputer.com) for the full picture. This protocol is how Zo knows what files to sync from GitHub and when.

## End-to-end flow

```
GitHub event → Load config → Validate → Decide → [sync | reconcile | ignore]
```

1. **GitHub event** fires (push, workflow_dispatch, etc.)
2. The **config file** is loaded from `.github-zo.yml` at the repo root (with `.zo-gh.yml` as a legacy fallback)
3. Config is **validated** against the schema — defaults are applied for any missing fields
4. The **decision engine** evaluates the event against the config:
   - Is this event type enabled (`sync.events`)?
   - Is this push on the configured branch (`sync.branch`)?
5. A **decision** is produced: `sync` (go now), `reconcile` (sync later), or `ignore` (skip)
6. Downstream consumers use the decision output to execute or schedule the actual file transfer

## Config file

Place `.github-zo.yml` at the repository root. A legacy `.zo-gh.yml` is supported as a fallback for migration — `.github-zo.yml` takes precedence when both exist.

## All config fields

### `version` (required)

The protocol version. Currently only `"1"` is valid.

### `sync.branch`

The git branch to watch.

- **Type:** string
- **Default:** `main`
- **Example:** `main`, `prod`, `deploy`

### `sync.sourcePath`

The directory within the repository to sync.

- **Type:** string (repo-relative path)
- **Default:** `.`
- **Example:** `.`, `dist/`, `configs/`

### `sync.targetPath`

The destination path on Zo where files should land.

- **Type:** string (absolute path starting with `/`)
- **Required:** yes
- **Example:** `/home/zo/Projects/my-app`

### `sync.direction`

Which direction the sync flows.

- **Type:** enum
- **Default:** `github-to-zo`
- **Options:**
  - `github-to-zo` — changes on GitHub push to Zo
  - `zo-to-github` — changes on Zo commit back to GitHub
  - `bidirectional` — both directions (requires a `conflicts` strategy)

### `sync.include`

Glob patterns for files to include in the sync.

- **Type:** string array
- **Default:** `["**/*"]`

### `sync.exclude`

Glob patterns for files to exclude from the sync.

- **Type:** string array
- **Default:** `[]`

### `sync.events`

GitHub event names that should trigger a sync.

- **Type:** string array
- **Default:** `["push"]`
- **Example:** `["push", "workflow_dispatch"]`
- Special value `"*"` matches all events.

### `sync.reconcile.cadence`

How often a scheduled reconciliation sync runs.

- **Type:** string
- **Default:** `daily`
- **Example:** `hourly`, `daily`, `weekly`
- Reconciliation picks up anything missed by event-driven syncs (e.g., if Zo was offline during a push).

### `sync.reconcile.afterWebhook`

Whether to trigger a reconciliation immediately after an event-driven sync completes. This ensures Zo's state is fully consistent right away, not just on the next cadence.

- **Type:** boolean
- **Default:** `true`

### `conflicts.strategy`

How to resolve conflicting changes when `sync.direction` is `bidirectional`.

- **Type:** enum
- **Required:** when `sync.direction` is `bidirectional`
- **Options:**
  - `github-wins` — GitHub version overwrites Zo
  - `zo-wins` — Zo version overwrites GitHub
  - `manual` — leave conflicted files for manual resolution

### `conflicts.allowDeletes`

Whether a sync from one side can delete files on the other side.

- **Type:** boolean
- **Default:** `false`

### `conflicts.allowRenames`

Whether a rename on one side is mirrored as a rename on the other (vs. delete + recreate).

- **Type:** boolean
- **Default:** `true`

### `notifications.commitComments`

Post a comment on the triggering commit when a sync runs.

- **Type:** boolean
- **Default:** `false`

### `notifications.statusComments`

Post commit status checks for sync results.

- **Type:** boolean
- **Default:** `false`

### `space.url`

A Zo.space site URL associated with this project. Reserved for future use (e.g., auto-deploying the synced content to a Zo.space site).

- **Type:** string (URL)
- **Optional**

### `agent.model`

An AI model identifier for Zo to use when processing synced content. Reserved for future use.

- **Type:** string
- **Optional**
- **Example:** `anthropic:claude-sonnet-4`

### `agent.personaId`

A Zo persona identifier for context-aware processing. Reserved for future use.

- **Type:** string
- **Optional**

### `agent.priorStateKey`

A key for maintaining state across sync runs. Reserved for future use (e.g., incremental syncs that remember what was already processed).

- **Type:** string
- **Optional**

## Decision outcomes

The decision engine produces one of three actions:

| Action | Meaning | When |
|---|---|---|
| `sync` | Sync now | Event is in scope and on the right branch |
| `ignore` | Skip this event | Event type is not enabled, or push is on a non-configured branch |
| `reconcile` | Sync later on cadence | Event matches but should be handled by reconciliation instead |

Each decision includes a `reason` string explaining why, plus the original event context (`name`, `ref`, `repository`).

## Full example

```yaml
version: "1"
sync:
  branch: main
  sourcePath: .
  targetPath: /home/zo/Projects/my-app
  direction: bidirectional
  include:
    - "**/*"
  exclude:
    - node_modules/
    - .git/
  events:
    - push
    - workflow_dispatch
  reconcile:
    cadence: daily
    afterWebhook: true
conflicts:
  strategy: github-wins
  allowDeletes: false
  allowRenames: true
notifications:
  commitComments: false
  statusComments: false
space:
  url: https://my-app.zo.space
agent:
  model: anthropic:claude-sonnet-4
```
