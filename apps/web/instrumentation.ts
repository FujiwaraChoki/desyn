import { registerLens, onRequestError as reportError } from "@yvescomputer/lens/next";
import type { Instrumentation } from "next";

/** Server errors go to Lens when LENS_TOKEN is set. Next.js prints them itself, so Lens does not. */
export function register() {
  registerLens({ service: "web", console: false });
}

/** Reports the route pattern as the path: concrete paths carry share and invite tokens. */
export const onRequestError: Instrumentation.onRequestError = (error, request, context) =>
  reportError(error, { ...request, path: context.routePath }, context);
