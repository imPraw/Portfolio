"use client";

import { useEffect } from "react";
import { startMotion } from "./portfolio-motion";

export function MotionLoader() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let mounted = true;
    const scene = document.querySelector<HTMLElement>(".studio-sequence");
    const artwork = scene?.querySelector<HTMLImageElement>(".studio-disc img");
    void artwork?.decode().then(() => {
      if (mounted && scene) scene.dataset.ready = "";
    }).catch(() => {});

    function update() {
      dispose?.();
      dispose = reduced.matches ? undefined : startMotion();
    }

    update();
    reduced.addEventListener("change", update);
    return () => {
      mounted = false;
      if (scene) delete scene.dataset.ready;
      reduced.removeEventListener("change", update);
      dispose?.();
    };
  }, []);
  return null;
}
