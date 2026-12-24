import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useReviewMusic } from "./useReviewMusic";
import { loadYouTube, PLAYING, type YouTubeApi } from "./youtube";

vi.mock("./youtube", async (original) => ({
  ...(await original<typeof import("./youtube")>()),
  loadYouTube: vi.fn(),
}));

const player = {
  loadPlaylist: vi.fn(),
  playVideo: vi.fn(),
  pauseVideo: vi.fn(),
  nextVideo: vi.fn(),
  setLoop: vi.fn(),
  setShuffle: vi.fn(),
  destroy: vi.fn(),
};
type Events = ConstructorParameters<YouTubeApi["Player"]>[1]["events"];
let events: Events;

class Player {
  constructor(...[, options]: ConstructorParameters<YouTubeApi["Player"]>) {
    events = options.events;
    return player;
  }
}

function Review() {
  const { mount, button, playing, available, toggle } = useReviewMusic();
  return (
    <>
      <div ref={mount} />
      <p>page</p>
      {available && (
        <button ref={button} onClick={toggle}>
          {playing ? "on" : "off"}
        </button>
      )}
    </>
  );
}

const open = async () => {
  const view = render(<Review />);
  await act(async () => {});
  return view;
};
const ready = () => act(() => events.onReady());
const play = () => act(() => events.onStateChange({ data: PLAYING }));

describe("useReviewMusic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.mocked(loadYouTube).mockResolvedValue({ Player } as YouTubeApi);
  });
  afterEach(() => vi.restoreAllMocks());

  it("opens with a random song of the playlist and goes on shuffled", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    await open();
    ready();
    expect(player.loadPlaylist).toHaveBeenCalledWith(
      expect.objectContaining({ listType: "playlist", index: 17 }),
    );
    expect(screen.getByRole("button")).toHaveTextContent("off");
    play();
    expect(player.setShuffle).toHaveBeenCalledWith(true);
    expect(player.setLoop).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button")).toHaveTextContent("on");
  });

  it("starts with the first tap when the browser holds the sound", async () => {
    await open();
    ready();
    fireEvent.pointerUp(screen.getByText("page"));
    expect(player.playVideo).toHaveBeenCalledTimes(1);
    play();
    fireEvent.pointerUp(screen.getByText("page"));
    expect(player.playVideo).toHaveBeenCalledTimes(1);
  });

  it("turns off, remembers it and does not load YouTube next time", async () => {
    const { unmount } = await open();
    ready();
    play();
    fireEvent.click(screen.getByRole("button"));
    expect(player.pauseVideo).toHaveBeenCalled();
    expect(screen.getByRole("button")).toHaveTextContent("off");
    unmount();
    expect(player.destroy).toHaveBeenCalled();

    vi.mocked(loadYouTube).mockClear();
    await open();
    expect(loadYouTube).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button"));
    await act(async () => {});
    expect(loadYouTube).toHaveBeenCalled();
  });

  it("goes quiet with the tab in the background", async () => {
    await open();
    ready();
    play();
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(player.pauseVideo).toHaveBeenCalledTimes(1);
    hidden.mockReturnValue(false);
    fireEvent(document, new Event("visibilitychange"));
    expect(player.playVideo).toHaveBeenCalledTimes(1);
  });

  it("skips songs that do not play and gives up after a few", async () => {
    await open();
    ready();
    act(() => events.onError());
    expect(player.nextVideo).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 4; i += 1) act(() => events.onError());
    expect(player.nextVideo).toHaveBeenCalledTimes(4);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("hides the button when YouTube cannot be reached", async () => {
    vi.mocked(loadYouTube).mockRejectedValue(new Error("offline"));
    await open();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
