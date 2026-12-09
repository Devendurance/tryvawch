import { describe, expect, it } from "vitest";
import { toCsv } from "../src/routes/exports.js";

describe("CSV export", () => {
  it("writes a header and rows", () => {
    const csv = toCsv([{ a: 1, b: "two" }], ["a", "b"]);
    expect(csv).toBe("a,b\n1,two");
  });

  it("escapes commas, quotes, and newlines", () => {
    const csv = toCsv([{ a: 'one,two', b: 'say "hi"', c: "line\nbreak" }], ["a", "b", "c"]);
    expect(csv).toContain('"one,two"');
    expect(csv).toContain('"say ""hi"""');
    expect(csv).toContain('"line\nbreak"');
  });
});
