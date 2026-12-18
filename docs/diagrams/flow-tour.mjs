// Run after SeeCode 0.6.5 renders the eight Flow pages. Each stays self-contained.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const output = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../../public/diagrams/', import.meta.url));
const routes = {
  erp: ['scope', 'review'],
  ax: ['request', 'log'],
  server: ['network', 'response'],
  gpu: ['cache', 'out'],
};

// These functions run inside SeeCode's viewer closure and use its own route,
// focus, camera, Path selection, and Journey APIs. No synthetic clicks.
function showRouteStop(button) {
  const steps = button.closest('.sc-j-steps');
  const box = steps.getBoundingClientRect();
  const row = button.getBoundingClientRect();
  // Limit scrolling to the list. scrollIntoView would also scroll the host page.
  if (row.left < box.left) steps.scrollLeft += row.left - box.left - 6;
  else if (row.right > box.right) steps.scrollLeft += row.right - box.right + 6;
  if (row.top < box.top) steps.scrollTop += row.top - box.top - 6;
  else if (row.bottom > box.bottom) steps.scrollTop += row.bottom - box.bottom + 6;
}

// Compact only the framed viewer. Measure the actual wrapped toolbar, not a
// fixed number of rows. The height limit never overrides the drag grip.
function fitEmbeddedFlow() {
  if (window.self === window.top) return;
  function measure() {
    document.body.classList.toggle('flow-inline', !isFull());
    if (isFull()) return;
    const y = Math.ceil(stage.getBoundingClientRect().top + window.scrollY);
    const room = Math.max(MIN_H, window.innerHeight - y - 22);
    stage.style.setProperty('--flow-room', room + 'px');
  }
  measure();
  window.addEventListener('resize', measure);
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(measure);
    page.querySelectorAll('.sc-head,.sc-bar').forEach((el) => resize.observe(el));
  }
  new MutationObserver(measure).observe(page, { attributes: true, attributeFilter: ['class'] });
}

function flowTour(first, last) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  motion.addEventListener('change', () => {
    reduce = motion.matches;
    if (liveBtn) liveBtn.hidden = !hasMotion || reduce;
    if (replayBtn) replayBtn.hidden = !hasMotion || reduce;
    if (reduce) {
      cancel();
      if (journey?.playing) pauseJourney();
    }
  });
  if (!live || reduce || location.hash || !panel || !pathBtn || !route(first, last)?.directed) return;

  // Let the last line finish drawing and the live tokens make a full trip.
  const settle = parseFloat(svg.style.getPropertyValue('--sc-settle')) || 6000;
  const input = new AbortController();
  const observe = { capture: true, signal: input.signal };
  let shown = false;
  let deadline = 0;
  let timer = null;
  let delay = settle + 2400;
  let next = selectSource;
  let observer;
  stage.dataset.flowTour = 'live';
  panel.setAttribute('aria-live', 'off');

  function schedule(action, ms) {
    next = action;
    delay = ms;
    sync();
  }

  // Preserve the unspent dwell time when the iframe is scrolled out of view.
  function sync() {
    const paused = document.hidden || !shown;
    stage.toggleAttribute('data-flow-paused', paused);
    if (paused && timer !== null) {
      delay = Math.max(0, deadline - performance.now());
      clearTimeout(timer);
      timer = null;
    } else if (!paused && timer === null) {
      deadline = performance.now() + delay;
      timer = setTimeout(() => {
        timer = null;
        if (document.hidden || !shown) return sync();
        next();
      }, delay);
    }
  }

  function selectSource() {
    stage.dataset.flowTour = 'path';
    setPick(true);
    pickNode(first);
    schedule(selectEnd, 1400);
  }

  function selectEnd() {
    nodeEls.get(last).classList.add('is-hit');
    schedule(overview, 1400);
  }

  function overview() {
    setPick(false);
    stage.dataset.flowTour = 'journey';
    startJourney(first, last, true);
    journey.playing = true;
    paintJourney();
    schedule(walk, 2700);
  }

  function walk() {
    if (!journey?.guided || !journey.playing) return cancel();
    journeyStep(journey.index + 1);
    const end = journey.index === journey.ids.length - 1;
    schedule(end ? repeat : walk, end ? 4200 : DWELL);
  }

  function repeat() {
    stopJourney();
    clearLit();
    resetView();
    stage.dataset.flowTour = 'live';
    // Let the camera pull back before restarting SeeCode's native trace.
    schedule(() => {
      replay();
      schedule(selectSource, settle + 2400);
    }, 650);
  }

  function cancel(event) {
    if (!stage.hasAttribute('data-flow-tour')) return;
    const target = event?.target;
    const play = target instanceof Element && target.closest('[data-act="play"]');
    // Let the original pause button finish its pointerdown → focus → click.
    if (play && (event.type === 'pointerdown' || event.type === 'focusin')) return;
    input.abort();
    observer?.disconnect();
    clearTimeout(timer);
    stage.removeAttribute('data-flow-paused');
    delete stage.dataset.flowTour;
    if (pick) setPick(false);
    if (journey?.guided) {
      const command = target instanceof Element && target.closest('[data-sc-action]')?.dataset.scAction;
      if (['prev', 'next', 'replay', 'live'].includes(command)) {
        stopJourney();
        clearLit();
        resetView();
      } else if (!(play && event.type === 'click') && !(event?.type === 'keydown' && event.key === ' ')) {
        pauseJourney();
      }
    }
    panel.setAttribute('aria-live', 'polite');
  }

  for (const type of ['pointerdown', 'focusin', 'keydown', 'click', 'input']) {
    document.addEventListener(type, cancel, observe);
  }
  document.addEventListener('wheel', (event) => {
    if (event.ctrlKey || event.metaKey || panel.contains(event.target)) cancel(event);
  }, { ...observe, passive: true });
  window.addEventListener('hashchange', cancel, observe);
  document.addEventListener('visibilitychange', sync, observe);
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => {
      if (input.signal.aborted) return;
      shown = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      sync();
    }, { threshold: [0, 0.2] });
    observer.observe(stage);
  } else {
    shown = true;
  }
  sync();
}

