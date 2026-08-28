import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canvasApiPath,
  canvasBridgeScript,
  injectCanvasBridge,
  isBoardId,
  parseCanvasBody,
  planCanvasAccess,
} from "./canvas-sync.ts";

const boardId = "3f6dbaf8-f6f1-4070-a6fe-78e94452616d";

describe("planCanvasAccess", () => {
  it("does not read or write without getUser", () => {
    const plan = planCanvasAccess({ userId: null, isMember: false, userClientOk: false });
    assert.equal(plan.ok, false);
    if (!plan.ok) assert.equal(plan.error, "unauthenticated");
  });

  it("rejects a signed-in user who is not a member", () => {
    const plan = planCanvasAccess({
      userId: "11111111-1111-4111-8111-111111111111",
      isMember: false,
      userClientOk: true,
    });
    assert.equal(plan.ok, false);
    if (!plan.ok) assert.equal(plan.error, "forbidden");
  });

  it("uses service role for that row when the member cookie client fails", () => {
    const plan = planCanvasAccess({
      userId: "11111111-1111-4111-8111-111111111111",
      isMember: true,
      userClientOk: false,
    });
    assert.deepEqual(plan, { ok: true, useServiceRole: true });
  });
});

describe("canvas bridge inject", () => {
  it("builds a same-origin API path for one board", () => {
    assert.equal(canvasApiPath(boardId), `/api/boards/${boardId}/canvas`);
    assert.equal(isBoardId(boardId), true);
    assert.equal(isBoardId("not-a-board"), false);
  });

  it("accepts a JSON object canvas and rejects junk", () => {
    assert.deepEqual(parseCanvasBody({ canvas: { tab: "ia", cells: [] } }), {
      ok: true,
      canvas: { tab: "ia", cells: [] },
    });
    assert.equal(parseCanvasBody({ canvas: "nope" }).ok, false);
    assert.equal(parseCanvasBody(null).ok, false);
  });

  it("injects a bridge script without writing index.html or using localhost", () => {
    const html = "<html><head><title>x</title></head><body></body></html>";
    const out = injectCanvasBridge(html);
    assert.equal(out.includes("<head><script>"), true);
    assert.equal(out.includes("index.html"), false);
    const script = canvasBridgeScript();
    assert.equal(script.includes("localhost"), false);
    assert.equal(script.includes("/api/boards/"), true);
    assert.equal(script.includes("pm-grid-board"), true);
    assert.equal(script.includes("PUT"), true);
  });
});
