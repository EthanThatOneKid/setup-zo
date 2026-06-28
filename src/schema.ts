import { z } from "zod";

const NonEmptyString = z.string().trim().min(1);
const RelativePath = NonEmptyString.refine((v) => !v.startsWith("/"), { message: "Expected a repo-relative path" });
const ZoPath = NonEmptyString.refine((v) => v.startsWith("/"), { message: "Expected an absolute Zo path starting with /" });

export const ZoSyncConfigSchema = z.object({
  version: z.literal("1"),
  sync: z.object({
    branch: NonEmptyString.default("main"),
    sourcePath: RelativePath.default("."),
    targetPath: ZoPath,
    direction: z.enum(["github-to-zo", "zo-to-github", "bidirectional"]).default("github-to-zo"),
    include: z.array(NonEmptyString).default(["**/*"]),
    exclude: z.array(NonEmptyString).default([]),
    events: z.array(NonEmptyString).default(["push"]),
    reconcile: z.object({
      cadence: NonEmptyString.default("daily"),
      afterWebhook: z.boolean().default(true),
    }).default({}),
  }),
  conflicts: z.object({
    strategy: z.enum(["github-wins", "zo-wins", "manual"]).default("manual"),
    allowDeletes: z.boolean().default(false),
    allowRenames: z.boolean().default(true),
  }).optional(),
  notifications: z.object({
    commitComments: z.boolean().default(false),
    statusComments: z.boolean().default(false),
  }).default({}),
  space: z.object({ url: z.string().url().optional() }).optional(),
  agent: z.object({
    model: NonEmptyString.optional(),
    personaId: NonEmptyString.optional(),
    priorStateKey: NonEmptyString.optional(),
  }).optional(),
}).strict().superRefine((config, ctx) => {
  if (config.sync.direction === "bidirectional" && !config.conflicts) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["conflicts"], message: "conflicts is required when sync.direction is bidirectional" });
  }
});
