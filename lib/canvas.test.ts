import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CANVAS_SOURCE_PATH,
  DEFAULT_CANVAS_TAB,
  canvasEmbedSrc,
} from "./canvas.ts";

const boardId = "3f6dbaf8-f6f1-4070-a6fe-78e94452616d";

describe("canvasEmbedSrc", () => {
  it("opens the IA tab first for a team board", () => {
    const src = canvasEmbedSrc(boardId);
    const url = new URL(src, "https://pm-grid-web.vercel.app");
    assert.equal(url.pathname, "/canvas");
    assert.equal(url.searchParams.get("tab"), "ia");
    assert.equal(url.searchParams.get("tab"), DEFAULT_CANVAS_TAB);
    assert.equal(url.searchParams.get("board"), boardId);
  });

  it("keeps F/S/I/V tabs on the vanilla file, not a React editor", () => {
    assert.equal(CANVAS_SOURCE_PATH, "THRILLUV/PM_Grid/index.html");
    assert.deepEqual(
      {
        F: "flow",
        S: "storyboard",
        I: "ia",
        V: "screens",
      },
      {
        F: "flow",
        S: "storyboard",
        I: DEFAULT_CANVAS_TAB,
        V: "screens",
      },
    );
  });
});
