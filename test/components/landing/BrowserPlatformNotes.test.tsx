// @vitest-environment jsdom
import BrowserPlatformNotes from "@/components/landing/BrowserPlatformNotes";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * `platformNotes` comes from the message catalogue, which round-trips through an
 * external translation service (`scripts/extract-untranslated.mjs`). The component
 * therefore cannot trust the shape: a translator that collapses `items` into a
 * string or an object would otherwise pass a naive `.length` check and then throw
 * inside `.map`, taking down the whole client-rendered landing page for that locale.
 */
const notes = vi.hoisted(() => ({ current: undefined as unknown }));

vi.mock("@/contexts/BrowserContext", () => ({
  useBrowser: () => ({ platformNotes: notes.current }),
}));

const VALID = {
  title: "Chrome-specific rules",
  intro: "Chrome's i18n system fails quietly.",
  items: [
    { heading: "A fixed list of locale folders", body: "Chrome reads only a fixed set of codes." },
    { heading: "Underscores, not hyphens", body: "Chrome expects pt_BR, not pt-BR." },
  ],
  gotcha: "A missing key returns an empty string.",
};

const renderWith = (value: unknown) => {
  notes.current = value;
  return render(<BrowserPlatformNotes />);
};

describe("BrowserPlatformNotes", () => {
  beforeEach(() => {
    notes.current = undefined;
  });

  it("renders every well-formed item", () => {
    renderWith(VALID);
    expect(screen.getByText("Chrome-specific rules")).toBeDefined();
    expect(screen.getByText("A fixed list of locale folders")).toBeDefined();
    expect(screen.getByText("Underscores, not hyphens")).toBeDefined();
    expect(screen.getByText(VALID.gotcha)).toBeDefined();
  });

  it("renders nothing when the platform has no notes", () => {
    const { container } = renderWith(undefined);
    expect(container.innerHTML).toBe("");
  });

  // Each of these is a shape a translation round-trip can plausibly produce.
  it.each([
    ["items collapsed into a string", { ...VALID, items: "heading. body." }],
    ["items flattened into an object", { ...VALID, items: { 0: VALID.items[0] } }],
    ["items emptied", { ...VALID, items: [] }],
    ["items null", { ...VALID, items: null }],
    ["items as bare strings", { ...VALID, items: ["heading", "body"] }],
    ["title missing", { ...VALID, title: undefined }],
    ["intro blank", { ...VALID, intro: "   " }],
    ["whole object null", null],
  ])("renders nothing and does not throw when %s", (_label, value) => {
    expect(() => {
      const { container } = renderWith(value);
      expect(container.innerHTML).toBe("");
    }).not.toThrow();
  });

  it("drops malformed items but keeps the well-formed ones", () => {
    renderWith({
      ...VALID,
      items: [VALID.items[0], { heading: "no body" }, { body: "no heading" }, "a string"],
    });
    expect(screen.getByText("A fixed list of locale folders")).toBeDefined();
    expect(screen.queryByText("no body")).toBeNull();
    expect(screen.queryByText("no heading")).toBeNull();
  });

  it("omits the gotcha callout when it is not a usable string", () => {
    renderWith({ ...VALID, gotcha: { unexpected: "object" } });
    expect(screen.getByText("A fixed list of locale folders")).toBeDefined();
    expect(screen.queryByText(VALID.gotcha)).toBeNull();
  });
});
