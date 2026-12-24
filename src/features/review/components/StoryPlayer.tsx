import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { Box, Button, IconButton } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import IosShareRoundedIcon from "@mui/icons-material/IosShareRounded";
import PauseRoundedIcon from "@mui/icons-material/PauseRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import VolumeOffRoundedIcon from "@mui/icons-material/VolumeOffRounded";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import { useTranslation } from "react-i18next";
import { STAGE_WIDTH } from "../../../shared/share/stage";
import { prefersReducedMotion } from "../../../shared/utils/motion";
import { useReviewMusic } from "../music/useReviewMusic";
import { paintSlide, type Slide } from "../slides";

interface StoryPlayerProps {
  slides: Slide[];
  year: number;
  onClose: () => void;
  onShare: (slide: Slide) => void;
  sharing: boolean;
}

export const SLIDE_SECONDS = 8;
/** The next slide opens like a circle from the side it comes from. */
const WIPE_SECONDS = 0.55;
/** A press longer than this holds the story instead of turning the page. */
const HOLD_MS = 260;
const MAX_PIXEL_RATIO = 2;

/**
 * The slides as stories: they play by themselves, a tap on either side turns
 * the page, holding freezes. With reduced motion every slide is still and only
 * changes when asked to.
 */
export default function StoryPlayer({
  slides,
  year,
  onClose,
  onShare,
  sharing,
}: StoryPlayerProps) {
  const { t } = useTranslation();
  const {
    mount: musicMount,
    button: musicButton,
    playing: musicPlaying,
    available: musicAvailable,
    toggle: toggleMusic,
  } = useReviewMusic();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  const [still] = useState(prefersReducedMotion);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  // What the animation loop reads without rendering React again.
  const play = useRef({ index: 0, from: -1, time: 0, held: false });
  const pressedAt = useRef(0);
  const slide = slides[index];
  // A still story has no loop: it is drawn once per slide.
  const redrawOn = still ? index : 0;
  const isLast = index === slides.length - 1;

  const goTo = useCallback(
    (next: number) => {
      if (next < 0 || next >= slides.length) return;
      play.current = {
        index: next,
        from: play.current.index,
        time: 0,
        held: false,
      };
      setIndex(next);
    },
    [slides.length],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goTo(play.current.index + 1);
      else if (event.key === "ArrowLeft") goTo(play.current.index - 1);
      else if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let previous = 0;
    let height = 0;

    const draw = () => {
      if (!height) return;
      const { index: current, from, time } = play.current;
      const scale = canvas.width / STAGE_WIDTH;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const age = still ? Infinity : time;
      if (from < 0 || age >= WIPE_SECONDS) {
        paintSlide(ctx, slides[current], height, age, year);
        return;
      }
      paintSlide(ctx, slides[from], height, Infinity, year);
      const opened = 1 - (1 - age / WIPE_SECONDS) ** 3;
      ctx.save();
      ctx.beginPath();
      ctx.arc(
        current > from ? STAGE_WIDTH : 0,
        height * 0.62,
        Math.hypot(STAGE_WIDTH, height) * opened,
        0,
        Math.PI * 2,
      );
      ctx.clip();
      paintSlide(ctx, slides[current], height, age, year);
      ctx.restore();
    };

    const resize = () => {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
      canvas.width = Math.round(clientWidth * ratio);
      canvas.height = Math.round(clientHeight * ratio);
      height = (STAGE_WIDTH * clientHeight) / clientWidth;
      draw();
    };

    const showProgress = () => {
      const share = still ? 1 : Math.min(1, play.current.time / SLIDE_SECONDS);
      barsRef.current
        ?.querySelectorAll<HTMLElement>("[data-bar]")
        .forEach((bar, position) => {
          const { index: current } = play.current;
          bar.style.transform = `scaleX(${position < current ? 1 : position > current ? 0 : share})`;
        });
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // A tab that comes back from the background must not skip slides.
      const seconds = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
      previous = now;
      if (paused || play.current.held) return;
      play.current.time += seconds;
      if (
        play.current.time >= SLIDE_SECONDS &&
        play.current.index < slides.length - 1
      )
        goTo(play.current.index + 1);
      draw();
      showProgress();
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    showProgress();
    if (still) draw();
    else frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
    };
  }, [slides, year, still, paused, goTo, redrawOn]);

  const press = (event: PointerEvent) => {
    pressedAt.current = event.timeStamp;
    play.current.held = true;
  };
  const release = () => {
    play.current.held = false;
  };
  const turn = (event: MouseEvent, step: number) => {
    // Keyboard and assistive clicks come without a press.
    if (!pressedAt.current || event.timeStamp - pressedAt.current < HOLD_MS)
      goTo(index + step);
    pressedAt.current = 0;
  };

  const zones = [
    { key: "previous", step: -1, width: "32%", disabled: index === 0 },
    { key: "next", step: 1, width: "68%", disabled: isLast },
  ];

  return (
    <Box
      sx={{
        position: "relative",
        height: "100dvh",
        width: { xs: "100%", sm: "min(100vw, 56.25dvh)" },
        overflow: "hidden",
        userSelect: "none",
        WebkitTouchCallout: "none",
        color: slide.ink,
      }}
    >
      <Box
        ref={musicMount}
        inert
        data-testid="story-music-player"
        sx={{
          position: "absolute",
          inset: 0,
          "& iframe": { border: 0, display: "block" },
        }}
      />
      <Box
        component="canvas"
        ref={canvasRef}
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />
      <Box
        aria-live="polite"
        data-testid="story-text"
        data-slide={slide.key}
        sx={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {t("review.player.position", {
          current: index + 1,
          total: slides.length,
        })}
        . {slide.text.map((line) => line.replace(/\.$/, "")).join(". ")}
      </Box>

      <Box sx={{ position: "absolute", inset: 0, display: "flex" }}>
        {zones.map((zone) => (
          <Box
            key={zone.key}
            component="button"
            type="button"
            disabled={zone.disabled}
            aria-label={t(`review.player.${zone.key}`)}
            data-testid={`story-${zone.key}`}
            onPointerDown={press}
            onPointerUp={release}
            onPointerCancel={release}
            onPointerLeave={release}
            onContextMenu={(event: MouseEvent) => event.preventDefault()}
            onClick={(event: MouseEvent) => turn(event, zone.step)}
            sx={{
              width: zone.width,
              p: 0,
              border: 0,
              bgcolor: "transparent",
              cursor: zone.disabled ? "default" : "pointer",
              touchAction: "manipulation",
              "&:focus-visible": { outlineOffset: "-6px" },
            }}
          />
        ))}
      </Box>

      <Box
        sx={{
          position: "absolute",
          insetInline: 0,
          top: 0,
          px: 1.5,
          pt: "calc(10px + env(safe-area-inset-top))",
          pointerEvents: "none",
        }}
      >
        <Box
          ref={barsRef}
          aria-hidden="true"
          sx={{ display: "flex", gap: 0.5 }}
        >
          {slides.map((item) => (
            <Box
              key={item.key}
              sx={{
                position: "relative",
                flex: 1,
                height: 4,
                borderRadius: "2px",
                overflow: "hidden",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  inset: 0,
                  bgcolor: "currentcolor",
                  opacity: 0.3,
                },
              }}
            >
              <Box
                data-bar
                sx={{
                  position: "absolute",
                  inset: 0,
                  bgcolor: "currentcolor",
                  transformOrigin: "0 50%",
                  transform: "scaleX(0)",
                }}
              />
            </Box>
          ))}
        </Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            mt: 0.25,
            mr: -1,
            "& > *": { pointerEvents: "auto" },
          }}
        >
          {musicAvailable && (
            <IconButton
              ref={musicButton}
              color="inherit"
              data-testid="story-music"
              aria-label={t(
                musicPlaying
                  ? "review.player.music_off"
                  : "review.player.music_on",
              )}
              onClick={toggleMusic}
            >
              {musicPlaying ? (
                <VolumeUpRoundedIcon />
              ) : (
                <VolumeOffRoundedIcon />
              )}
            </IconButton>
          )}
          {!still && (
            <IconButton
              color="inherit"
              data-testid="story-pause"
              aria-label={t(
                paused ? "review.player.play" : "review.player.pause",
              )}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <PlayArrowRoundedIcon /> : <PauseRoundedIcon />}
            </IconButton>
          )}
          <IconButton
            color="inherit"
            data-testid="story-close"
            aria-label={t("review.player.close")}
            onClick={onClose}
          >
            <CloseRoundedIcon />
          </IconButton>
        </Box>
      </Box>

      <Box
        sx={{
          position: "absolute",
          insetInline: 0,
          bottom: "calc(16px + env(safe-area-inset-bottom))",
          display: "flex",
          justifyContent: "center",
          gap: 1,
          px: 2,
          pointerEvents: "none",
          "& > *": { pointerEvents: "auto", whiteSpace: "nowrap" },
        }}
      >
        {isLast && (
          <Button
            onClick={() => goTo(0)}
            sx={{
              color: "inherit",
              border: "2px solid currentcolor",
              "&:hover": { bgcolor: "transparent", opacity: 0.8 },
            }}
          >
            {t("review.player.again")}
          </Button>
        )}
        <Button
          data-testid="story-share"
          disabled={sharing}
          startIcon={<IosShareRoundedIcon />}
          onClick={() => onShare(slide)}
          sx={{
            color: "common.black",
            bgcolor: "common.white",
            "&:hover": { bgcolor: "common.white", opacity: 0.92 },
            "&.Mui-disabled": { bgcolor: "common.white", opacity: 0.6 },
          }}
        >
          {t("review.player.share")}
        </Button>
      </Box>
    </Box>
  );
}
