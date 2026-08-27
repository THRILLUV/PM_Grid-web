import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { planServiceRoleInsert } from "./boards.ts";

const sessionUserId = "11111111-1111-4111-8111-111111111111";

describe("planServiceRoleInsert", () => {
  it("fails INSERT when getUser did not confirm a user", () => {
    const result = planServiceRoleInsert(null, {
      title: "QA-팀-0828c",
      kind: "team",
    });
    assert.equal(result.insert, false);
    assert.equal(result.ok, false);
  });

  it("fixes owner_id to the getUser id for service-role INSERT", () => {
    const result = planServiceRoleInsert(sessionUserId, {
      title: "QA-팀-0828c",
      kind: "team",
      owner_id: "22222222-2222-4222-8222-222222222222",
    });
    assert.equal(result.insert, true);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.mode, "service-role");
      assert.equal(result.payload.owner_id, sessionUserId);
    }
  });

  it("does not INSERT when the title is invalid", () => {
    const result = planServiceRoleInsert(sessionUserId, {
      title: "   ",
      kind: "team",
    });
    assert.equal(result.insert, false);
    assert.equal(result.ok, false);
  });
});
