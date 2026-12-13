import * as T from "three";
import { city, wave, lattice, chess } from "./projects";
import { code, cube, planet, torus, orbits } from "./skills";
import { atmosphere, terrain } from "./space";
import { network } from "./network";
import type { Frame, Model } from "./materials";

export const models = {
  agent: city,
  glass: wave,
  insurance: lattice,
  chess,
  code,
  cube,
  planet,
  torus,
  terrain,
  orbits,
  network,
};

export function lighting(scene: T.Scene) {
  const key = new T.DirectionalLight(0xfff2e4, 2.75);
  key.position.set(-3, 6, 3);
  const fill = new T.DirectionalLight(0x94cbff, 2);
  fill.position.set(3, 2, -3);
  scene.add(key, fill, new T.HemisphereLight(0xe4f4ff, 0xab92e8, 1.5));
}

// Attenuate only the background inside each glass window, then draw the models at full brightness.
function windowMasks() {
  const scene = new T.Scene();
  const pane = new T.PlaneGeometry(1, 1);
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.ZeroFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `
      varying vec2 pos, halfSize;
      void main() {
        halfSize = vec2(modelMatrix[0].x, modelMatrix[1].y)*.5;
        pos = 2.*position.xy*halfSize;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 pos, halfSize;
      void main() {
        float corner = length(max(abs(pos)-halfSize+19.,0.));
        gl_FragColor = vec4(0.,0.,0.,.955*(1.-smoothstep(18.,20.,corner)));
      }`,
  });
  const cards = Array.from(document.querySelectorAll(".project-card"), (el) => {
    const plane = new T.Mesh(pane, glass);
    scene.add(plane);
    return { el, plane };
  });
  return {
    scene,
    update(width: number, height: number) {
      let visible = false;
      for (const { el, plane } of cards) {
        const rect = el.getBoundingClientRect();
        plane.visible = rect.width > 0 && rect.top < height && rect.bottom > 0;
        if (!plane.visible) continue;
        visible = true;
        plane.scale.set(rect.width, rect.height, 1);
        plane.position.set(rect.left + (rect.width - width) / 2, (height - rect.height) / 2 - rect.top, 0);
      }
      return visible;
    },
  };
}

export function startSpace(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.autoClear = false;
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 6000);
  camera.position.z = 3000;
  const background = new T.Scene(),
    foreground = new T.Scene();
  lighting(foreground);
  const masks = windowMasks();
  const sky = atmosphere();
  background.add(sky.root);
  const cache = new Map<string, Model>();
  const slots = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"), (el) => ({
    el,
    focus: 0,
    entry: 0,
    name: "",
    parent: el.closest("button, a, .connection"),
  }));
  let width = 0,
    height = 0;
  let time = 0,
    previous = 0,
    next = 0,
    request = 0;
  let targetX = 0,
    targetY = 0,
    x = 0,
    y = 0;
  const events = new AbortController();
  const { signal } = events;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const frameTime = 1000 / (coarse ? 30 : 60);
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, coarse ? 1.35 : 1.6, Math.sqrt(3_000_000 / (width * height))),
    );
    renderer.setSize(width, height, false);
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
  }
  function render(now: number) {
    request = requestAnimationFrame(render);
    if (now < next - 1) return;
    next = Math.max(now, next) + frameTime;
    const delta = Math.min(0.06, (now - previous) / 1000);
    previous = now;
    time += delta;
    const ease = 1 - Math.exp(-delta * 6);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    const base: Frame = { time, x, y, focus: 0, scroll: scrollY / height, aspect: width / height };
    sky.root.scale.setScalar(height / 2);
    sky.update(base);
    for (const model of cache.values()) model.root.visible = false;
    for (const slot of slots) {
      const { el, parent } = slot;
      const rect = el.getBoundingClientRect();
      if (!rect.width || rect.bottom < -120 || rect.top > height + 120) continue;
      const name = el.dataset.scene as keyof typeof models;
      let model = cache.get(name);
      const ambient = name === "terrain" || name === "orbits";
      if (!model) {
        model = models[name]();
        cache.set(name, model);
        (ambient ? background : foreground).add(model.root);
      }
      if (slot.name !== name) {
        slot.entry = slot.name ? 0.78 : 1;
        slot.name = name;
      }
      slot.entry += (1 - slot.entry) * ease * 1.7;
      const selected = parent?.matches(":hover, :focus-visible, [aria-selected=true], :focus-within");
      slot.focus += ((selected ? 1 : 0) - slot.focus) * ease;
      const scroll = (height / 2 - rect.top - rect.height / 2) / height;
      const floating = !ambient && name !== "network";
      const lift = floating ? rect.height * 0.023 * Math.sin(time * 1.29 + rect.left * 0.01) : 0;
      const radius = ambient ? rect.height / 2 : Math.min(rect.width, rect.height) / 2;
      const size = radius * slot.entry * (1 + slot.focus * (floating ? 0.065 : 0));
      model.root.visible = true;
      model.root.scale.setScalar(size);
      model.root.position.set(rect.left + rect.width / 2 - width / 2, scroll * height + lift, 0);
      model.update({ ...base, scroll, focus: slot.focus, aspect: rect.width / rect.height });
    }
    renderer.clear();
    renderer.render(background, camera);
    if (masks.update(width, height)) renderer.render(masks.scene, camera);
    renderer.clearDepth();
    renderer.render(foreground, camera);
    if (!document.documentElement.dataset.rendered) document.documentElement.dataset.rendered = "true";
  }

  function resume() {
    cancelAnimationFrame(request);
    if (document.hidden || document.querySelector("dialog[open]") || context.isContextLost()) return;
    previous = next = performance.now();
    request = requestAnimationFrame(render);
  }
  const modalObserver = new MutationObserver(resume);
  document
    .querySelectorAll("dialog")
    .forEach((dialog) => modalObserver.observe(dialog, { attributes: true, attributeFilter: ["open"] }));
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      targetX = (e.clientX / width) * 2 - 1;
      targetY = (e.clientY / height) * 2 - 1;
    },
    { signal, passive: true },
  );
  document.addEventListener(
    "pointerleave",
    () => {
      targetX = targetY = 0;
    },
    { signal },
  );
  window.addEventListener("resize", resize, { signal });
  document.addEventListener("visibilitychange", resume, { signal });
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      cancelAnimationFrame(request);
      delete document.documentElement.dataset.rendered;
    },
    { signal },
  );
  canvas.addEventListener("webglcontextrestored", resume, { signal });
  resize();
  resume();
  return () => {
    events.abort();
    modalObserver.disconnect();
    cancelAnimationFrame(request);
    delete document.documentElement.dataset.rendered;
    for (const scene of [background, foreground, masks.scene])
      scene.traverse((object) => {
        if (object instanceof T.InstancedMesh) object.dispose();
        if (object instanceof T.Mesh || object instanceof T.Line || object instanceof T.Points) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
    renderer.dispose();
  };
}
