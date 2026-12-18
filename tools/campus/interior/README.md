# Interior scenes

These Blender 4.5 scenes use meters. Run the following from the project checkout with Python 3.11, bpy 4.5.18, NumPy 1.x and Pillow 10 or later installed.

```sh
python tools/campus/interior/model.py all --out work/campus
```

Use `office`, `hall` or `visitor` in place of `all` to rebuild a single scene. The script writes a packed GLB followed by an editable Blender master. Run it in a separate Python process because it starts a new, empty Blender scene for each model. The generated models have no external texture dependencies. The project panorama `public/campus/sky.webp` is packed into the office and visitor masters when present.

## Editing and rendering

Each master opens with a designated active camera. Other shots can be selected in the collection named `Studio only • cameras and lighting`. The office includes an atrium overview, an over-shoulder view and a desk detail. The central desk still uses the live AX monitor. The cold aisle has wide, rack and intake views. The street visitor includes front and rear angles. The active render engine is Cycles with adaptive sampling, denoising and AgX.

The studio collections are added **after** GLB export. These contain lights, the cameras, a static 4U rack insert, pavement or a purchase review display with editable text. Hide or exclude those collections when making a custom GLB for the interactive scene. The website provides live replacements for the insert, display, lighting and cameras.

## Coordinates for Three.js

The source helpers use right-handed Y-up coordinates, with the camera looking towards negative Z. Mesh data is converted to Blender coordinates by mapping (x, y, z) to (x, −z, y). The exported GLB restores the original frame.

| Scene | Placement or animation |
| --- | --- |
| Office | The live display faces positive Z at (0, 1.29, 0). Its width is 0.68 m and height is 0.3825 m. |
| Atrium | Ground floor Y 0 m, gallery Y 3.52 m, ceiling Y 7.10 m. Curved meeting room glazing uses separate Aqua and Frost materials. Keep alpha blending enabled. |
| Staff | `Staff01_Head`, `Staff01_ForearmL`, `Staff01_ForearmR` and corresponding nodes through 12 rotate about the base of the skull or elbow. 05 and 10 are standing. |
| Hall | The open rack spans X ±0.243 m, Y 1.11 to 1.29 m and Z −0.675 to 0.015 m. The center of the equipment is (0, 1.2, −0.33). |
| Visitor | The figure faces negative Z. `VisitorLegL`, `VisitorLegR`, `VisitorArmL`, `VisitorArmR` and `VisitorHead` rotate around the hip, shoulder and neck. The website bends each trouser leg at the knee and ankle, 0.440 m and 0.856 m below the hip. The VisitorCase pivot sits inside the right hand at the grip. Keep the material-specific meshes sharing a pivot together. |

The close figures use separate hair, shirt, skin, leather and trim materials. Static parts are batched by surface response. Pigment and local ambient occlusion live in vertex color. Office vertices also carry soft visibility from west-facing daylight. Keep vertex colors enabled on replacement PBR materials. Surface maps are generated from seeded patterns, including carpet, wood, grilles, rack labels, keyboard and background screens.

