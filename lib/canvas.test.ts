import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CANVAS_SOURCE_PATH,
  DEFAULT_CANVAS_TAB,
  canvasWorkspacePath,
} from "./canvas.ts";

const boardId = "3f6dbaf8-f6f1-4070-a6fe-78e94452616d";

describe("canvasWorkspacePath", () => {
  it("moves a team board click to the full workspace with IA first", () => {
    const href = canvasWorkspacePath(boardId);
    const url = new URL(href, "https://pm-grid-web.vercel.app");
    assert.equal(url.pathname, "/canvas");
    assert.equal(url.searchParams.get("board"), boardId);
    assert.equal(url.searchParams.get("tab"), "ia");
    assert.equal(url.searchParams.get("tab"), DEFAULT_CANVAS_TAB);
    assert.equal(href.startsWith("/canvas?board="), true);
  });

  it("keeps F/S/I/V on the vanilla file, not a React editor", () => {
    assert.equal(CANVAS_SOURCE_PATH, "THRILLUV/PM_Grid/index.html");
    assert.equal(DEFAULT_CANVAS_TAB, "ia");
  });
});
