# GPU AC · 가중치가 배선이 되는 과정

사옥에서 따라간 상용 GPU와 GPU AC 연구 설계는 서로 다른 장치다. 제품 목록의 GPU AC 버튼과 서버실 장면의 연결 버튼은 같은 상세 보기를 연다.

## 장면과 조작

[ChipTour](../src/atlas/ChipTour.tsx)에서 스크롤하거나 일곱 시점을 선택한다. 첫 시점에는 팬 없는 카드 전체가 보인다. 방열판과 패키지 덮개가 분리되면 다이 표면에서 작은 반복 영역을 따라 고정 배선 안으로 들어간다. 시점 간 간격은 설명에 필요한 시간에 맞췄다. 실제 확대 배율이나 물리 치수를 뜻하지 않는다.

마지막 시점에서 입력 비트를 바꿔 본다. 예를 들어 입력이 101이면 십진수로 5다. 한 갈래는 그대로 5를, 다른 갈래는 왼쪽으로 한 비트 옮긴 10을 전달한다. 두 값을 더한 결과는 01111이다. 입력을 111로 바꾸면 10101이 된다. 두 경우 모두 계수 3은 배선에 고정돼 있다. 연산을 자세히 보는 탭에서도 같은 입력을 사용한다.

## 설명 범위

- 이 예제에서는 입력값이 바뀌어도 가중치를 다시 불러오지 않는다. 실제 추론에는 중간 결과와 문맥 상태를 보관할 메모리도 필요하다.
- 3비트 예제와 확대 장면은 원리를 설명한다. 실제 구현의 정밀도, 배선도, 트랜지스터 개수, 공정과 성능은 나타내지 않는다.
- 제공받은 화면에서 참고한 것은 서버에서 보드, 칩, 회로로 이어지는 시점 변화다. 다른 제품의 수치와 회로 표기는 사용하지 않았다.
- [고정 가중치 회로를 다룬 공개 연구](https://proceedings.mlsys.org/paper_files/paper/2019/file/e09d45e14e9ece7142217550ddd3c4d0-Supplemental.pdf)와 [추론 중 메모리 사용에 대한 설명](https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/)은 원리를 이해하기 위한 참고 자료다.

## 렌더링 자산

Three.js 장면은 [카드](../src/accelerator/board.ts), [다이](../src/accelerator/die.ts), [배선 예시](../src/accelerator/weight.ts), [렌더러](../src/accelerator/renderer.ts)로 구성한다. GPT ImageGen으로 생성한 다이 표면과 카드 분해 이미지의 제작 지시문을 아래에 남긴다.

### die.webp

Make a square 1:1 seamless boundary-to-boundary texture map for a photorealistic 3D object rendered at macro zoom. An absolutely vertical, orthographic FULL-FIELD silicon die microphotograph, without perspective. The ENTIRE image is nothing but the flat surface of etched silicon, an original layout of a high-end custom neural inference ASIC. This is the microscopic exposed die itself. No packaging, no PCB, no chip edges, no substrate or corners visible, no surrounding area, frame, case, bevels or shadows. The detailed die pattern continues past all 4 edges of the picture. Museum quality high resolution optical microscope. Physically believable, extraordinarily dense fine lines of metal interconnect in irregular right-angled rows, etched iridescent cool grey silver and pale warm champagne copper. Several dense fields of tightly repeated narrow rectangular logic cells arranged in ordered rectangular blocks with thinner routing channels, finer striated Manhattan geometry within the blocks, slender silver bus bars and exceptionally fine lithography lines down to the pixel. Dense tiling of minuscule tiny repetitive elements at multiple scales. Slightly asymmetric abstract architecture, distinguished from any specific real chip. Very subtle silvery olive, antique gold, blue violet and dusty mauve thin-film diffraction in a diagonal sweep under warm raking light. Preserve detail across the whole neutral granite-gray field of view, mostly mid-tone to charcoal, narrow highlights. Natural scientific detail. No exaggerated neon, no glow, no gradients obscuring structure, no writing or branding, NO text of ANY kind, numbers, symbols or watermarks. Do not depict a chip on a board or with any components or capacitors. Crisp high microcontrast, sharp across the entire frame.


### gpu-exploded.webp

Use the first attached image as the exact industrial design of one original fanless PCIe inference card. Produce a NEW premium exploded CGI product photograph of this same card partially disassembled, revealing a single custom inference chip on its dark graphite printed circuit board. The second attachment is an original etched die texture to use on the one central silicon die only. Wide landscape aspect ratio 3:2. Against charcoal slate in a premium black studio, three separated parallel layers hover with realistic occlusion and delicate warm reflected light. Rotate whole assembly to lay horizontal with board facing UP and viewpoint high three-quarter above the front edge, so we clearly see the chips. The finely ribbed long passive heat sink with silver frame and thin violet accent from first reference is lifted up and back away from the chip, floating parallel to board and NOT obstructing die. A square nickel heat spreader lid floats halfway up, slightly offset to one side to reveal the chip. PCB nearest us is long, almost black dark green matte, perforated silver PCIe bracket on left still attached to board, realistic gold PCIe fingers along front edge. Single custom square ASIC package mounted in the middle of the board, fine pale SMD capacitors around a single exposed iridescent silicon die with the microtexture from image 2 in its center, a champagne copper and silver diffraction glint on die. PCB has dozens of physically credible precision passives, solder points, vias, traces, capacitors, screws, mounting holes and a few dark power stages, no HBM stacks, no banks of DRAM chips. Elegant, restrained engineering photography with crisp sharp details, subtle violet and silver rim light, gold highlights, realistic metal roughness, controlled exposure. One complete assembly centered in frame with generous margins all around. No words, letters, labels, text, no overlays, NO extra cards, no humans, no LED tubes, no fans.
