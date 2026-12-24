import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ManageFeatureFlagsDialog } from "./ManageFeatureFlagsDialog";
import type {
  Organization,
  OrganizationFeatureFlags,
} from "../../../shared/api/endpoints";

const mockEndpoints = vi.hoisted(() => ({
  getOrganizationFeatureFlagsAdmin: vi.fn(),
  updateOrganizationFeatureFlagsAdmin: vi.fn(),
}));

vi.mock("../../../shared/api/endpoints", () => ({
  createApi: () => mockEndpoints,
}));

vi.mock("../../../shared/api/client", () => ({
  api: {},
}));

const org: Organization = { id: "5", name: "Test Org" };
const defaultFlags: OrganizationFeatureFlags = {
  organization_id: "5",
  finance_control: true,
  waha_communications: false,
  player_characteristics: true,
  monthly_substitutions: false,
  org_statistics: true,
  unlimited_members: false,
  unlimited_peladas: true,
};

describe("ManageFeatureFlagsDialog", () => {
  const showToast = vi.fn();
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads flags, toggles a switch, and saves", async () => {
    mockEndpoints.getOrganizationFeatureFlagsAdmin.mockResolvedValue(
      defaultFlags,
    );
    mockEndpoints.updateOrganizationFeatureFlagsAdmin.mockResolvedValue({});

    render(
      <ManageFeatureFlagsDialog
        open={true}
        onClose={onClose}
        organization={org}
        showToast={showToast}
      />,
    );

    await waitFor(() => {
      expect(screen.getAllByRole("switch").length).toBeGreaterThan(0);
    });

    const switches = screen.getAllByRole("switch");
    fireEvent.click(switches[0]);

    const saveBtn = screen.getByRole("button", { name: /save|salvar/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(
        mockEndpoints.updateOrganizationFeatureFlagsAdmin,
      ).toHaveBeenCalledWith(
        "5",
        expect.objectContaining({ finance_control: false }),
      );
      expect(showToast).toHaveBeenCalledWith(expect.any(String), "success");
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("handles load error and closes dialog", async () => {
    mockEndpoints.getOrganizationFeatureFlagsAdmin.mockRejectedValue(
      new Error("Load failed"),
    );

    render(
      <ManageFeatureFlagsDialog
        open={true}
        onClose={onClose}
        organization={org}
        showToast={showToast}
      />,
    );

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith("Load failed", "error");
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("handles save error", async () => {
    mockEndpoints.getOrganizationFeatureFlagsAdmin.mockResolvedValue(
      defaultFlags,
    );
    mockEndpoints.updateOrganizationFeatureFlagsAdmin.mockRejectedValue(
      new Error("Save failed"),
    );

    render(
      <ManageFeatureFlagsDialog
        open={true}
        onClose={onClose}
        organization={org}
        showToast={showToast}
      />,
    );

    await waitFor(() => {
      expect(screen.getAllByRole("switch").length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole("button", { name: /save|salvar/i }));

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith("Save failed", "error");
    });
  });
});
