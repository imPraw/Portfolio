"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { startMotion } from "./portfolio-motion";

const preference = "(prefers-reduced-motion: reduce)";
function subscribe(notify: () => void) {
  const query = matchMedia(preference);
  query.addEventListener("change", notify);
  window.addEventListener("motionchange", notify);
  return () => {
    query.removeEventListener("change", notify);
    window.removeEventListener("motionchange", notify);
  };
}

function paused() {
  return matchMedia(preference).matches || document.documentElement.hasAttribute("data-paused");
}

export function MotionSwitch() {
  const stopped = useSyncExternalStore(subscribe, paused, () => false);
  const label = stopped ? "Play animations" : "Pause animations";
  return (
    <button
      className="icon-button motion-switch"
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        document.documentElement.toggleAttribute("data-paused", !stopped);
        window.dispatchEvent(new Event("motionchange"));
      }}
    >
      {stopped ? <Play size={16} /> : <Pause size={16} />}
    </button>
  );
}

export function MotionLoader() {
  const ref = useRef<HTMLCanvasElement>(null);
  const stopped = useSyncExternalStore(subscribe, paused, () => true);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || stopped) return;
    const stopMotion = startMotion();
    let disposed = false;
    let stopSpace: (() => void) | undefined;
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
    if (context) {
      import("./scene")
        .then(({ startSpace }) => {
          if (!disposed) stopSpace = startSpace(canvas, context);
        })
        .catch(() => {
          // A missing chunk or unsupported GPU leaves the static artwork in place.
          delete document.documentElement.dataset.rendered;
        });
    }
    return () => {
      disposed = true;
      stopSpace?.();
      stopMotion();
    };
  }, [stopped]);
  return <canvas className="space" aria-hidden="true" ref={ref} />;
}
