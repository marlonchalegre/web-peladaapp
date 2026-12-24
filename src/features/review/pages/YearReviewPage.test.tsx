import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { api } from "../../../shared/api/client";
import { fullReview } from "../reviewFixture";
import YearReviewPage from "./YearReviewPage";

vi.mock("../../../shared/api/client", () => ({ api: { get: vi.fn() } }));
vi.mock("../../../shared/share/loadAvatar", () => ({
  loadAvatar: vi.fn().mockResolvedValue(null),
  drawAvatar: vi.fn(),
}));
const user = { id: "u1", name: "Ana Prado", avatar_filename: null };
vi.mock("../../../app/providers/AuthContext", () => ({
  useAuth: () => ({ user }),
}));

const open = (path = "/year-review/2026") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/year-review/:year" element={<YearReviewPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe("YearReviewPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("plays the review of the year in the address", async () => {
    (api.get as Mock).mockResolvedValue(fullReview);
    open();
    expect(await screen.findByTestId("story-text")).toHaveAttribute(
      "data-slide",
      "cover",
    );
    expect((api.get as Mock).mock.calls[0][0]).toBe(
      "/api/user/u1/year-review/2026",
    );
  });

  it("explains a year without games", async () => {
    (api.get as Mock).mockResolvedValue({ year: 2026, has_data: false });
    open();
    expect(await screen.findByRole("heading")).toBeInTheDocument();
    expect(screen.queryByTestId("story-text")).toBeNull();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/home");
  });

  it("offers a way out when loading fails", async () => {
    (api.get as Mock).mockRejectedValue(new Error("offline"));
    open();
    expect(await screen.findByRole("link")).toHaveAttribute("href", "/home");
  });

  it("shows an error without calling the API for an invalid year", async () => {
    open("/year-review/abc");
    expect(await screen.findByRole("link")).toHaveAttribute("href", "/home");
    expect(api.get).not.toHaveBeenCalled();
  });

  it("shares the current slide and navigates home on close", async () => {
    (api.get as Mock).mockResolvedValue(fullReview);
    render(
      <MemoryRouter initialEntries={["/year-review/2026"]}>
        <Routes>
          <Route path="/year-review/:year" element={<YearReviewPage />} />
          <Route path="/home" element={<div>Home Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByTestId("story-text")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("story-share"));
    fireEvent.click(screen.getByTestId("story-close"));
    await waitFor(() => {
      expect(screen.getByText("Home Page")).toBeInTheDocument();
    });
  });
});
