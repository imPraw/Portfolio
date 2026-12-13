# Visual design

The page follows a continuous scroll from the eclipse skyline into a dark field of stars. The portrait, skyline, and live Instrument Serif title have independent motion. Geist sets the headings and body text. Geist Mono sets the smaller labels. The gold eclipse rim and cyan lights carry through the project windows and the contact scene.

## Scene layout

The page keeps the navigation, project links, skill tabs, and contact form in HTML. The Three.js scene is decorative. A single transparent canvas draws the visible objects over their HTML positions, so content stays aligned at different widths and after scrolling. Each model uses local coordinates with a nominal radius of one.

- `components/scene/index.ts` tracks the visible HTML slots, projects each model into its slot, and applies a translucent mask to the particle field behind the project windows.
- `materials.ts` contains the shared lighting, reflections, paths and point sprites. `space.ts` contains the star field, fragments and wave under Work.
- `projects.ts` builds the city, audio bars, wireframe lattice and chessboard. The illustrated project panels and code excerpts are separate from these animated representations.
- `skills.ts` draws the four selectable tools. `network.ts` draws the linked globe, traveling lights and projection base.
- `components/showcase.tsx` manages project navigation, hash-linked dialogs and the Gmail composer.

## Motion and fallbacks

The renderer loads after hydration and builds models when their slots approach the viewport. Rendering pauses when the tab is hidden or a dialog is open. Coarse pointers use a lower frame rate, and the drawing buffer has a pixel budget. The pause control and the system reduced-motion setting disable the renderer. The transparent WebP stills in `public/media/models` also cover initial loading and WebGL context loss.

When changing an object, check its still artwork, keyboard focus, mobile sizing, and light theme. Keep the HTML controls usable independently of the canvas.
