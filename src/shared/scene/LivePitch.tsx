import { useEffect, useRef, useState } from "react";
import { Box, IconButton } from "@mui/material";
import PauseRoundedIcon from "@mui/icons-material/PauseRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useTranslation } from "react-i18next";
import { SCENE } from "../../lib/theme";
import { prefersReducedMotion } from "../utils/motion";
import { MatchRenderer } from "./matchRenderer";
import { createMatch, stepMatch, type Side } from "./matchSim";

interface LivePitchProps {
  onScore?: (score: Record<Side, number>) => void;
  /** Rows of the pitch's far and near edges, as shares of the height. */
  far?: number;
  /** The far edge on tall screens, where the text needs more sky. */
  farTall?: number;
  near?: number;
  seed?: number;
}

/** Sharp enough for phones without painting three pixels for every one. */
const MAX_PIXEL_RATIO = 2;
/** Where a still picture stops: mid-attack, players spread out. */
const STILL_SECONDS = 3.4;

/**
 * A night match that plays itself behind the content. It rests while off
 * screen, can be paused, and is a still picture under reduced motion.
 */
export default function LivePitch({
  onScore,
  far = 0.46,
  farTall = far,
  near = 1.04,
  seed,
}: LivePitchProps) {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [still] = useState(prefersReducedMotion);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(paused);
  const onScoreRef = useRef(onScore);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    onScoreRef.current = onScore;
  }, [onScore]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const sim = createMatch(seed);
    const renderer = new MatchRenderer(context, SCENE);
    const view = { width: 0, height: 0, far, near, sway: 0 };
    let wantedSway = 0;
    let frame = 0;
    let previous = 0;
    let visible = true;
    let goals = 0;

    const resize = () => {
      const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
      view.width = canvas.clientWidth;
      view.height = canvas.clientHeight;
      view.far = view.height > view.width ? farTall : far;
      canvas.width = Math.round(view.width * ratio);
      canvas.height = Math.round(view.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (view.width && view.height) renderer.draw(sim, view);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const seconds = previous ? (now - previous) / 1000 : 0;
      previous = now;
      if (pausedRef.current || !visible || !view.width) return;
      view.sway += (wantedSway - view.sway) * Math.min(1, seconds * 2.5);
      stepMatch(sim, seconds);
      renderer.draw(sim, view);
      const total = sim.score.home + sim.score.away;
      if (total !== goals) {
        goals = total;
        onScoreRef.current?.({ ...sim.score });
      }
    };

    const lean = (event: PointerEvent) => {
      if (event.pointerType === "mouse")
        wantedSway = (event.clientX / window.innerWidth) * 2 - 1;
    };

    if (still)
      for (let time = 0; time < STILL_SECONDS; time += 1 / 60)
        stepMatch(sim, 1 / 60);

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    sight.observe(canvas);
    if (!still) {
      window.addEventListener("pointermove", lean, { passive: true });
      frame = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", lean);
      sizes.disconnect();
      sight.disconnect();
    };
  }, [far, farTall, near, seed, still]);

  return (
    <>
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
      {!still && (
        <IconButton
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? t("scene.play") : t("scene.pause")}
          sx={{
            position: "absolute",
            zIndex: 2,
            right: { xs: 12, md: 24 },
            bottom: { xs: 12, md: 24 },
            color: "hero.text",
            bgcolor: "hero.scrim",
            "&:hover": { bgcolor: "hero.controlHover" },
          }}
        >
          {paused ? <PlayArrowRoundedIcon /> : <PauseRoundedIcon />}
        </IconButton>
      )}
    </>
  );
}