// Keep the diagram's intrinsic size. Dock the steps inside the existing stage
// and reserve the same area when SeeCode frames the highlighted nodes.
const styles = `
body.flow-inline{padding:10px clamp(8px,2vw,16px) 12px}
.flow-inline .sc-head{
  display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;max-width:none;margin:0 0 8px
}
.flow-inline .sc-eyebrow{font-size:9.5px;letter-spacing:.1em;margin:0}
.flow-inline .sc-title{font-size:clamp(18px,3.5vw,23px);line-height:1.12}
.flow-inline .sc-subtitle{
  position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
  clip-path:inset(50%);white-space:nowrap
}
.flow-inline .sc-bar{gap:4px;margin-bottom:8px}
.flow-inline .sc-bar :is(.sc-btn,.sc-search){
  letter-spacing:0;min-height:28px;min-width:28px;padding:6px clamp(5px,1vw,9px)
}
.flow-inline .sc-search{width:clamp(92px,21vw,136px)}
.flow-inline .sc-stage:not(.is-sized)>.sc-svg{max-height:var(--flow-room,60vh)}
.flow-inline .sc-menu-list{z-index:8}
.flow-inline.sc-embed .sc-head{display:none}
.sc-stage[data-flow-paused] *{animation-play-state:paused!important}
.sc-stage[data-flow-tour]{touch-action:pan-y pinch-zoom}
.sc-stage[data-flow-tour="path"] .e-token{display:none!important}
.sc-stage[data-flow-tour="path"] .is-hit .n-box{stroke-width:3;fill:var(--sc-accent-tint)}
.sc-panel.flow-route:not([hidden]){
  position:absolute;inset:10px auto auto 10px;display:flex;flex-direction:column;
  width:clamp(222px,40%,296px);max-height:calc(100% - 20px);margin:0;overflow:hidden
}
.flow-route .sc-p-head{padding:12px 12px 10px}
.flow-route .sc-j-controls{gap:4px;padding:8px;align-items:stretch}
.flow-route .sc-j-controls button{
  flex:auto;padding:8px 3px;white-space:nowrap;text-align:center;
  font-family:var(--sc-font-sans);font-size:12px;min-width:25px
}
.flow-route .sc-j-controls .is-primary,.flow-route .sc-p-eyebrow{color:var(--sc-ink)}
.flow-route .sc-j-steps{overflow:auto;min-height:0;scrollbar-width:thin}
.flow-route .sc-j-steps button.is-current{box-shadow:inset 2px 0 var(--sc-accent)}
.flow-route button:focus-visible{outline:2px solid var(--sc-ink);outline-offset:-2px}
@media (max-width:579px){
  .sc-panel.flow-route:not([hidden]){--flow-strip:1;inset:4px 4px auto;width:auto}
  .flow-route .sc-p-head{padding:9px 36px 6px 10px;display:flex;align-items:center;gap:12px}
  .flow-route .sc-p-head h3{display:none}
  .flow-route .sc-p-eyebrow,.flow-route .sc-p-count{margin:0}
  .flow-route .sc-p-x{right:2px;top:0;padding:2px 8px}
  .flow-route .sc-j-controls{padding:5px 6px}
  .flow-route .sc-j-steps{display:flex;padding:4px 5px;gap:4px}
  .flow-route .sc-j-steps li{flex:none;min-width:106px}
  .flow-route .sc-j-steps button{white-space:nowrap;padding:4px 7px;column-gap:5px}
}
@media (prefers-reduced-motion: reduce){
  .sc-panel.flow-route{animation:none}
  .sc-node,.sc-edge{transition:none}
}
`;

