import { describe, it, expect } from "vitest";
import { formatBytes, formatDuration, riskColor } from "@/lib/utils";

describe("formatBytes", () => {
  it("formats bytes to human readable", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1024)).toBe("1.0 KB");
    expect(formatBytes(1048576)).toBe("1.0 MB");
  });
});

describe("formatDuration", () => {
  it("formats seconds as mm:ss", () => {
    expect(formatDuration(65)).toBe("1:05");
    expect(formatDuration(5)).toBe("0:05");
  });
});

describe("riskColor", () => {
  it("maps risk levels to classes", () => {
    expect(riskColor("critical")).toContain("danger");
    expect(riskColor("low")).toContain("success");
  });
});
