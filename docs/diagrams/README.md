# Interactive diagrams

These diagrams use [SeeCode 0.6.5](https://github.com/Aryanutkarsh/SeeCode/tree/99252b42731e049fc1bbe093c4e508450750b0c7/skills/seecode) under the [MIT license](SeeCode-LICENSE.txt). Each file here is the source specification for the corresponding interactive page in [public/diagrams](../../public/diagrams). The site embeds those files directly. Opening a diagram requires no server API or remote typeface.

| Subject | English | Korean |
| --- | --- | --- |
| ERP read and reconciliation | [Flow](erp-flow-en.json) | [흐름](erp-flow-ko.json) |
| AX request and human review | [Flow](ax-flow-en.json) | [흐름](ax-flow-ko.json) |
| sLLM Mini Box | [Layers](server-layers-en.json) · [Flow](server-flow-en.json) | [분해](server-layers-ko.json) · [흐름](server-flow-ko.json) |
| GPU AC | [Layers](gpu-layers-en.json) · [Flow](gpu-flow-en.json) | [분해](gpu-layers-ko.json) · [흐름](gpu-flow-ko.json) |

SeeCode animates the parts in the two hardware diagrams and traces each process path. The server illustration uses a four-module example. The GPU AC uses a fanless visual form for a research design. The regular arrays on its die suggest fixed logic and do not describe fabrication geometry.

## Reading the diagrams

**Flow** opens with the complete diagram. Path then selects a route and the viewer follows it one stop at a time. In GPU AC the camera follows KV cache → Input → Weighted term → Accumulate → Output. The cache changes as a request runs. The fixed weight enters the calculation at Weighted term. Use Path to follow another connection.

The tour pauses outside the visible area. It spends 3.3 seconds at each intermediate stop and 4.2 seconds at the last stop before the cycle restarts. Interacting with a node or control hands navigation to the reader.

The viewer respects the system preference for reduced motion and a saved Still setting. Both the embedded and standalone Flow pages include the tour. [The tour script](flow-tour.mjs) applies the interaction to the eight generated Flow files without changing the JSON specifications.

**Layers** uses a taller frame in the product details. [Atlas](../../src/atlas/Atlas.tsx) sizes that frame to include the diagram controls and bottom caption. The Flow frame keeps its own dimensions.

## Regeneration

Use the linked revision of SeeCode in an isolated scratch directory. Set `SC` to the absolute path of its `skills/seecode/scripts/seecode.mjs`. Set `PROJECT` to the absolute path of the landing repository. The commands below keep the working preferences and palette in that scratch directory.

```sh
mkdir -p ./home ./diagrams
export HOME="$PWD/home"
node "$SC" config init --use project
node "$SC" config set fonts system
node "$SC" brand --colors "#6D28D9,#EFE8FD,#16121F" --save tetrapod --use
cp "$PROJECT"/docs/diagrams/*.json ./diagrams/
for spec in ./diagrams/*.json
do
  node "$SC" render "$spec"
done
node "$PROJECT/docs/diagrams/flow-tour.mjs" ./diagrams
cp ./diagrams/*.html "$PROJECT"/public/diagrams/
```

The generated viewer uses system fonts and defaults to the dark palette. SeeCode adjusts the dark-mode accent to `#7F42DE` for contrast. Its optional animated export controls may fetch encoders from jsDelivr if a viewer explicitly requests an export. See the [upstream notices](https://github.com/Aryanutkarsh/SeeCode/blob/99252b42731e049fc1bbe093c4e508450750b0c7/THIRD_PARTY_LICENSES.md).
