import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import UserProfileEditForm from "./UserProfileEditForm";

describe("UserProfileEditForm", () => {
  const makeProps = () => ({
    isEditing: true,
    userId: "u1",
    avatarFilename: "pic.png",
    name: "Marlon",
    setName: vi.fn(),
    username: "marlon",
    setUsername: vi.fn(),
    email: "m@example.com",
    setEmail: vi.fn(),
    phone: "11999999999",
    setPhone: vi.fn(),
    position: "Striker",
    setPosition: vi.fn(),
    receiveNonMensalistaUpdates: true,
    setReceiveNonMensalistaUpdates: vi.fn(),
    darkMode: false,
    onToggleTheme: vi.fn(),
    password: "",
    setPassword: vi.fn(),
    confirmPassword: "",
    setConfirmPassword: vi.fn(),
    loading: false,
    onAvatarUpload: vi.fn(),
    onAvatarDelete: vi.fn(),
    onSubmit: vi.fn((e: React.FormEvent) => e.preventDefault()),
    onCancel: vi.fn(),
    deleteDialogOpen: false,
    setDeleteDialogOpen: vi.fn(),
    onConfirmDeleteAccount: vi.fn(),
  });

  it("updates form fields, toggles switches, deletes avatar, and submits", () => {
    const props = makeProps();
    render(<UserProfileEditForm {...props} />);

    fireEvent.click(
      screen.getByRole("button", { name: "user.profile.button.delete_avatar" }),
    );
    expect(props.onAvatarDelete).toHaveBeenCalled();

    const switches = screen.getAllByRole("switch");
    switches.forEach((sw) => fireEvent.click(sw));
    expect(props.onToggleTheme).toHaveBeenCalled();
    expect(props.setReceiveNonMensalistaUpdates).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("profile-save-button"));
    expect(props.onSubmit).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "common.cancel" }));
    expect(props.onCancel).toHaveBeenCalled();
  });

  it("opens and confirms delete account dialog", () => {
    const props = makeProps();
    const { rerender } = render(<UserProfileEditForm {...props} />);

    fireEvent.click(screen.getByTestId("profile-delete-account-button"));
    expect(props.setDeleteDialogOpen).toHaveBeenCalledWith(true);

    rerender(<UserProfileEditForm {...props} deleteDialogOpen={true} />);
    fireEvent.click(screen.getByTestId("confirm-delete-account-button"));
    expect(props.onConfirmDeleteAccount).toHaveBeenCalled();
  });
});
