export function startMotion() {
  const hero = document.querySelector<HTMLElement>(".eclipse-frame")!;
  const events = new AbortController();
  const { signal } = events;
  let frame = 0;
  let x = 0,
    y = 0,
    lookX = 0,
    lookY = 0;

  function paint() {
    frame = 0;
    const rect = hero.getBoundingClientRect();
    if (rect.bottom < 0) return;
    const progress = Math.max(0, Math.min(1, 1 - rect.bottom / rect.height));
    lookX += (x - lookX) * 0.085;
    lookY += (y - lookY) * 0.085;
    hero.style.setProperty("--travel", progress.toFixed(4));
    hero.style.setProperty("--look-x", lookX.toFixed(3));
    hero.style.setProperty("--look-y", lookY.toFixed(3));
    if (Math.abs(x - lookX) + Math.abs(y - lookY) > 0.002) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  window.addEventListener("scroll", schedule, { passive: true, signal });
  window.addEventListener("resize", schedule, { signal });
  hero.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      x = (event.clientX / innerWidth) * 2 - 1;
      y = (event.clientY / innerHeight) * 2 - 1;
      schedule();
    },
    { passive: true, signal },
  );
  hero.addEventListener(
    "pointerleave",
    () => {
      x = y = 0;
      schedule();
    },
    { signal },
  );
  schedule();

  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    for (const key of ["--travel", "--look-x", "--look-y"]) hero.style.removeProperty(key);
  };
}
