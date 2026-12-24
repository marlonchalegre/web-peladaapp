import { useCallback, useEffect, useRef, useState } from "react";
import { loadYouTube, PLAYING, type YouTubePlayer } from "./youtube";

const PLAYLIST = "PLhpEfXrilz9pRR9mpSL7pd7oOpOTqptU5";
/** Songs in the playlist: any of them may open the review. */
const SONGS = 35;
const STORAGE_KEY = "review-music";
/** Songs in a row that refuse to play before the review gives up on music. */
const MAX_ERRORS = 5;

const wantsMusic = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
};

const remember = (on: boolean) => {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // Private windows may refuse it: the choice lasts for this visit only.
  }
};

/**
 * The soundtrack of the review. It opens with a random song and goes on
 * shuffled. A browser that refuses sound before a gesture gets it with the
 * first tap or key.
 *
 * `mount` is where the player goes, and `button` the control that turns the
 * sound on and off, which must not count as that first tap.
 */
export function useReviewMusic() {
  const mount = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const wanted = useRef(wantsMusic());
  const [on, setOn] = useState(wantsMusic);
  const [needed, setNeeded] = useState(on);
  const [started, setStarted] = useState(false);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const place = mount.current;
    if (!needed || !place) return;
    let active = true;
    let errors = 0;
    let created: YouTubePlayer | null = null;

    loadYouTube()
      .then(({ Player }) => {
        if (!active) return;
        // The API swaps this element for its iframe, so React must not own it.
        const target = document.createElement("div");
        place.append(target);
        created = new Player(target, {
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          playerVars: {
            controls: 0,
            disablekb: 1,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (!active || !created) return;
              player.current = created;
              created.loadPlaylist({
                listType: "playlist",
                list: PLAYLIST,
                index: Math.floor(Math.random() * SONGS),
              });
              if (!wanted.current) created.pauseVideo();
            },
            onStateChange: ({ data }) => {
              if (!active || data !== PLAYING) return;
              errors = 0;
              // Turned off, or left in the background, while it was loading.
              if (!wanted.current || document.hidden) {
                player.current?.pauseVideo();
                return;
              }
              player.current?.setLoop(true);
              player.current?.setShuffle(true);
              setStarted(true);
            },
            onError: () => {
              if (!active) return;
              errors += 1;
              if (errors < MAX_ERRORS) player.current?.nextVideo();
              else setAvailable(false);
            },
          },
        });
      })
      .catch(() => {
        if (active) setAvailable(false);
      });

    return () => {
      active = false;
      player.current = null;
      created?.destroy();
      place.replaceChildren();
    };
  }, [needed]);

  useEffect(() => {
    if (!on || started) return;
    const start = (event: Event) => {
      if (button.current && event.composedPath().includes(button.current))
        return;
      player.current?.playVideo();
    };
    window.addEventListener("pointerup", start);
    window.addEventListener("keydown", start);
    return () => {
      window.removeEventListener("pointerup", start);
      window.removeEventListener("keydown", start);
    };
  }, [on, started]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) player.current?.pauseVideo();
      else if (wanted.current) player.current?.playVideo();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const playing = on && started;

  const toggle = useCallback(() => {
    const next = !playing;
    wanted.current = next;
    remember(next);
    setOn(next);
    if (next) {
      setNeeded(true);
      player.current?.playVideo();
    } else player.current?.pauseVideo();
  }, [playing]);

  return { mount, button, playing, available, toggle };
}
