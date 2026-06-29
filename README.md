# setup-zo

Reference implementation of the [Zo sync protocol](PROTOCOL.md) and GitHub Action for syncing files between a GitHub repository and your [Zo cloud computer](https://docs.zocomputer.com).

## What is Zo?

[Zo Computer](https://zo.computer) is a personal cloud server — your own Linux machine with a filesystem, shell, AI, and the ability to run services, host websites, and automate tasks. You control it via chat, API, CLI, or connected apps. See [docs.zocomputer.com](https://docs.zocomputer.com).

## Why use this?

Any time you want code in a GitHub repo to also live on your Zo, this Action handles the orchestration:

- **Deploy code** — push to `main`, have it land in a Zo project folder
- **Sync dotfiles** — keep `.config` and scripts in sync between GitHub and your Zo workspace
- **Trigger Zo workflows** — use the sync decision to kick off Zo automations, rebuilds, or deploys
- **Bidirectional sync** — edit on Zo, commit back to GitHub (once file sync is implemented)

## How it works

```
GitHub event → .github-zo.yml loaded → validated → decision made → outputs for downstream steps
```

1. A GitHub event fires (push, workflow_dispatch, etc.)
2. The Action loads `.github-zo.yml` at the repo root (falls back to `.zo-gh.yml`)
3. Config is validated against the [protocol schema](PROTOCOL.md) with sensible defaults
4. The decision engine checks: is this event in scope? Is it on the right branch?
5. Outputs `should-sync`, `config-json`, and `decision-json` for downstream steps

> **Note:** This Action validates and decides — it does not yet move files. The decision output is designed for a future sync step that will handle the actual transfer.

## Quick start

```yaml
# .github/workflows/sync.yml
on: [push]
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: your-org/setup-zo@v1
        id: zo
      - name: Check sync decision
        run: echo "Should sync? ${{ steps.zo.outputs.should-sync }}"
```

With a `.github-zo.yml` at the repo root:

```yaml
version: "1"
sync:
  branch: main
  sourcePath: .
  targetPath: /home/zo/Projects/my-app
  direction: github-to-zo
  events:
    - push
    - workflow_dispatch
```

## What it does today

- validates `.github-zo.yml` against the [protocol schema](PROTOCOL.md)
- falls back to `.zo-gh.yml` for migration
- normalizes defaults into a resolved config
- decides whether the current GitHub event should sync now
- exposes testable protocol logic for later sync work

## What it does not do yet

- does not move files between GitHub and Zo
- does not register webhooks
- does not reconcile live Zo state yet

## Local development

```bash
bun install
bun test
bun run build
```

## Config reference

See [PROTOCOL.md](PROTOCOL.md) for the full config specification.
