import { useLayoutEffect, useRef, type RefObject } from "react";
import { EASE_OUT, prefersReducedMotion } from "../utils/motion";

const DURATION = 850;
const STAGGER = 35;

/**
 * Tokens marked with `data-flight-id` fly from where they were to where they
 * are whenever `moment` changes, even if React rebuilt them under another
 * parent. The container carries `data-flying` meanwhile, so panels can let
 * them pass over their edges.
 */
export function useFlight(
  containerRef: RefObject<HTMLElement | null>,
  moment: string,
) {
  const places = useRef(new Map<string, { x: number; y: number }>());

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const known = places.current;
    const origin = container.getBoundingClientRect();
    const tokens = container.querySelectorAll<HTMLElement>("[data-flight-id]");
    const next = new Map<string, { x: number; y: number }>();
    const animate = known.size > 0 && !prefersReducedMotion();
    let flights = 0;

    tokens.forEach((token) => {
      const id = token.dataset.flightId ?? "";
      const box = token.getBoundingClientRect();
      const place = { x: box.left - origin.left, y: box.top - origin.top };
      next.set(id, place);
      const from = known.get(id);
      if (!animate || !from || typeof token.animate !== "function") return;
      const x = from.x - place.x;
      const y = from.y - place.y;
      if (Math.abs(x) < 2 && Math.abs(y) < 2) return;
      token.animate(
        [
          { transform: `translate(${x}px, ${y}px)` },
          {
            transform: `translate(${x * 0.4}px, ${y * 0.4 - 46}px) scale(1.35)`,
            offset: 0.45,
          },
          { transform: "none" },
        ],
        {
          duration: DURATION,
          delay: flights * STAGGER,
          easing: EASE_OUT,
          fill: "backwards",
        },
      );
      flights += 1;
    });
    places.current = next;

    if (!flights) return;
    container.dataset.flying = "true";
    const timeout = window.setTimeout(
      () => delete container.dataset.flying,
      DURATION + flights * STAGGER,
    );
    return () => {
      window.clearTimeout(timeout);
      delete container.dataset.flying;
    };
  }, [containerRef, moment]);
}
