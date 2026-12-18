# TETRAPOD

An interactive introduction to the enterprise AI work at SAENA LABS INC. A camera travels from a mountain landscape through four product environments and back to the assembled tetrapod. English is the initial language.

## Run locally

Use a current Node.js LTS release with npm. Install the locked dependencies from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The experience needs no API keys or sign-in. `npm run build` and `npm start` are the production commands.

## Controls

| Action | Control |
| --- | --- |
| Move continuously | Scroll the wheel, use the trackpad or swipe vertically. Moving interrupts the opening shot. |
| Jump to a chapter | Open **Index** or press the arrow keys, Page Up or Page Down. |
| Return to the sculpture | Select the TETRAPOD wordmark or press Home. End jumps to GPU ACE. |
| Separate or reassemble the layers | Scroll through a product, select its central object or use the labeled button. |
| Change hardware views | Open **Gallery** in either hardware chapter and use the thumbnails, horizontal swipes or arrow keys. |
| Change language | Select **EN / KO**. The choice applies to the interface, labels and AI prompt for the current visit. |
| Ask an assistant about the site | Open **Ask AI** and copy the prompt into an assistant of your choice. The site makes no AI service request. |
| Hear the soundscape | Turn on **Sound** for an optional synthesized chord that changes with each chapter. Audio starts muted. |
| Close a dialog | Select **Close** or press Escape. |

The page keeps a single fixed viewport. The controller converts wheel input into a repeating timeline, with about 13,800 CSS pixels of wheel travel for one circuit. Vertical touch gestures use viewport-relative motion. A reduced-motion preference skips the opening, stops continuous movement and selects fixed views. If WebGL is unavailable, static product information and controls remain accessible.

## Export a film

The separate Remotion entry is `remotion/index.ts`. Composition `Tetrapod` renders a silent 48-second film at 1920 × 1080 and 30 fps. It uses the same Three.js world, typefaces, product text and hardware images as the site. It derives the camera position from each frame, so it can render without driving a browser through the interactive experience.

```sh
npm run film:studio
npm run film:render
```

The default English output is `out/tetrapod.mp4`. To preserve that file and export a separate Korean version, pass the language prop and a different output name.

```sh
npx remotion render remotion/index.ts Tetrapod out/tetrapod-ko.mp4 --gl=angle --concurrency=1 --props='{"language":"ko"}'
```

Remotion may download a compatible headless browser the first time it runs. The export requires a WebGL 2 context. Camera timing and still-image cuts live in `remotion/score.ts`.

## Project map

- `src/app` contains the Next.js App Router shell, Tailwind CSS and responsive layout.
- `src/ui/useFlight.ts` coordinates inputs, animation, camera position and projected labels. `src/ui/catalog.ts` provides both languages and the source text for the copyable prompt.
- `src/world` contains the procedural Three.js world. Integer positions 0 through 5 represent the sculpture, ERP Connector, AX Software, sLLM Mini Box, GPU ACE and the sculpture again.
- `src/fonts.css` loads local Apfel Grotezk, Paperlogy and Michroma files. LDRS Bouncy appears during loading only.
- `public/renders` contains three views of each hardware design. The images and exploded views illustrate form and organization. They cannot establish a shipping configuration, measured performance or hardware compatibility.

See [motion observations](docs/observations.md) for the timing study and [hardware image prompts](docs/render-prompts.md) for the original GPT ImageGen prompt set.
