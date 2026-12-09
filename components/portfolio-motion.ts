function animateEclipse(scene: HTMLElement) {
  const stage = scene.querySelector<HTMLElement>(".eclipse-stage");
  if (!stage) return () => {};

  const events = new AbortController();
  const { signal } = events;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let visible = true;
  let frame = 0;
  let lookX = 0;
  let lookY = 0;
  scene.dataset.depth = "";

  function paint() {
    frame = 0;
    if (!stage) return;
    const bounds = scene.getBoundingClientRect();
    const travel = bounds.height - stage.offsetHeight;
    const displacement = travel > 0
      ? (stage.getBoundingClientRect().top - bounds.top) / travel
      : -bounds.top / bounds.height;
    const progress = Math.max(0, Math.min(1, displacement));
    scene.style.setProperty("--travel", progress.toFixed(4));
    scene.style.setProperty("--look-x", lookX.toFixed(3));
    scene.style.setProperty("--look-y", lookY.toFixed(3));
  }
  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(paint);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  });
  visibility.observe(scene);
  window.addEventListener("scroll", schedule, { passive: true, signal });
  window.addEventListener("resize", schedule, { signal });
  stage.addEventListener("pointermove", event => {
    if (!finePointer.matches || event.pointerType === "touch") return;
    const bounds = stage.getBoundingClientRect();
    lookX = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
    lookY = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
    schedule();
  }, { passive: true, signal });
  stage.addEventListener("pointerleave", () => {
    lookX = lookY = 0;
    schedule();
  }, { signal });
  schedule();

  return () => {
    events.abort();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    delete scene.dataset.depth;
    for (const name of ["--travel", "--look-x", "--look-y"]) scene.style.removeProperty(name);
  };
}

export function startMotion() {
  const scene = document.querySelector<HTMLElement>(".eclipse-sequence");
  const stopEclipse = scene && animateEclipse(scene);
  const animations = new Set<Animation>();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const animation = entry.target.animate(
        [{ transform: "translateY(8px)" }, { transform: "translateY(0)" }],
        { duration: 320, easing: "cubic-bezier(.22, 1, .36, 1)" },
      );
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    }
  });

  for (const heading of document.querySelectorAll("[data-reveal]")) {
    if (heading.getBoundingClientRect().top >= window.innerHeight) observer.observe(heading);
  }

  return () => {
    stopEclipse?.();
    observer.disconnect();
    animations.forEach((animation) => animation.cancel());
  };
}
