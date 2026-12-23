import { registerLens } from "@yvescomputer/lens/next";

export { onRequestError } from "@yvescomputer/lens/next";

/** Server errors go to Lens when LENS_TOKEN is set. Next.js prints them itself, so Lens does not. */
export function register() {
  registerLens({ service: "landing", console: false });
}
