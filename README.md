# setup-zo

Reference implementation of the Zo sync protocol and GitHub Action installer.

## What it does today

- validates `.github-zo.yml`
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
