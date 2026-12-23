import { describe, expect, it } from "vitest";
import { parseVital, routePattern } from "./vitals";

describe("vitals", () => {
  it("validates samples", () => {
    expect(parseVital({ name: "LCP", value: 1200, id: "v1", route: "/", rating: "good" })).toEqual({
      name: "LCP",
      value: 1200,
      id: "v1",
      route: "/",
      rating: "good",
    });
    expect(parseVital({ name: "XSS", value: 1, id: "v", route: "/" })).toBeNull();
    expect(parseVital({ name: "LCP", value: Number.NaN, id: "v", route: "/" })).toBeNull();
    expect(parseVital({ name: "LCP", value: 1, id: "v", route: "https://x" })).toBeNull();
    expect(parseVital(null)).toBeNull();
  });
  it("strips ids and tokens from routes", () => {
    expect(routePattern("/design/abc123")).toBe("/design/[id]");
    expect(routePattern("/share/tok/x")).toBe("/share/[token]/x");
    expect(routePattern("/settings/billing")).toBe("/settings/billing");
    expect(routePattern("/")).toBe("/");
  });
});
