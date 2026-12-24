import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAdminOrganizations } from "./useAdminOrganizations";
import type { Organization } from "../../../shared/api/endpoints";

const mockEndpoints = vi.hoisted(() => ({
  listOrganizationsAdmin: vi.fn(),
  toggleBlockOrganization: vi.fn(),
  deleteOrganization: vi.fn(),
}));

vi.mock("../../../shared/api/endpoints", () => ({
  createApi: () => mockEndpoints,
}));

vi.mock("../../../shared/api/client", () => ({
  api: {},
}));

const makeOrg = (overrides: Partial<Organization> = {}): Organization => ({
  id: "10",
  name: "Pelada FC",
  is_blocked: false,
  ...overrides,
});

describe("useAdminOrganizations", () => {
  const showToast = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches organizations, searches, toggles block, and deletes org", async () => {
    const org = makeOrg();
    mockEndpoints.listOrganizationsAdmin.mockResolvedValue({
      data: [org],
      totalPages: 2,
    });
    mockEndpoints.toggleBlockOrganization.mockResolvedValue({
      is_blocked: true,
    });
    mockEndpoints.deleteOrganization.mockResolvedValue({});

    const { result } = renderHook(() => useAdminOrganizations({ showToast }));

    await act(async () => {
      result.current.setOrgQuery("Pelada");
      await result.current.fetchOrganizations("Pelada", 1);
    });
    expect(result.current.organizations).toEqual([org]);
    expect(result.current.orgTotalPages).toBe(2);

    await act(async () => {
      result.current.handleOrgSearch({
        preventDefault: vi.fn(),
      } as unknown as React.FormEvent);
    });

    await act(async () => {
      await result.current.handleToggleOrgBlock(org);
    });
    expect(result.current.organizations[0].is_blocked).toBe(true);

    act(() => {
      result.current.handleOpenManageAdmins(org);
      result.current.handleOpenDeleteOrg(org);
    });
    expect(result.current.manageAdminsOrg).toEqual(org);
    expect(result.current.deleteOrgTarget).toEqual(org);

    await act(async () => {
      await result.current.handleConfirmDeleteOrg();
    });
    expect(result.current.deleteOrgTarget).toBeNull();
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "success");
  });

  it("handles API errors gracefully", async () => {
    const org = makeOrg();
    mockEndpoints.listOrganizationsAdmin.mockRejectedValueOnce(
      new Error("err1"),
    );
    mockEndpoints.toggleBlockOrganization.mockRejectedValueOnce(
      new Error("err2"),
    );
    mockEndpoints.deleteOrganization.mockRejectedValueOnce(new Error("err3"));

    const { result } = renderHook(() => useAdminOrganizations({ showToast }));

    await act(async () => {
      await result.current.fetchOrganizations("", 1);
      await result.current.handleToggleOrgBlock(org);
      result.current.handleOpenDeleteOrg(org);
    });
    await act(async () => {
      await result.current.handleConfirmDeleteOrg();
    });

    expect(showToast).toHaveBeenCalledWith(expect.any(String), "error");
  });
});
