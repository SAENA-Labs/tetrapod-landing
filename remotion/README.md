# Motion output
The video compositions are separate from the public-facing Next.js page. Install compatible, matching Remotion 4 versions in this checkout to use them: `npm install --save-dev remotion@4 @remotion/cli@4`. The still assets are shared from `public/images/`.
- `npx remotion render remotion/index.tsx MiniBox out/mini-box.mp4`
- `npx remotion render remotion/index.tsx GPUACE out/gpu-ace.mp4`

These are optional export entry points; development does not invoke render.
