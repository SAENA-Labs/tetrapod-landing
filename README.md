# TETRAPOD

An English-first landing page for the enterprise AI work at SAENA LABS INC. A kinetic Three.js opening leads to four product profiles, a journey through an office tower, a 3D product tour and a pilot brief. Choose **EN / KO** in the header, menu or footer to change the interface, descriptions and diagrams.

## Run locally

Use a current Node.js LTS release with npm. From the repository root, install the locked dependencies and start Next.js.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The landing page requires no account or API keys. The production commands are `npm run build` and `npm start`.

## Explore

- **Menu** links to the main sections. The page uses normal browser scrolling, including touch gestures. The TETRAPOD wordmark returns to the top.
- **Our products** opens a profile when you select an image. Use the thumbnails, horizontal swipes or arrow keys to change views in the GPU AC gallery.
- **sLLM Mini Box** appears after the product grid and inside the server profile. Drag to orbit the server. Lift the lid, then choose the GPU, cooler, DDR5 or rear connectors. The image gallery includes the open chassis, component close-ups, rear power modules and a rack installation.
- **City to silicon** follows one purchasing request from the city skyline through a fictional workplace and underground data hall. The camera moves with the scroll position.
- **Explore the system** opens detailed views from the menu, product grid or profiles. In the 3D tour, the four arm markers on the sculpture link to the same views. The named links below the sculpture are an alternative on small screens.
- **3D tour** starts with an inset viewport that opens into the mountain scene. Scroll through the four products or jump to a numbered stop. Select an object or its layer button to separate and reassemble the parts. Continue scrolling or use the skip link to reach the pilot planner.
- **Ask AI** copies a self-contained prompt for an assistant of your choice. The page does not send it to an AI service.
- **Plan a pilot** prepares a short, editable task description for team discussion. Copy the brief or save a local text file. No form data is submitted.
- Use **Close** or Escape to leave a dialog. The system reduced-motion preference disables the opening motion and selects discrete product positions in the tour. A static view preserves access to the profiles and diagrams when WebGL is unavailable.

## Company and Info

The footer below **Ask AI** and the language switch shows the office address, representative, phone and email in the selected language. [Company data](src/ui/company.ts) supplies the landing page, navigation and contact links. Both **Menu** and the footer lead to five English pages.

| Page | Route | Scope |
| --- | --- | --- |
| Service Status | `/info/status` | Public availability notice and optional browser checks. Results stay on the device. |
| Trust & Safety | `/info/trust-and-safety` | Handling business data, human review and reporting a concern. |
| Terms of Service | `/info/terms` | Website access, evaluation materials and product examples. |
| Privacy Policy | `/info/privacy` | Browser storage, local drafts, exports and contact details. |
| Community Guidelines | `/info/guidelines` | Sharing examples and discussing pilots responsibly. |

The three [policy drafts](src/app/info/policies.ts) share a reader. See the [design observations and publication notes](docs/pogl-observations.md) for scope and open review items. Browser capability results cannot establish service uptime.

## City to silicon

Scroll forward or backward to travel from an airliner cabin to a single silicon atom. The bottom row jumps to eight chapters. The arrow buttons visit individual viewpoints. With a control focused, use the left and right arrow keys. The side dots select views within a chapter. **Skip visit** goes directly to the next section.

The Office stop opens above the two-level atrium. Continue to the purchasing desk and monitor. At the AX Software desk, choose **Read the draft** for a larger localized example. The fictional order and ledger show different quantities. A human reviewer must check the receiving log. The visit follows a commercial GPU in the proposed Mini Box server. The final magnifications illustrate semiconductor concepts. Open the GPU AC link for a separate tour of fixed weights in silicon.

The visit runs in real time in Three.js. If the graphics context is unavailable, a short summary keeps the AX draft and the link to the next section accessible. Reduced motion selects fixed views. See [the production notes](docs/campus.md) for the eight production passes and source assets.

## Interactive product architecture

Select a product’s detail view to change the evidence, job or hardware component. The [architecture guide](docs/product-architecture.md) explains the examples and their public references. The existing [SeeCode flow diagrams](docs/diagrams/README.md) remain available alongside the new interactive 2D views.

- **ERP Connector** compares ERP mappings and six proposed industry add-ons. Try a different source system and look at the fields needed to reconcile a purchase.
- **AX Software** connects shared and role-specific adapters with evidence retrieval and review. Changing the role changes which question the example asks.
- **Local inference** appears on the landing page and in the AX and server details. Explore the placement of model weights and how demand varies with the workload. This example covers existing on-site servers as well as the sLLM Mini Box.
- **GPU AC** opens a [seven-stop tour](docs/accelerator.md). Vary the binary input at the last stop to see a constant coefficient at work. The board view explains the purpose of the ASIC, evaluation PCB, FPGA and firmware.

## Products and diagrams

| Product | Detail view |
| --- | --- |
| ERP Connector | Read-only record lookup, missing or duplicate entries, ledger reconciliation and human review |
| AX Software | A scoped request, evidence and version references, a draft, a review decision and an audit trail |
| sLLM Mini Box | A full-size on-premises inference server, including CPU, RAM, storage, network and multiple GPU modules |
| GPU AC | A separate inference-card research project, from a fanless physical form to fixed coefficients in silicon and changing runtime state |

The server layout illustrates a candidate configuration. The GPU AC is a separate design and is not assumed to be part of the server. The images, models, chip details and diagrams do not establish production specifications, measured performance or manufacturing status.

The detailed views in `src/atlas` combine bilingual explanations with interactive [SeeCode diagrams](docs/diagrams/README.md). Their twelve HTML files are in `public/diagrams`. Source JSON, generation instructions and the MIT license are in `docs/diagrams`. The diagrams use system fonts and can be viewed offline.

## Export the film

The independent Remotion entry is `remotion/index.ts`. The `Tetrapod` composition renders a silent 48-second film at 1920 × 1080 and 30 fps. It uses the same product descriptions, hardware imagery and Three.js world as the site. Camera timing and image cuts are defined per frame in `remotion/score.ts`.

```sh
npm run film:studio
npm run film:render
```

The English output is `out/tetrapod.mp4`. To preserve it and export a separate Korean film, pass the language prop and another filename.

```sh
npx remotion render remotion/index.ts Tetrapod out/tetrapod-ko.mp4 --gl=angle --concurrency=1 --props='{"language":"ko"}'
```

Remotion may download a compatible headless browser on first use. The 3D film requires WebGL 2.

## Project map

- `src/app` contains the Next.js App Router shell and responsive Tailwind CSS styles.
- `src/ui/Landing.tsx` composes the page. `catalog.ts` and `content.ts` supply product and interface copy.
- `src/showroom/ServerViewer.tsx` provides the interactive server. `src/ui/ServerDisplay.tsx` loads it as the section approaches the viewport and in the product profile.
- `src/campus` contains the workplace visit. `route.ts` defines stops, travel distances and language. `useCampus.ts` drives the render loop. `screen.ts` draws the bilingual AX monitor. `src/campus/world` renders the real-time Three.js scenes.
- `src/ui/useFlight.ts` maps the native scroll range onto a single pass through the immersive scene. `src/world` contains the independent opening and tour renderers. The page suspends offscreen animation and loads the tour near its section.
- `src/fonts.css` loads local Apfel Grotezk, Paperlogy and Michroma. LDRS Bouncy appears during loading only.
- `public/photography` contains original GPT ImageGen artwork. See the [image prompts and art direction](docs/photography.md), [landing-page motion study](docs/lusion-observations.md) and [immersive sequence study](docs/observations.md).
