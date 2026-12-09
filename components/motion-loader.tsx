"use client";

import { useEffect } from "react";
import { startMotion } from "./portfolio-motion";

export function MotionLoader() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;

    function update() {
      dispose?.();
      dispose = reduced.matches ? undefined : startMotion();
    }

    update();
    reduced.addEventListener("change", update);
    return () => {
      reduced.removeEventListener("change", update);
      dispose?.();
    };
  }, []);
  return null;
}