function customize(source, endpoints, ko) {
  // Match SeeCode seams explicitly, so a template update won't silently
  // generate a partially functional viewer. Re-running skips installed edits.
  function change(before, after) {
    if (source.includes(after)) return;
    const idx = source.indexOf(before);
    if (idx === -1 || source.indexOf(before, idx + before.length) !== -1) {
      throw new Error('Unexpected SeeCode 0.6.5 template near ' + before.slice(0, 48));
    }
    source = source.slice(0, idx) + after + source.slice(idx + before.length);
  }

  function insert(marker, anchor, value) {
    const start = '/* ' + marker + ' */';
    const stop = '/* /' + marker + ' */';
    const block = [start, value, stop].join('\n');
    const i = source.indexOf(start);
    if (i === -1) change(anchor, block + '\n' + anchor);
    else {
      const j = source.indexOf(stop, i);
      if (j < 0) throw new Error('Unclosed block ' + marker);
      source = source.slice(0, i) + block + source.slice(j + stop.length);
    }
  }

  change('const DWELL = 1100;', 'const DWELL = 3300;');
  change("const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;",
    "let reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;");
  change("if (status) status.textContent = msg || '';",
    "if (status && !stage.hasAttribute('data-flow-tour')) status.textContent = msg || '';");
  change('function startJourney(a, b) {', 'function startJourney(a, b, guided = false) {');
  change('journey = { ...r, index: -1,', 'journey = { ...r, guided, index: -1,');
  change('history.replaceState(null, \'\', `#route=', 'if (!guided) history.replaceState(null, \'\', `#route=');
  change('if (journey) return;\n      setFocus(focus === id ? null : id);',
    'if (journey && !journey.guided) return;\n      setFocus(focus === id ? null : id);');
  change("if (i === index) b.scrollIntoView({ block: 'nearest' });",
    "if (i === index) { b.setAttribute('aria-current', 'step'); showRouteStop(b); } else b.removeAttribute('aria-current');");
  change("if (!ev.ctrlKey && !ev.metaKey && z === 1 && !tx && !ty) return;",
    "if (!ev.ctrlKey && !ev.metaKey && (stage.hasAttribute('data-flow-tour') || (z === 1 && !tx && !ty))) return;");
  change('stage.style.minHeight = `${panel.offsetHeight + 32}px`;',
    "panel.classList.toggle('flow-route', !!journey);\n    stage.style.minHeight = journey ? '' : `${panel.offsetHeight + 32}px`;");
  change(`const docked = panel && !panel.hidden && stage.clientWidth > 760;
    const left = docked ? panel.offsetLeft + panel.offsetWidth + 16 : 16;
    const right = stage.clientWidth - 16, top = 16, bottom = stage.clientHeight - 16;`,
    `const strip = journey && getComputedStyle(panel).getPropertyValue('--flow-strip') === '1';
    const docked = panel && !panel.hidden && (journey ? !strip : stage.clientWidth > 760);
    const left = docked ? panel.offsetLeft + panel.offsetWidth + 16 : 16;
    const top = strip ? panel.offsetTop + panel.offsetHeight + 10 : 16;
    const right = stage.clientWidth - 16, bottom = stage.clientHeight - 16;`);

  if (ko) {
    const text = [
      ["Route journey${r.directed ? '' : ' · ignoring direction'}",
        "경로 안내${r.directed ? '' : ' · 방향 무관'}"],
      ['<button class="sc-p-x" data-act="close" aria-label="Close">×</button>\n        <h3>${esc(label(a))}',
        '<button class="sc-p-x" data-act="close" aria-label="경로 닫기">×</button>\n        <h3>${esc(label(a))}'],
      ["${r.ids.length} stops · ${r.edges.length} hop${r.edges.length === 1 ? '' : 's'}",
        "${r.ids.length}단계 · 연결 ${r.edges.length}개"],
      ['class="is-primary">▶ Play</button>', 'class="is-primary">▶ 재생</button>'],
      ['aria-label="Previous stop"', 'aria-label="이전 단계"'],
      ['aria-label="Next stop"', 'aria-label="다음 단계"'],
      ['data-act="overview">Overview</button>', 'data-act="overview">전체 경로</button>'],
      ["'via ' + (EDGE_NAMES[r.edges[i - 1].kind] || 'flow').toLowerCase()",
        "({ primary: '주 경로', async: '비동기', return: '회신' }[r.edges[i - 1].kind] || '연결')"],
      ['<small>start</small>', '<small>시작</small>'],
      ["journey.playing ? '❚❚ Pause' : index >= ids.length - 1 ? '↻ Replay' : '▶ Play'",
        "journey.playing ? '❚❚ 일시정지' : index >= ids.length - 1 ? '↻ 다시 재생' : '▶ 재생'"],
      ["Route: ${journey.ids.map(label).join(' → ')}. Press Play or → to walk it.",
        "${journey.ids.map(label).join(' → ')}. 재생 또는 오른쪽 방향키로 경로를 따라가세요."],
      ["Stop ${j + 1} of ${journey.ids.length}: ${label(journey.ids[j])}${via}.",
        "${journey.ids.length}단계 중 ${j + 1}번째 · ${label(journey.ids[j])}${via}"],
      ["journey.edges[j - 1].label || 'next hop'", "journey.edges[j - 1].label || '다음 단계'"],
      ["Journey complete: ${journey.ids.map(label).join(' → ')}.",
        "경로 안내 완료 · ${journey.ids.map(label).join(' → ')}"],
      ['No route from ${label(a)} to ${label(b)}.', '${label(a)}에서 ${label(b)}까지 연결된 경로가 없습니다.'],
      ['Path: click the start node.', '출발 지점을 선택하세요.'],
      ['Path from ${label(id)}: now click the end node.', '출발 지점은 ${label(id)}입니다. 도착 지점을 선택하세요.'],
    ];
    for (const [en, translation] of text) change(en, translation);
  }

  insert('tetrapod-flow-style', '@media print{.sc-bar,.sc-status,.sc-grip{display:none}body{padding:0}}', styles);
  insert('tetrapod-flow-script', '  window.SeeCode = { replay, setLive,', [
    showRouteStop.toString(), fitEmbeddedFlow.toString(), flowTour.toString(),
    'fitEmbeddedFlow();', 'flowTour(...' + JSON.stringify(endpoints) + ');',
  ].join('\n\n'));
  return source;
}

for (const [id, endpoints] of Object.entries(routes)) {
  for (const lang of ['en', 'ko']) {
    const file = resolve(output, id + '-flow-' + lang + '.html');
    const original = await readFile(file, 'utf8');
    const updated = customize(original, endpoints, lang === 'ko');
    if (updated !== original) await writeFile(file, updated);
  }
}
