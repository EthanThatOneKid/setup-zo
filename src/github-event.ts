import { readFile } from "node:fs/promises";

export async function readGitHubEventContext() {
  const name = process.env.GITHUB_EVENT_NAME ?? "manual";
  const repository = process.env.GITHUB_REPOSITORY;
  const ref = process.env.GITHUB_REF;
  const payloadPath = process.env.GITHUB_EVENT_PATH;
  if (!payloadPath) return { name, ref, repository };
  try {
    const payload = JSON.parse(await readFile(payloadPath, "utf8"));
    return {
      name,
      ref: typeof payload.ref === "string" ? payload.ref : ref,
      repository,
      before: typeof payload.before === "string" ? payload.before : undefined,
      after: typeof payload.after === "string" ? payload.after : undefined,
    };
  } catch {
    return { name, ref, repository };
  }
}
