import { describe, expect, it } from "vitest";
import { clickKindFor } from "@/hooks/useKeyClicks";

describe("clickKindFor", () => {
  it("treats letters, digits and punctuation as characters", () => {
    expect(clickKindFor("a")).toBe("char");
    expect(clickKindFor("7")).toBe("char");
    expect(clickKindFor(".")).toBe("char");
  });

  it("gives space, backspace, delete and Enter their own sounds", () => {
    expect(clickKindFor(" ")).toBe("space");
    expect(clickKindFor("Backspace")).toBe("backspace");
    expect(clickKindFor("Delete")).toBe("backspace");
    expect(clickKindFor("Enter")).toBe("enter");
  });

  it("marks caret movement as a quieter tick", () => {
    expect(clickKindFor("ArrowLeft")).toBe("arrow");
    expect(clickKindFor("ArrowDown")).toBe("arrow");
    expect(clickKindFor("Home")).toBe("arrow");
    expect(clickKindFor("End")).toBe("arrow");
  });

  it("stays silent for modifier-only and function keys", () => {
    expect(clickKindFor("Shift")).toBeNull();
    expect(clickKindFor("Control")).toBeNull();
    expect(clickKindFor("Tab")).toBeNull();
    expect(clickKindFor("F5")).toBeNull();
    expect(clickKindFor("Escape")).toBeNull();
  });
});
