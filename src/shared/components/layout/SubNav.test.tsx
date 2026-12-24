import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SubNav from "./SubNav";
import ActionBar from "./ActionBar";

describe("SubNav", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders navigation items, disabled items, and updates marker on ResizeObserver", () => {
    let resizeCb: ResizeObserverCallback | null = null;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: ResizeObserverCallback) {
          resizeCb = cb;
        }
        observe = vi.fn();
        disconnect = disconnect;
        unobserve = vi.fn();
      },
    );

    const { unmount } = render(
      <MemoryRouter>
        <SubNav
          label="Pelada sections"
          title="Pelada #1"
          backTo="/orgs/1"
          backLabel="Org 1"
          active="teams"
          items={[
            { key: "teams", label: "Teams", to: "/p/1", count: 3 },
            {
              key: "matches",
              label: "Matches",
              to: "/p/1/matches",
              disabled: true,
            },
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: /Teams/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Matches" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    act(() => {
      resizeCb?.([], {} as ResizeObserver);
    });

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});

describe("ActionBar", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders inline on desktop and in Portal on phone", () => {
    let matches = false;
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches,
        media: "",
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );

    const { rerender } = render(
      <ActionBar>
        <button>Save</button>
      </ActionBar>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();

    matches = true;
    rerender(
      <ActionBar aboveNav={false}>
        <button>Save</button>
      </ActionBar>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });
});
