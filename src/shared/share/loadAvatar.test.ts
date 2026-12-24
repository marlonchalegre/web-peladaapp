import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { loadAvatar, drawAvatar } from "./loadAvatar";

describe("loadAvatar", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 100, height: 100 })),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("returns null if userId or filename is missing", async () => {
    expect(await loadAvatar(undefined, "a.png")).toBeNull();
    expect(await loadAvatar("1", null)).toBeNull();
    expect(await loadAvatar("1", "")).toBeNull();
  });

  it("returns ImageBitmap when fetch succeeds", async () => {
    const mockBlob = new Blob(["img"]);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        blob: async () => mockBlob,
      })),
    );
    const result = await loadAvatar("42", "avatar.png");
    expect(result).toEqual({ width: 100, height: 100 });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/user/42/avatar?t=avatar.png"),
      { credentials: "same-origin" },
    );
  });

  it("returns null when fetch returns non-ok or throws", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false })),
    );
    expect(await loadAvatar("42", "avatar.png")).toBeNull();

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network");
      }),
    );
    expect(await loadAvatar("42", "avatar.png")).toBeNull();
  });
});

describe("drawAvatar", () => {
  function createMockCtx() {
    return {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      clip: vi.fn(),
      drawImage: vi.fn(),
      fillText: vi.fn(),
      fillStyle: "",
      font: "",
      textAlign: "left" as CanvasTextAlign,
      textBaseline: "alphabetic" as CanvasTextBaseline,
    } as unknown as CanvasRenderingContext2D;
  }

  it("draws photo when ImageBitmap is provided", () => {
    const ctx = createMockCtx();
    const photo = { width: 200, height: 100 } as ImageBitmap;
    drawAvatar(
      ctx,
      photo,
      "JD",
      { x: 50, y: 50, radius: 25 },
      { background: "#000", text: "#fff" },
    );
    expect(ctx.drawImage).toHaveBeenCalledWith(photo, 0, 25, 100, 50);
    expect(ctx.fillText).not.toHaveBeenCalled();
  });

  it("draws initials when photo is null", () => {
    const ctx = createMockCtx();
    drawAvatar(
      ctx,
      null,
      "JD",
      { x: 50, y: 50, radius: 25 },
      { background: "#000", text: "#fff" },
    );
    expect(ctx.fillText).toHaveBeenCalledWith("JD", 50, 51.25);
    expect(ctx.drawImage).not.toHaveBeenCalled();
  });
});
