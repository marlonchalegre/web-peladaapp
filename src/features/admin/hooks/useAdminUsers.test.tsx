import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAdminUsers } from "./useAdminUsers";
import type { User } from "../../../shared/api/endpoints";

const mockEndpoints = vi.hoisted(() => ({
  searchUsers: vi.fn(),
  toggleBlockUser: vi.fn(),
  toggleOrgCreation: vi.fn(),
  toggleGlobalAdmin: vi.fn(),
  resetUserPassword: vi.fn(),
  deleteUser: vi.fn(),
}));

const mockUpdateUserProfile = vi.hoisted(() => vi.fn());

vi.mock("../../../shared/api/endpoints", () => ({
  createApi: () => mockEndpoints,
}));

vi.mock("../../../shared/api/client", () => ({
  api: {},
  updateUserProfile: mockUpdateUserProfile,
}));

const makeUser = (overrides: Partial<User> = {}): User => ({
  id: "1",
  name: "Alice",
  username: "alice",
  email: "alice@example.com",
  phone: "11999999999",
  is_blocked: false,
  allow_org_creation: false,
  is_super_admin: false,
  ...overrides,
});

describe("useAdminUsers", () => {
  const showToast = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches users and handles search", async () => {
    const user = makeUser();
    mockEndpoints.searchUsers.mockResolvedValue({
      data: [user],
      totalPages: 3,
    });

    const { result } = renderHook(() =>
      useAdminUsers({ showToast, currentUser: { id: "99" } }),
    );

    await act(async () => {
      result.current.setUserQuery("ali");
      await result.current.fetchUsers("ali", 1);
    });

    expect(result.current.users).toEqual([user]);
    expect(result.current.userTotalPages).toBe(3);

    await act(async () => {
      result.current.handleUserSearch({
        preventDefault: vi.fn(),
      } as unknown as React.FormEvent);
    });
    expect(mockEndpoints.searchUsers).toHaveBeenCalledTimes(2);
  });

  it("handles fetch error", async () => {
    mockEndpoints.searchUsers.mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() => useAdminUsers({ showToast }));

    await act(async () => {
      await result.current.fetchUsers("", 1);
    });
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "error");
  });

  it("toggles block, org creation, and global admin (including self-demote guard and errors)", async () => {
    const user = makeUser({ id: "2" });
    mockEndpoints.searchUsers.mockResolvedValue({
      data: [user],
      totalPages: 1,
    });
    mockEndpoints.toggleBlockUser.mockResolvedValue({ is_blocked: true });
    mockEndpoints.toggleOrgCreation.mockResolvedValue({
      allow_org_creation: true,
    });
    mockEndpoints.toggleGlobalAdmin.mockResolvedValue({ is_super_admin: true });

    const { result } = renderHook(() =>
      useAdminUsers({ showToast, currentUser: { id: "2" } }),
    );

    await act(async () => {
      await result.current.fetchUsers("", 1);
    });

    await act(async () => {
      await result.current.handleToggleUserBlock(user);
      await result.current.handleToggleUserOrgCreation(user);
    });
    expect(result.current.users[0].is_blocked).toBe(true);
    expect(result.current.users[0].allow_org_creation).toBe(true);

    // Self-demote guard blocks toggling own global admin status
    await act(async () => {
      await result.current.handleToggleUserGlobalAdmin(user);
    });
    expect(mockEndpoints.toggleGlobalAdmin).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "info");

    // Another user can have global admin toggled
    await act(async () => {
      await result.current.handleToggleUserGlobalAdmin(makeUser({ id: "3" }));
    });
    expect(mockEndpoints.toggleGlobalAdmin).toHaveBeenCalledTimes(1);

    // Error branches
    mockEndpoints.toggleBlockUser.mockRejectedValueOnce(new Error("e1"));
    mockEndpoints.toggleOrgCreation.mockRejectedValueOnce(new Error("e2"));
    mockEndpoints.toggleGlobalAdmin.mockRejectedValueOnce(new Error("e3"));
    await act(async () => {
      await result.current.handleToggleUserBlock(user);
      await result.current.handleToggleUserOrgCreation(user);
      await result.current.handleToggleUserGlobalAdmin(user);
    });
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "error");
  });

  it("handles password reset validation, success, and error", async () => {
    const user = makeUser();
    const { result } = renderHook(() => useAdminUsers({ showToast }));

    act(() => {
      result.current.handleOpenResetPassword(user);
      result.current.setResetPasswordValue("12");
    });

    await act(async () => {
      await result.current.handleConfirmResetPassword();
    });
    expect(result.current.resetPasswordError).not.toBe("");

    act(() => {
      result.current.setResetPasswordValue("123456");
    });
    mockEndpoints.resetUserPassword.mockResolvedValueOnce({});
    await act(async () => {
      await result.current.handleConfirmResetPassword();
    });
    expect(result.current.resetPasswordUser).toBeNull();
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "success");

    act(() => {
      result.current.handleOpenResetPassword(user);
      result.current.setResetPasswordValue("123456");
    });
    mockEndpoints.resetUserPassword.mockRejectedValueOnce(new Error("fail"));
    await act(async () => {
      await result.current.handleConfirmResetPassword();
    });
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "error");
  });

  it("handles delete user and edit user success and error", async () => {
    const user = makeUser();
    mockEndpoints.searchUsers.mockResolvedValue({
      data: [user],
      totalPages: 1,
    });
    const { result } = renderHook(() => useAdminUsers({ showToast }));

    await act(async () => {
      await result.current.fetchUsers("", 1);
    });

    // Edit user
    act(() => {
      result.current.handleOpenEditUser(user);
    });
    mockUpdateUserProfile.mockResolvedValueOnce({
      email: "new@example.com",
      phone: "11888888888",
    });
    await act(async () => {
      await result.current.handleConfirmEditUser(
        "new@example.com",
        "11888888888",
      );
    });
    expect(result.current.users[0].email).toBe("new@example.com");
    expect(result.current.editUserTarget).toBeNull();

    // Edit error
    act(() => {
      result.current.handleOpenEditUser(user);
    });
    mockUpdateUserProfile.mockRejectedValueOnce(new Error("fail"));
    await act(async () => {
      await result.current.handleConfirmEditUser("a@b.com", "123");
    });
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "error");

    // Delete user
    act(() => {
      result.current.handleOpenDeleteUser(user);
    });
    mockEndpoints.deleteUser.mockResolvedValueOnce({});
    await act(async () => {
      await result.current.handleConfirmDeleteUser();
    });
    expect(result.current.deleteUserTarget).toBeNull();

    // Delete error
    act(() => {
      result.current.handleOpenDeleteUser(user);
    });
    mockEndpoints.deleteUser.mockRejectedValueOnce(new Error("fail"));
    await act(async () => {
      await result.current.handleConfirmDeleteUser();
    });
    expect(showToast).toHaveBeenCalledWith(expect.any(String), "error");
  });
});
