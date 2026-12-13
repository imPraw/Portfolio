# Praw’s portfolio

I’m Pratyush Halwai, a computer science student in Nepal. This portfolio brings together my projects, the tools I use, and my public GitHub activity.

## Local development

Use Node.js 22 or newer. From the project directory, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Optional GitHub and site URL settings are in [`.env.example`](.env.example). Public GitHub data falls back to a checked-in snapshot when a request fails.

To check and preview the production build, run

```sh
npm run typecheck
npm run build
npm run start -- -H 127.0.0.1 -p 3217
```

Open [127.0.0.1:3217](http://127.0.0.1:3217). Press Ctrl+C in the terminal to stop the server.

## Exploring the site

- Select a project for the implementation story, repository, illustration, and source excerpt. Use the arrows or swipe to change projects.
- Select an object in Stack to explore its technologies. The arrow keys also work when a category has focus.
- Press Ctrl+K or ⌘K to find a project, section, or the repository archive. Escape closes a panel.
- The contact form opens a draft in Gmail. Visitors review and send it there. They can also copy the address into another mail app.
- Pause the animation from the header. Reduced motion and browsers without WebGL 2 use still artwork.

## Editing

The site uses Next.js, TypeScript, Tailwind CSS, and Three.js. Edit portfolio data in [lib/content.ts](lib/content.ts). See the [visual design notes](docs/design.md) for scene structure and fallbacks.
