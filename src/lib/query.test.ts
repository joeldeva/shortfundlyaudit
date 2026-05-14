import { describe, expect, it } from "vitest";

import { parseMode, parseSource } from "./query";

describe("query parsing", () => {
  it("parses live mode and defaults invalid modes to mock", () => {
    expect(parseMode("live")).toBe("live");
    expect(parseMode("mock")).toBe("mock");
    expect(parseMode("anything-else")).toBe("mock");
  });

  it("parses known content sources and defaults unknown sources to recent", () => {
    expect(parseSource("most_liked")).toBe("most_liked");
    expect(parseSource("trending")).toBe("trending");
    expect(parseSource("unknown")).toBe("recent");
  });
});
