/** The part of the YouTube IFrame API the review uses. */
export interface YouTubePlayer {
  loadPlaylist(options: {
    listType: "playlist";
    list: string;
    index: number;
  }): void;
  playVideo(): void;
  pauseVideo(): void;
  nextVideo(): void;
  setLoop(loop: boolean): void;
  setShuffle(shuffle: boolean): void;
  destroy(): void;
}

interface PlayerOptions {
  host: string;
  width: string;
  height: string;
  playerVars: Record<string, string | number>;
  events: {
    onReady: () => void;
    onStateChange: (event: { data: number }) => void;
    onError: () => void;
  };
}

export interface YouTubeApi {
  Player: new (target: HTMLElement, options: PlayerOptions) => YouTubePlayer;
}

declare global {
  interface Window {
    YT?: Partial<YouTubeApi>;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** `YT.PlayerState.PLAYING` */
export const PLAYING = 1;

let loading: Promise<YouTubeApi> | null = null;

/** Brings the player script only when somebody is going to listen to it. */
export function loadYouTube(): Promise<YouTubeApi> {
  loading ??= new Promise<YouTubeApi>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT as YouTubeApi);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      script.remove();
      loading = null;
      reject(new Error("YouTube is unavailable"));
    };
    document.head.append(script);
  });
  return loading;
}
