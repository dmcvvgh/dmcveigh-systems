import { describe, expect, it } from "vitest";
import { versionLabel } from "./version";

describe("versionLabel", () => {
  it("counts up by 0.1", () => {
    expect(versionLabel(11)).toBe("v1.1");
    expect(versionLabel(12)).toBe("v1.2");
  });
  it("rolls v1.9 over to v2.0", () => {
    expect(versionLabel(19)).toBe("v1.9");
    expect(versionLabel(20)).toBe("v2.0");
    expect(versionLabel(21)).toBe("v2.1");
  });
});
