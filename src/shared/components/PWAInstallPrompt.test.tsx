import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import { PWAInstallPrompt } from "./PWAInstallPrompt";
import * as versionLib from "../../lib/version";
import * as analyticsLib from "../../lib/analytics";

const mockSetNeedRefresh = vi.fn();
const mockUpdateServiceWorker = vi.fn();
let mockNeedRefresh = false;

vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({
    needRefresh: [mockNeedRefresh, mockSetNeedRefresh],
    updateServiceWorker: mockUpdateServiceWorker,
  }),
}));

const mockSetShowIOSInstructions = vi.fn();
let mockShowIOSInstructions = false;

vi.mock("../../app/providers/PWAContext", () => ({
  usePWA: () => ({
    showIOSInstructions: mockShowIOSInstructions,
    setShowIOSInstructions: mockSetShowIOSInstructions,
  }),
}));

describe("PWAInstallPrompt", () => {
  const reloadMock = vi.fn();
  const originalLocation = window.location;

  beforeEach(() => {
    vi.clearAllMocks();
    mockNeedRefresh = false;
    mockShowIOSInstructions = false;
    localStorage.clear();

    Object.defineProperty(window, "location", {
      value: {
        ...originalLocation,
        hostname: "minhapelada.app",
        reload: reloadMock,
      },
      configurable: true,
    });

    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    Object.defineProperty(window, "location", {
      value: originalLocation,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it("clears caches, unregisters service workers, and reloads on version mismatch", async () => {
    const unregister = vi.fn(async () => true);
    const cacheDelete = vi.fn(async () => true);

    Object.defineProperty(navigator, "serviceWorker", {
      value: {
        controller: { state: "activated", scriptURL: "/sw.js" },
        getRegistrations: vi.fn(async () => [{ unregister }]),
        getRegistration: vi.fn(async () => ({ update: vi.fn() })),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      configurable: true,
    });

    Object.defineProperty(window, "caches", {
      value: {
        keys: vi.fn(async () => ["workbox-precache-v1"]),
        delete: cacheDelete,
      },
      configurable: true,
    });

    vi.spyOn(versionLib, "getClientVersion").mockReturnValue("1.0.0");
    vi.spyOn(versionLib, "fetchVersionInfo").mockResolvedValue({
      version: "1.1.0",
      gitHash: "abc123",
      buildTime: "2026-01-01",
    });
    const mismatchSpy = vi
      .spyOn(analyticsLib, "logAppVersionMismatch")
      .mockImplementation(() => {});

    render(<PWAInstallPrompt />);

    await waitFor(() => {
      expect(mismatchSpy).toHaveBeenCalledWith({
        currentVersion: "1.0.0",
        serverVersion: "1.1.0",
        reason: "Version Mismatch",
      });
      expect(unregister).toHaveBeenCalled();
      expect(cacheDelete).toHaveBeenCalledWith("workbox-precache-v1");
      expect(reloadMock).toHaveBeenCalled();
    });
  });

  it("renders update snackbar when needRefresh is true and calls updateServiceWorker on click", async () => {
    mockNeedRefresh = true;
    vi.spyOn(versionLib, "getClientVersion").mockReturnValue("1.0.0");
    vi.spyOn(versionLib, "fetchVersionInfo").mockResolvedValue({
      version: "1.0.0",
      gitHash: "abc",
      buildTime: "2026-01-01",
    });
    const acceptedSpy = vi
      .spyOn(analyticsLib, "logAppVersionUpdateAccepted")
      .mockImplementation(() => {});

    render(<PWAInstallPrompt />);

    const updateBtn = await screen.findByRole("button", {
      name: "common.update",
    });
    fireEvent.click(updateBtn);

    expect(acceptedSpy).toHaveBeenCalled();
    expect(mockUpdateServiceWorker).toHaveBeenCalledWith(true);
  });

  it("renders iOS instructions snackbar and dismisses on close", () => {
    mockShowIOSInstructions = true;
    vi.spyOn(versionLib, "fetchVersionInfo").mockResolvedValue(null);

    render(<PWAInstallPrompt />);

    expect(screen.getByText("app.ios_install_prompt")).toBeInTheDocument();
    const closeBtn = screen.getByRole("button", { name: "close" });
    fireEvent.click(closeBtn);
    expect(mockSetShowIOSInstructions).toHaveBeenCalledWith(false);
  });

  it("reloads on serviceWorker controllerchange only when a previous controller existed", () => {
    let controllerChangeHandler: (() => void) | null = null;
    const swMock = {
      controller: null as { state: string; scriptURL: string } | null,
      addEventListener: vi.fn((event: string, cb: () => void) => {
        if (event === "controllerchange") controllerChangeHandler = cb;
      }),
      removeEventListener: vi.fn(),
      getRegistration: vi.fn(async () => undefined),
    };
    Object.defineProperty(navigator, "serviceWorker", {
      value: swMock,
      configurable: true,
    });
    vi.spyOn(versionLib, "fetchVersionInfo").mockResolvedValue(null);
    vi.spyOn(versionLib, "getClientVersion").mockReturnValue("1.0.0");
    const updatedSpy = vi
      .spyOn(analyticsLib, "logAppVersionUpdated")
      .mockImplementation(() => {});

    render(<PWAInstallPrompt />);

    // First controllerchange (first visit install) should NOT reload
    swMock.controller = { state: "activated", scriptURL: "/sw.js" };
    act(() => {
      controllerChangeHandler?.();
    });
    expect(reloadMock).not.toHaveBeenCalled();

    // Second controllerchange (actual update) SHOULD reload and log
    act(() => {
      controllerChangeHandler?.();
    });
    expect(updatedSpy).toHaveBeenCalledWith("1.0.0");
    expect(reloadMock).toHaveBeenCalledTimes(1);
  });

  it("re-checks version and service worker on window focus after 60s cooldown", async () => {
    let now = 100_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    const updateMock = vi.fn(async () => {});
    Object.defineProperty(navigator, "serviceWorker", {
      value: {
        controller: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        getRegistration: vi.fn(async () => ({ update: updateMock })),
      },
      configurable: true,
    });
    const fetchSpy = vi
      .spyOn(versionLib, "fetchVersionInfo")
      .mockResolvedValue({ version: "1.0.0", gitHash: "a", buildTime: "b" });
    vi.spyOn(versionLib, "getClientVersion").mockReturnValue("1.0.0");

    render(<PWAInstallPrompt />);
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1));

    // Focus within 60s should be throttled
    fireEvent(window, new Event("focus"));
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Focus after 60s should trigger checkVersion + registration.update()
    now += 61_000;
    fireEvent(window, new Event("focus"));
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(updateMock).toHaveBeenCalledTimes(1);
    });
  });
});
