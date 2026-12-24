import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  canvasToPng,
  downloadImage,
  shareImage,
  canCopyImage,
  copyImage,
} from "./shareImage";

describe("shareImage utilities", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("canvasToPng resolves with blob or rejects when null", async () => {
    const blob = new Blob(["png"], { type: "image/png" });
    const canvasOk = {
      toBlob: (cb: BlobCallback) => cb(blob),
    } as unknown as HTMLCanvasElement;
    await expect(canvasToPng(canvasOk)).resolves.toBe(blob);

    const canvasNull = {
      toBlob: (cb: BlobCallback) => cb(null),
    } as unknown as HTMLCanvasElement;
    await expect(canvasToPng(canvasNull)).rejects.toThrow("The image is empty");
  });

  it("downloadImage creates link, clicks it, and revokes object URL after 10s", () => {
    const createObjectURL = vi.fn(() => "blob:test-url");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    const click = vi.fn();
    const link = {
      href: "",
      download: "",
      click,
    } as unknown as HTMLAnchorElement;
    vi.spyOn(document, "createElement").mockReturnValue(link);

    const blob = new Blob(["data"], { type: "image/png" });
    downloadImage(blob, "card.png");

    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(link.href).toBe("blob:test-url");
    expect(link.download).toBe("card.png");
    expect(click).toHaveBeenCalled();

    vi.advanceTimersByTime(10_000);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test-url");
  });

  it("shareImage uses navigator.share when supported", async () => {
    const canShare = vi.fn(() => true);
    const share = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "canShare", {
      value: canShare,
      configurable: true,
    });
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });

    const blob = new Blob(["data"], { type: "image/png" });
    const outcome = await shareImage(blob, "card.png");
    expect(outcome).toBe("shared");
    expect(share).toHaveBeenCalled();
  });

  it("shareImage returns cancelled on AbortError", async () => {
    Object.defineProperty(navigator, "canShare", {
      value: () => true,
      configurable: true,
    });
    Object.defineProperty(navigator, "share", {
      value: vi.fn(async () => {
        throw new DOMException("aborted", "AbortError");
      }),
      configurable: true,
    });

    const blob = new Blob(["data"], { type: "image/png" });
    expect(await shareImage(blob, "card.png")).toBe("cancelled");
  });

  it("shareImage falls back to downloadImage when share fails with other error or unsupported", async () => {
    vi.stubGlobal("URL", {
      createObjectURL: vi.fn(() => "blob:url"),
      revokeObjectURL: vi.fn(),
    });
    vi.spyOn(document, "createElement").mockReturnValue({
      href: "",
      download: "",
      click: vi.fn(),
    } as unknown as HTMLAnchorElement);

    Object.defineProperty(navigator, "canShare", {
      value: () => true,
      configurable: true,
    });
    Object.defineProperty(navigator, "share", {
      value: vi.fn(async () => {
        throw new Error("Share failed");
      }),
      configurable: true,
    });

    const blob = new Blob(["data"], { type: "image/png" });
    expect(await shareImage(blob, "card.png")).toBe("downloaded");

    Object.defineProperty(navigator, "canShare", {
      value: undefined,
      configurable: true,
    });
    expect(await shareImage(blob, "card.png")).toBe("downloaded");
  });

  it("canCopyImage and copyImage interact with ClipboardItem and navigator.clipboard.write", async () => {
    const write = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { write },
      configurable: true,
    });
    class MockClipboardItem {
      constructor(public items: Record<string, Blob | Promise<Blob>>) {}
    }
    vi.stubGlobal("ClipboardItem", MockClipboardItem);

    expect(canCopyImage()).toBe(true);
    const blob = new Blob(["png"], { type: "image/png" });
    await copyImage(blob);
    expect(write).toHaveBeenCalledTimes(1);
  });
});
