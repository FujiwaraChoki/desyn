import { v } from "convex/values";
import { internalAction } from "../_generated/server";
import { createLogger } from "./logger";
import { sendToPosthog } from "./posthog";

export const capture = internalAction({
  args: {
    events: v.array(
      v.object({
        distinctId: v.string(),
        event: v.string(),
        properties: v.record(v.string(), v.any()),
      }),
    ),
  },
  handler: async (_ctx, args) => {
    await sendToPosthog(args.events);
  },
});

/** Records a line logged by a mutation (see logMutation). */
export const record = internalAction({
  args: {
    time: v.number(),
    level: v.union(v.literal("info"), v.literal("warn"), v.literal("error")),
    message: v.string(),
    fields: v.record(v.string(), v.any()),
  },
  handler: async (ctx, args) => {
    const log = createLogger(ctx, {});
    log.record(args);
    await log.close();
  },
});
