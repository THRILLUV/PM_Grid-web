import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { safeNextPath } from "./paths.ts";

describe("safeNextPath", () => {
  it("keeps a workspace return URL after login", () => {
    const next = safeNextPath(
      "/canvas?board=3f6dbaf8-f6f1-4070-a6fe-78e94452616d&tab=ia",
    );
    assert.equal(
      next,
      "/canvas?board=3f6dbaf8-f6f1-4070-a6fe-78e94452616d&tab=ia",
    );
  });

  it("rejects an external next path", () => {
    assert.equal(safeNextPath("https://evil.example/canvas"), "/app");
  });

  it("sends a finished login to /app instead of the landing page", () => {
    assert.equal(safeNextPath(null), "/app");
    assert.equal(safeNextPath("/"), "/app");
  });
});

