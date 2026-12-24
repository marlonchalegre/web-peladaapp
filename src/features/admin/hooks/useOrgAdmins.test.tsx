import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useOrgAdmins } from "./useOrgAdmins";

const mockEndpoints = vi.hoisted(() => ({
  listAdminsByOrganization: vi.fn(),
  searchUsers: vi.fn(),
  addOrganizationAdmin: vi.fn(),
  removeOrganizationAdmin: vi.fn(),
}));

vi.mock("../../../shared/api/endpoints", () => ({
  createApi: () => mockEndpoints,
}));

vi.mock("../../../shared/api/client", () => ({
  api: {},
}));

describe("useOrgAdmins", () => {
  const showToast = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads admins on mount when organizationId is provided and clears when undefined", async () => {
    const admin = { id: "a1", user_id: "u1", user_name: "Alice" };
    mockEndpoints.listAdminsByOrganization.mockResolvedValue([admin]);

    const { result, rerender } = renderHook(
      ({ orgId }: { orgId?: string }) =>
        useOrgAdmins({ organizationId: orgId, showToast }),
      { initialProps: { orgId: "org-1" as string | undefined } },
    );

    await waitFor(() => {
      expect(result.current.admins).toEqual([admin]);
    });

    rerender({ orgId: undefined });
    expect(result.current.admins).toEqual([]);
  });

  it("searches users, skips blank queries, and handles search errors", async () => {
    mockEndpoints.listAdminsByOrganization.mockResolvedValue([]);
    mockEndpoints.searchUsers.mockResolvedValue({
      data: [{ id: "u2", name: "Bob" }],
    });

    const { result } = renderHook(() =>
      useOrgAdmins({ organizationId: "org-1", showToast }),
    );

    // Blank search should not call API
    await act(async () => {
      await result.current.handleSearchUsers();
    });
    expect(mockEndpoints.searchUsers).not.toHaveBeenCalled();

    act(() => {
      result.current.setSearchQuery("Bob");
    });
    await act(async () => {
      await result.current.handleSearchUsers();
    });
    expect(result.current.searchResults).toEqual([{ id: "u2", name: "Bob" }]);

    mockEndpoints.searchUsers.mockRejectedValueOnce(new Error("search fail"));
    await act(async () => {
      await result.current.handleSearchUsers();
    });
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "error");
  });

  it("adds and removes admins, handling last-administrator error", async () => {
    mockEndpoints.listAdminsByOrganization.mockResolvedValue([]);
    mockEndpoints.addOrganizationAdmin.mockResolvedValue({});
    mockEndpoints.removeOrganizationAdmin
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new Error("Cannot remove last administrator"));

    const { result } = renderHook(() =>
      useOrgAdmins({ organizationId: "org-1", showToast }),
    );

    await act(async () => {
      await result.current.addAdmin("u2");
    });
    expect(mockEndpoints.addOrganizationAdmin).toHaveBeenCalledWith(
      "org-1",
      "u2",
    );
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "success");

    await act(async () => {
      await result.current.removeAdmin("u2");
    });
    expect(mockEndpoints.removeOrganizationAdmin).toHaveBeenCalledWith(
      "org-1",
      "u2",
    );

    await act(async () => {
      await result.current.removeAdmin("u1");
    });
    expect(showToast).toHaveBeenCalledWith("admin.errors.last_admin", "error");
  });
});
