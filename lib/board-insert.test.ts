import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isBoardsRlsDenied,
  planServiceRoleFallback,
  planUserClientInsert,
} from "./boards.ts";

const sessionUserId = "11111111-1111-4111-8111-111111111111";

describe("planUserClientInsert", () => {
  it("fails INSERT when there is no getUser session", () => {
    const result = planUserClientInsert(null, {
      title: "QA-팀-보드-0828",
      kind: "team",
    });
    assert.equal(result.insert, false);
    assert.equal(result.ok, false);
  });

  it("uses the getUser id as owner_id", () => {
    const result = planUserClientInsert(sessionUserId, {
      title: "QA-팀-보드-0828",
      kind: "team",
      owner_id: "22222222-2222-4222-8222-222222222222",
    });
    assert.equal(result.insert, true);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.payload.owner_id, sessionUserId);
      assert.equal(result.mode, "user-client");
    }
  });
});

describe("planServiceRoleFallback", () => {
  it("does not INSERT with service role unless getUser confirmed the user", () => {
    const result = planServiceRoleFallback({
      confirmedUserId: null,
      userClientError: 'new row violates row-level security policy for table "boards"',
      input: { title: "QA-팀-보드-0828", kind: "team" },
    });
    assert.equal(result.insert, false);
  });

  it("fixes owner_id to the confirmed user after a user-client RLS deny", () => {
    const result = planServiceRoleFallback({
      confirmedUserId: sessionUserId,
      userClientError: 'new row violates row-level security policy for table "boards"',
      input: {
        title: "QA-팀-보드-0828",
        kind: "team",
        owner_id: "22222222-2222-4222-8222-222222222222",
      },
    });
    assert.equal(result.insert, true);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.mode, "service-role");
      assert.equal(result.payload.owner_id, sessionUserId);
    }
  });
});

describe("isBoardsRlsDenied", () => {
  it("detects the live boards RLS message", () => {
    assert.equal(
      isBoardsRlsDenied(
        'new row violates row-level security policy for table "boards"',
      ),
      true,
    );
    assert.equal(isBoardsRlsDenied("invalid"), false);
  });
});
