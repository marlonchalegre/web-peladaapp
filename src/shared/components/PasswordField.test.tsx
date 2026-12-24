import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PasswordField from "./PasswordField";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("PasswordField", () => {
  it("lets the person see and hide what they typed", async () => {
    render(<PasswordField label="Senha" inputTestId="password" />);
    const input = screen.getByTestId("password");

    expect(input).toHaveAttribute("type", "password");
    await userEvent.click(
      screen.getByRole("button", { name: "common.password.show" }),
    );
    expect(input).toHaveAttribute("type", "text");
    await userEvent.click(
      screen.getByRole("button", { name: "common.password.hide" }),
    );
    expect(input).toHaveAttribute("type", "password");
  });
});
