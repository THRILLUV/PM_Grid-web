import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  sessionAccessToken,
  userInsertAuthorization,
} from "./session-token.ts";

describe("sessionAccessToken", () => {
  it("reads the cookie session JWT", () => {
    assert.equal(
      sessionAccessToken({ access_token: "user-jwt" }),
      "user-jwt",
    );
  });

  it("rejects a missing or empty session so INSERT cannot run as anon", () => {
    assert.equal(sessionAccessToken(null), null);
    assert.equal(sessionAccessToken({}), null);
    assert.equal(sessionAccessToken({ access_token: "   " }), null);
  });
});

describe("userInsertAuthorization", () => {
  it("sends the session JWT as Bearer, never the publishable key", () => {
    assert.equal(userInsertAuthorization("user-jwt"), "Bearer user-jwt");
    assert.notEqual(
      userInsertAuthorization("user-jwt"),
      "Bearer sb_publishable_example",
    );
  });

  it("returns null without a JWT so we do not INSERT", () => {
    assert.equal(userInsertAuthorization(null), null);
    assert.equal(userInsertAuthorization(""), null);
  });
});
