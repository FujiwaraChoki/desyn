import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createLogger, logMutation } from "../lib/logger";
import { setupTest } from "./harness.helpers";

let sent: Record<string, unknown>[];

beforeEach(() => {
  sent = [];
  vi.stubEnv("LENS_TOKEN", "test");
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    const gzipped = new Headers(init.headers).get("content-encoding") === "gzip";
    const body = new Response(init.body).body as ReadableStream<Uint8Array<ArrayBuffer>>;
    const text = await new Response(
      gzipped ? body.pipeThrough(new DecompressionStream("gzip")) : body,
    ).text();
    for (const line of text.split("\n")) sent.push(JSON.parse(line));
    return new Response("{}");
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const line = { fn: "test", runId: "r1", apiKey: "k", signature: "s" };
const expected = { ...line, service: "convex", apiKey: "[redacted]", signature: "[redacted]" };

test("a mutation's line is sent once the mutation has committed", async () => {
  const t = setupTest();
  await t.run(async (ctx) => await logMutation(ctx, "warn", "from a mutation", line));
  expect(sent).toEqual([]);
  await vi.waitFor(() =>
    expect(sent).toMatchObject([{ level: "warn", message: "from a mutation", ...expected }]),
  );
  await t.finishInProgressScheduledFunctions();
});

test("an action's lines are sent by close", async () => {
  await setupTest().action(async (ctx) => {
    const log = createLogger(ctx, line);
    log.debug("below the default level");
    log.info("from an action");
    await log.close();
  });
  expect(sent).toMatchObject([{ level: "info", message: "from an action", ...expected }]);
});

test("nothing is scheduled or sent without a token", async () => {
  vi.stubEnv("LENS_TOKEN", "");
  const t = setupTest();
  const scheduled = await t.run(async (ctx) => {
    await logMutation(ctx, "info", "local only", line);
    return await ctx.db.system.query("_scheduled_functions").collect();
  });
  expect(scheduled).toEqual([]);
  expect(sent).toEqual([]);
});
