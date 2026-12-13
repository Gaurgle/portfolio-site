# Andreas Roos | Portfolio

The site uses Astro, React islands, TypeScript, Tailwind and a WebGL2 sky. Vercel publishes the static build from `main`.

## Local development

Use Node 24 and npm 10. Run these commands from `portfolio_FE/`.

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321). Run one development server per checkout.

To test the contact form, put `PUBLIC_WEB3FORMS_KEY` in `.env.local` before starting Astro.
The form posts directly to Web3Forms. The email link works without a key.

## Verification

```sh
node --test src/lib/prismOptics.test.ts
npm run build
npm run preview
```

Check the production build on desktop and phone layouts in Safari and Chrome.
Check reduced motion, keyboard navigation, the project links and the return from a diagram.
The preview serves files from `dist/`.

## Page structure

- `src/pages/index.astro` sets the chapter order. Select the ROOS mark to open the terminal.
- `src/components/sections/FeaturedShowcase.astro` connects each project label to its preview. Arrow keys move between projects.
- The IMRSV preview uses a release tool mockup with fictional data. Its diagram describes responsibilities. Keep private infrastructure and internal workflows out of it.
- `src/components/demos/` contains browser models of the Rust tools. Pinz and noiz accept input. Fleetz and beatz use scripted sample data.
- `src/pages/projects/[app].astro` renders a static diagram for each entry in `src/data/projectFlows.ts`. All explanations are visible at once. The return link restores the selection with `?work=`.
- `src/data/projectDiagrams.ts` holds the node-and-line pictures. `Diagram.astro` draws each one twice: left to right for wide screens, top to bottom for phones. Keep private infrastructure out of them.
- A project name in the index opens its page in the same sideways reader: screenshots, or a diagram when `sketchPages` lists the project.
- `AboutSection.astro` has three passages. On desktop, scrolling selects a complete passage. Swipe on touch screens or use the buttons and arrow keys. Reduced motion skips the transition.
- `ProjectIndex.astro` groups additional entries from `src/data/projects.ts`. `ContactPanel.astro` contains the form and direct links.
- The sidebar and mobile chapter bar link to English and Swedish CVs. The older about, projects and contact URLs redirect to homepage anchors.

## Light and sound

`src/lib/clouds.ts` renders the clouds. `lightBurst.ts` uses the ROOS glyphs to cast light through the opening cloud.
`prismOptics.ts` traces seven wavelengths. Check the beam against the bio after adjustments to the pins in `smoothScroll.ts`.
`projectLight.ts` draws a fine line from each project to the preview. Each selection sends one pulse to the preview.
The lines bend slightly near the pointer. Reduced motion skips the pulse and the bend.

The browser loads MP3 loops from `public/audio/` on demand. The loops come from the rain recordings in [noiz](https://github.com/Gaurgle/noiz).
The noiz renderer trims and crossfades each recording before encoding. Web Audio generates the noise and tones locally.

[Figtree](https://fontsource.org/fonts/figtree) supplies the reading text and project names.
`BlockTitle.astro` builds four headings from the ROOS alphabet. The active heading dims as the section settles. Screen readers get plain text.
Victor Mono and the Noto Sans Mono subset preserve the block art. The site serves fonts and their licenses from `public/fonts/`.
Screenshots live in `public/pictures/`. The share image is `public/og.jpg`.

## Credits

The repository includes React components from [Bubba UI](https://bubba-ui-one.vercel.app/). The project uses the MIT License.
