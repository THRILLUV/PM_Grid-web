import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createBoardFromSession } from "./boards.ts";

const sessionUserId = "11111111-1111-4111-8111-111111111111";

describe("createBoardFromSession", () => {
  it("sets owner_id to the session user id for a team board", () => {
    const result = createBoardFromSession(sessionUserId, {
      title: "Sprint board",
      kind: "team",
      owner_id: "22222222-2222-4222-8222-222222222222",
    });

    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.payload.owner_id, sessionUserId);
    assert.equal(result.payload.kind, "team");
    assert.equal(result.payload.title, "Sprint board");
    assert.deepEqual(result.payload.canvas, {});
  });

  it("sets owner_id to the session user id for a personal board", () => {
    const result = createBoardFromSession(sessionUserId, {
      title: "My board",
      kind: "personal",
    });

    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.payload.owner_id, sessionUserId);
    assert.equal(result.payload.kind, "personal");
  });

  it("rejects create when there is no session user", () => {
    const result = createBoardFromSession(null, {
      title: "Sprint board",
      kind: "team",
    });

    assert.deepEqual(result, { ok: false, error: "unauthenticated" });
  });

  it("rejects empty titles and unknown kinds", () => {
    assert.deepEqual(
      createBoardFromSession(sessionUserId, { title: "   ", kind: "team" }),
      { ok: false, error: "invalid" },
    );
    assert.deepEqual(
      createBoardFromSession(sessionUserId, { title: "Ok", kind: "shared" }),
      { ok: false, error: "invalid" },
    );
    const eighty = "x".repeat(80);
    const ok = createBoardFromSession(sessionUserId, { title: eighty, kind: "team" });
    assert.equal(ok.ok, true);
    if (ok.ok) assert.equal(ok.payload.owner_id, sessionUserId);
    assert.deepEqual(
      createBoardFromSession(sessionUserId, { title: `${eighty}y`, kind: "team" }),
      { ok: false, error: "invalid" },
    );
  });
});
