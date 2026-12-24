import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import {
  canCopyImage,
  canvasToPng,
  copyImage,
  downloadImage,
  shareImage,
} from "../../../shared/share/shareImage";
import ShareCardDialog from "./ShareCardDialog";

vi.mock("../../../shared/share/loadAvatar", () => ({
  loadAvatar: vi.fn().mockResolvedValue(null),
  drawAvatar: vi.fn(),
}));
vi.mock("../../../shared/share/shareImage", () => ({
  canCopyImage: vi.fn(),
  canvasToPng: vi.fn(),
  copyImage: vi.fn(),
  downloadImage: vi.fn(),
  shareImage: vi.fn(),
}));

const card = {
  name: "Ana Prado",
  initials: "AP",
  subtitle: "@ana",
  rating: { key: "rating", label: "Nota", value: "7,5" },
  stats: [],
};

const open = async () => {
  render(
    <ShareCardDialog
      open
      onClose={vi.fn()}
      userId="u1"
      avatarFilename={null}
      card={card}
    />,
  );
  await waitFor(() =>
    expect(screen.getByTestId("share-card-share")).toBeEnabled(),
  );
};

describe("ShareCardDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (canCopyImage as Mock).mockReturnValue(true);
    (canvasToPng as Mock).mockResolvedValue(new Blob());
    (shareImage as Mock).mockResolvedValue("shared");
  });

  it("shares a story by default", async () => {
    await open();
    expect(screen.queryByTestId("share-card-copy")).toBeNull();
    fireEvent.click(screen.getByTestId("share-card-share"));
    await waitFor(() =>
      expect(shareImage).toHaveBeenCalledWith(
        expect.any(Blob),
        "minha-pelada-story.png",
      ),
    );
  });

  it("copies the card without a background", async () => {
    await open();
    fireEvent.click(screen.getByTestId("share-format-sticker"));
    fireEvent.click(screen.getByTestId("share-card-copy"));
    await waitFor(() => expect(copyImage).toHaveBeenCalled());
  });

  it("hides the copy where the browser cannot do it", async () => {
    (canCopyImage as Mock).mockReturnValue(false);
    await open();
    fireEvent.click(screen.getByTestId("share-format-sticker"));
    expect(screen.queryByTestId("share-card-copy")).toBeNull();
    expect(screen.getByTestId("share-card-share")).toBeInTheDocument();
  });

  it("downloads image, shows downloaded toast on fallback share, and shows error toast on failure", async () => {
    await open();
    fireEvent.click(screen.getByTestId("share-card-download"));
    await waitFor(() =>
      expect(downloadImage).toHaveBeenCalledWith(
        expect.any(Blob),
        "minha-pelada-story.png",
      ),
    );
    expect(await screen.findByText("share.downloaded")).toBeInTheDocument();

    (shareImage as Mock).mockResolvedValueOnce("downloaded");
    fireEvent.click(screen.getByTestId("share-card-share"));
    expect(await screen.findByText("share.downloaded")).toBeInTheDocument();

    (canvasToPng as Mock).mockRejectedValueOnce(new Error("empty"));
    fireEvent.click(screen.getByTestId("share-card-share"));
    expect(await screen.findByText("share.failed")).toBeInTheDocument();
  });
});
