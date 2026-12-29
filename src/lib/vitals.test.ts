import { describe, expect, it, vi } from "vitest";
import { reportWebVitals, sendToAnalytics } from "./vitals";
import * as analytics from "./analytics";

const mocks = vi.hoisted(() => ({
  onCLS: vi.fn(),
  onINP: vi.fn(),
  onLCP: vi.fn(),
  onFCP: vi.fn(),
  onTTFB: vi.fn(),
}));

vi.mock("web-vitals", () => mocks);

describe("reportWebVitals", () => {
  it("registers all web-vital observers and forwards metrics to logCustomEvent", () => {
    const logSpy = vi
      .spyOn(analytics, "logCustomEvent")
      .mockImplementation(() => {});

    reportWebVitals();

    expect(mocks.onCLS).toHaveBeenCalledWith(sendToAnalytics);
    expect(mocks.onINP).toHaveBeenCalledWith(sendToAnalytics);
    expect(mocks.onLCP).toHaveBeenCalledWith(sendToAnalytics);
    expect(mocks.onFCP).toHaveBeenCalledWith(sendToAnalytics);
    expect(mocks.onTTFB).toHaveBeenCalledWith(sendToAnalytics);

    sendToAnalytics({
      name: "LCP",
      value: 1200.4,
      id: "v1-1",
      delta: 1200.4,
      rating: "good",
      entries: [],
      navigationType: "navigate",
      navigationId: 1,
    });
    expect(logSpy).toHaveBeenCalledWith(
      "web_vitals",
      expect.objectContaining({ metric_name: "LCP", value: 1200 }),
    );

    sendToAnalytics({
      name: "CLS",
      value: 0.123,
      id: "v1-2",
      delta: 0.123,
      rating: "needs-improvement",
      entries: [],
      navigationType: "navigate",
      navigationId: 1,
    });
    expect(logSpy).toHaveBeenCalledWith(
      "web_vitals",
      expect.objectContaining({ metric_name: "CLS", value: 123 }),
    );

    logSpy.mockRestore();
  });
});
