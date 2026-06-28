# Zo sync protocol

A GitHub event arrives, the repo config is loaded, Zo decides whether the event matters, and then Zo either syncs now or reconciles later.

## Canonical config file

Use `.github-zo.yml` at the repo root.

A legacy `.zo-gh.yml` fallback is supported for migration.

## Required config

- `version`
- `sync.targetPath`

## Defaults

- `sync.branch` → `main`
- `sync.sourcePath` → `.`
- `sync.direction` → `github-to-zo`
- `sync.include` → `**/*`
- `sync.exclude` → empty list
- `sync.reconcile.cadence` → `daily`
- `sync.reconcile.afterWebhook` → `true`
- `sync.events` → `push`
- `notifications.commitComments` → `false`
- `notifications.statusComments` → `false`

## Bidirectional mode

If `sync.direction` is `bidirectional`, the config must also define `conflicts`.
