import { createLens, type Lens, type LensOptions } from "@yvescomputer/lens";
import { internal } from "../_generated/api";
import type { ActionCtx, MutationCtx } from "../_generated/server";
import { edition, env } from "./env";

type Fields = Record<string, unknown>;

/** Every line is printed (Convex keeps it) and, when LENS_TOKEN is set, sent to Lens. */
const options = (): LensOptions => ({
  service: "convex",
  fields: { edition: edition() },
  level: (env.get("LOG_LEVEL") ?? "info") as LensOptions["level"],
  console: "json",
  redact: ["pass", "ciphertext", "signature", "otp", "code_verifier", "codeVerifier"],
  closeTimeoutMs: 3000,
  manual: true,
});

/** A logger for one action call. Lines leave on `await log.close()`, which waits 3 seconds at most. */
export function createLogger(_ctx: ActionCtx, fields: Fields): Lens {
  return createLens(options()).with(fields);
}

/**
 * Logs one line from a mutation. Convex aborts a mutation that touches timers or the network, so an
 * action records the line once the mutation has committed.
 */
export async function logMutation(
  ctx: MutationCtx,
  level: "info" | "warn" | "error",
  message: string,
  fields: Fields,
): Promise<void> {
  const line = { time: Date.now(), level, message, fields };
  if (env.has("LENS_TOKEN")) {
    await ctx.scheduler.runAfter(0, internal.lib.telemetry.record, line);
  } else {
    createLens(options()).record(line);
  }
}
