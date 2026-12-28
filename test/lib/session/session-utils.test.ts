import { generateSessionId, isValidSessionId } from "@/lib/session/session-utils";
import { describe, expect, it } from "vitest";

describe("session utils", () => {
  it("generates valid UUIDs", () => {
    const id = generateSessionId();
    expect(isValidSessionId(id)).toBe(true);
  });

  it("rejects invalid UUIDs", () => {
    expect(isValidSessionId("not-a-uuid")).toBe(false);
  });
});
