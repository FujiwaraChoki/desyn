import { lens, reportWebVitals } from "@yvescomputer/lens/next";
import { parseVital } from "@/lib/vitals";

export const dynamic = "force-dynamic";

const enabled = () => Boolean(process.env.LENS_TOKEN?.trim());

/** Lets the browser know whether to report at all (cached for an hour). */
export function GET(): Response {
  return Response.json(
    { enabled: enabled() },
    { headers: { "cache-control": "private, max-age=3600" } },
  );
}

export async function POST(request: Request): Promise<Response> {
  if (!enabled()) return new Response(null, { status: 204 });
  const text = await request.text();
  if (text.length > 16_384) return new Response(null, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const items = Array.isArray(body) ? body.slice(0, 20) : [body];
  for (const item of items) {
    const sample = parseVital(item);
    if (sample) reportWebVitals(sample, lens.with({ page: sample.route }));
  }
  return new Response(null, { status: 204 });
}
