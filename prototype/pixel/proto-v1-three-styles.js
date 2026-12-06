// PROTOTYPE, wipe me.
// Question: which drawing style should Pixel (the owner's grey tabby) use: flat vector, single line, or ASCII?
// Three variants on a copy of the real About page, switchable via ?variant=A|B|C (← / → keys).
// Pixel sits in the real sidebar foot (above the socials) and on the mobile top bar's bottom line.

// ---------- Shared SVG geometry (variants A and B) ----------
const SVG = `<svg viewBox="0 0 120 62" width="120" height="62" focusable="false">
<g class="curl">
<g class="body"><path class="fur" d="M38 58C34 40 50 24 74 24C98 24 112 38 112 50C112 56 108 58 102 58Z"/>
<path class="stripe" d="M60 28C58 35 60 43 64 50M72 25C70 33 72 42 76 51M84 26C82 34 84 44 88 51M96 31C94 38 96 46 99 53"/></g>
<g class="tail"><path class="tail-fur" d="M108 56C110 61 90 61 70 60C62 59.6 58 59.4 56 59"/><path class="tail-in" d="M108 56C110 61 90 61 70 60C62 59.6 58 59.4 56 59"/><path class="tail-rings" d="M108 56C110 61 90 61 70 60C62 59.6 58 59.4 56 59"/>
<g class="tipg"><path class="tail-tip" d="M56 59C50 58.6 46 58 43 55.5"/></g></g>
<path class="white chest" d="M30 58C32 50 44 48 50 58Z"/>
<g class="head"><path class="fur ear" d="M18 38L19 22L29 32Z"/><path class="fur ear ear-r" d="M33 31L43 19L45 35Z"/>
<ellipse class="fur" cx="31" cy="43" rx="15" ry="12.5"/>
<path class="stripe thin" d="M26 33l1 4M31 32v4.5M36 33l-1 4M17 45h4M17.5 48h3.5M41 45h4.5M41.5 48h4"/>
<path class="lid" d="M21 43q3 2.2 6 0M35 43q3 2.2 6 0"/>
<g class="open"><ellipse class="eye" cx="24" cy="42.6" rx="3.2" ry="2.6"/><ellipse class="eye" cx="38" cy="42.6" rx="3.2" ry="2.6"/><ellipse class="pupil" cx="24" cy="42.6" rx=".9" ry="2.2"/><ellipse class="pupil" cx="38" cy="42.6" rx=".9" ry="2.2"/></g>
<path class="nose" d="M29.5 47h4l-2 2.4Z"/></g>
<ellipse class="fur paw" cx="23" cy="58" rx="6" ry="3"/><ellipse class="fur paw" cx="36" cy="58.2" rx="6" ry="3"/>
<ellipse class="white toe" cx="18.6" cy="58.3" rx="2.6" ry="2"/><ellipse class="white toe" cx="31.6" cy="58.5" rx="2.6" ry="2"/>
</g>
<g class="stand">
<g class="s-tail"><path class="tail-fur" d="M33 34C22 33 14 24 17 12"/><path class="tail-in" d="M33 34C22 33 14 24 17 12"/><path class="tail-rings" d="M33 34C22 33 14 24 17 12"/><path class="tail-tip" d="M17 12C18 7 21 4 24 3.5"/></g>
<g class="leg l1"><rect class="fur" x="34" y="40" width="5.5" height="18" rx="2.5"/></g><g class="leg l2"><rect class="fur" x="42" y="40" width="5.5" height="18" rx="2.5"/></g>
<g class="leg l3"><rect class="fur" x="72" y="40" width="5.5" height="18" rx="2.5"/><rect class="white" x="72" y="54.5" width="5.5" height="3.5" rx="1.6"/></g>
<g class="leg l4"><rect class="fur" x="80" y="40" width="5.5" height="18" rx="2.5"/><rect class="white" x="80" y="54.5" width="5.5" height="3.5" rx="1.6"/></g>
<path class="fur" d="M30 37C30 27 44 25 58 25C74 25 86 28 86 37C86 45 76 48 58 48C42 48 30 45 30 37Z"/>
<path class="stripe" d="M38 28C37 33 38 39 40 44M47 26C46 32 47 39 49 46M57 25C56 32 57 39 59 47M67 25.5C66 32 67 39 69 46.5"/>
<g class="s-head"><path class="white" d="M80 32C80 42 88 46 93 40Z"/><path class="fur ear" d="M85 21L87 8L95 18Z"/><path class="fur ear" d="M96 18L103 8L104 23Z"/>
<ellipse class="fur" cx="95" cy="28" rx="11" ry="10"/>
<path class="stripe thin" d="M91 20l1 3.5M95 19v4M99 20l-1 3.5M85.5 30h4"/>
<ellipse class="eye" cx="92.5" cy="27" rx="2.4" ry="2.1"/><ellipse class="eye" cx="100.5" cy="27" rx="2.4" ry="2.1"/><ellipse class="pupil" cx="92.5" cy="27" rx=".7" ry="1.8"/><ellipse class="pupil" cx="100.5" cy="27" rx=".7" ry="1.8"/>
<path class="nose" d="M103 31.5h3l-1.5 2Z"/></g>
</g></svg>`;

// Motion shared by A and B: all CSS keyframes, JS only sets data-state.
const SVG_MOTION = `
.px svg{display:block;overflow:visible}
.px *{transform-box:fill-box}
.px .stand{display:none}
.px[data-state=walk] .curl,.px[data-state=bite] .curl{display:none}
.px[data-state=walk] .stand,.px[data-state=bite] .stand{display:inline}
.px .body{transform-origin:50% 100%;animation:px-breathe 4.2s ease-in-out infinite}
@keyframes px-breathe{50%{transform:scaleY(1.045)}}
.px .ear-r{transform-origin:20% 100%}
.px[data-state=asleep] .ear-r{animation:px-ear 9s infinite}
@keyframes px-ear{0%,92%,96%,100%{transform:none}94%{transform:rotate(-16deg)}97.5%{transform:rotate(-10deg)}}
.px .tipg{transform-origin:100% 100%}
.px .head{transform-origin:70% 100%}
.px .open{transform-origin:50% 50%;transform:scaleY(0);transition:transform .45s}
.px:hover .ear-r,.px[data-state=hover] .ear-r{animation:px-ear1 .45s 2}
@keyframes px-ear1{45%{transform:rotate(-16deg)}}
.px:hover .tipg,.px[data-state=hover] .tipg{animation:px-flick .7s ease-in-out}
@keyframes px-flick{30%{transform:rotate(22deg)}60%{transform:rotate(-9deg)}}
.px:hover .open,.px[data-state=hover] .open{transform:scaleY(.32)}
.px[data-state=wake] .open{animation:px-wake 4.6s ease-in-out forwards}
@keyframes px-wake{0%{transform:scaleY(0)}8%,24%{transform:scaleY(1)}34%{transform:scaleY(.08)}42%,58%{transform:scaleY(1)}68%{transform:scaleY(.08)}76%,88%{transform:scaleY(1)}100%{transform:scaleY(0)}}
.px[data-state=wake] .head{animation:px-lift 4.6s ease-in-out}
@keyframes px-lift{8%,88%{transform:translateY(-3px) rotate(-5deg)}}
.px[data-state=greet] .tipg{animation:px-flick .9s ease-in-out .1s}
.px[data-state=greet] .open{animation:px-greet 2.8s ease-in-out .6s}
@keyframes px-greet{0%,100%{transform:scaleY(0)}25%,42%{transform:scaleY(.5)}72%{transform:scaleY(.04)}84%{transform:scaleY(.35)}}
.px[data-side=right]{transform:translateX(78px) scaleX(-1)}
.px[data-state=walk]{animation:px-walk-r 4.2s ease-in-out forwards}
.px[data-state=walk][data-side=right]{animation-name:px-walk-l}
@keyframes px-walk-r{from{transform:none}to{transform:translateX(78px)}}
@keyframes px-walk-l{from{transform:translateX(78px) scaleX(-1)}to{transform:scaleX(-1)}}
.px .leg{transform-origin:50% 0}
.px[data-state=walk] .l1,.px[data-state=walk] .l4{animation:px-step .45s ease-in-out infinite alternate}
.px[data-state=walk] .l2,.px[data-state=walk] .l3{animation:px-step .45s ease-in-out infinite alternate-reverse}
@keyframes px-step{from{transform:rotate(16deg)}to{transform:rotate(-16deg)}}
.px[data-state=bite]{animation:px-bite-move 2.4s ease-in-out forwards}
@keyframes px-bite-move{0%,100%{transform:none}15%,85%{transform:translateX(34px)}}
.px[data-state=bite][data-side=right]{animation-name:px-bite-move-l}
@keyframes px-bite-move-l{0%,100%{transform:translateX(78px) scaleX(-1)}15%,85%{transform:translateX(26px) scaleX(-1)}}
.px .s-head{transform-origin:0 85%}
.px[data-state=bite] .s-head{animation:px-bite 2.4s ease-in-out}
@keyframes px-bite{0%,18%{transform:none}34%,42%{transform:rotate(32deg) translate(-1px,6px)}48%{transform:rotate(22deg) translate(-1px,4px)}54%,60%{transform:rotate(32deg) translate(-1px,6px)}80%,100%{transform:none}}
`;

const A_CSS =
  `
.px{--fur:var(--muted);--stripe:color-mix(in oklab,var(--muted) 48%,#000);--white:color-mix(in oklab,var(--muted) 18%,#fff);--nose:color-mix(in oklab,#e8a3a0 82%,var(--muted));--eye:#a7bd6e}
html[data-eyes=accent] .px{--eye:var(--accent)}
.px .fur{fill:var(--fur)}.px .white{fill:var(--white)}.px .nose{fill:var(--nose)}
.px .stripe{fill:none;stroke:var(--stripe);stroke-width:2.6;stroke-linecap:round}.px .thin{stroke-width:1.3}
.px .lid{fill:none;stroke:var(--stripe);stroke-width:1.3;stroke-linecap:round}
.px .eye{fill:var(--eye)}.px .pupil{fill:#16171a}
.px .tail-fur{fill:none;stroke:var(--fur);stroke-width:6;stroke-linecap:round}.px .tail-in{display:none}
.px .tail-rings{fill:none;stroke:var(--stripe);stroke-width:6;stroke-dasharray:3 5}
.px .tail-tip{fill:none;stroke:var(--stripe);stroke-width:6;stroke-linecap:round}
` + SVG_MOTION;

const B_CSS =
  `
.px{--ink:var(--muted);--eye:#a7bd6e}
html[data-eyes=accent] .px{--eye:var(--accent)}
.px .fur,.px .white{fill:var(--bg);stroke:var(--ink);stroke-width:1.25;stroke-linejoin:round}
.px .chest{display:none}
.px .nose{fill:color-mix(in oklab,#e8a3a0 82%,var(--ink))}
.px .stripe{fill:none;stroke:var(--ink);stroke-width:1.1;stroke-linecap:round}
.px .lid{fill:none;stroke:var(--ink);stroke-width:1.2;stroke-linecap:round}
.px .eye{fill:var(--eye)}.px .pupil{fill:var(--bg)}
.px .tail-fur{fill:none;stroke:var(--ink);stroke-width:7.2;stroke-linecap:round}
.px .tail-in{fill:none;stroke:var(--bg);stroke-width:4.8;stroke-linecap:round}
.px .tail-rings{fill:none;stroke:var(--ink);stroke-width:4.8;stroke-dasharray:1.1 4.9}
.px .tail-tip{fill:none;stroke:var(--ink);stroke-width:7.2;stroke-linecap:round}
` + SVG_MOTION;

// ---------- ASCII (variant C): frames live in CSS `content`, so the page gains no text ----------
const F = {
  sleep: String.raw`
  /\M/\ ,------.
 ( -.- )        \
  (")(")#=~=~=~='`,
  hover: String.raw`
  /\M/| ,------.
 ( -.o )        \
  (")(")'=~=~=~='`,
  wake: String.raw`
  /\M/\ ,------.
 ( o.o )        \
  (")(")#=~=~=~='`,
  walk1: String.raw`
 #           /\M/\
  \=~=,-----( o.o )
      |      )_"_(
      /\ /\  /\ /\
`,
  walk2: String.raw`
 #           /\M/\
  \=~=,-----( o.o )
      |      )_"_(
      |\ |\  |\ |\
`,
  bite: String.raw`
 #
  \=~=,-----.
      |      \ /\M/\
      /\ /\   ( >.< )`,
};
const cssStr = (s) =>
  '"' +
  s
    .replace(/^\n|\n$/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\A ') +
  '"';
const C_MARKUP = Object.keys(F)
  .map((k) => `<i class="f ${k}"></i>`)
  .join('');
const C_CSS = `
.px{width:140px;height:58px}
.px .f{position:absolute;left:0;bottom:0;font:12px/1.18 'JetBrains Mono',ui-monospace,monospace;font-style:normal;white-space:pre;color:var(--muted);visibility:hidden}
${Object.entries(F)
  .map(([k, s]) => `.px .${k}::before{content:${cssStr(s)}}`)
  .join('\n')}
.px .sleep{visibility:visible}
.px:hover .sleep,.px[data-state=hover] .sleep,.px[data-state=walk] .sleep,.px[data-state=bite] .sleep{visibility:hidden}
.px:hover .hover,.px[data-state=hover] .hover{visibility:visible}
.px[data-state=wake] .wake{animation:px-a-on 4.6s steps(1) forwards}
.px[data-state=wake] .sleep{animation:px-a-off 4.6s steps(1) forwards}
@keyframes px-a-on{0%{visibility:hidden}8%{visibility:visible}30%{visibility:hidden}40%{visibility:visible}62%{visibility:hidden}72%{visibility:visible}90%,100%{visibility:hidden}}
@keyframes px-a-off{0%{visibility:visible}8%{visibility:hidden}30%{visibility:visible}40%{visibility:hidden}62%{visibility:visible}72%{visibility:hidden}90%,100%{visibility:visible}}
.px[data-state=greet] .hover{animation:px-a-greet 2.6s steps(1)}
.px[data-state=greet] .sleep{animation:px-a-greet-off 2.6s steps(1)}
@keyframes px-a-greet{0%{visibility:hidden}25%{visibility:visible}70%,100%{visibility:hidden}}
@keyframes px-a-greet-off{0%{visibility:visible}25%{visibility:hidden}70%,100%{visibility:visible}}
.px[data-state=walk]{animation:px-walk 6.4s ease-in-out forwards}
@keyframes px-walk{0%{transform:none}42%{transform:translateX(64px)}50%{transform:translateX(64px) scaleX(-1)}92%{transform:scaleX(-1)}100%{transform:none}}
.px[data-state=walk] .walk1{animation:px-a-step .5s steps(1) infinite}
.px[data-state=walk] .walk2{animation:px-a-step .5s steps(1) infinite reverse}
@keyframes px-a-step{0%{visibility:visible}50%{visibility:hidden}}
.px[data-state=bite] .bite{visibility:visible}
.px[data-state=bite]{animation:px-bite-move 2.4s ease-in-out forwards}
@keyframes px-bite-move{0%,100%{transform:none}15%,85%{transform:translateX(30px)}}
`;

const VARIANTS = {
  A: {
    name: 'Flat vector',
    cls: 'flat',
    markup: SVG,
    css: A_CSS,
    notes: [
      'Fill colours from tokens: fur = --muted, stripes/white derived with color-mix.',
      'Off-token: pink nose, green eyes (toggle to --accent).',
      'Markers: ringed tail + dark tip, forehead M, white chest + toes, pink nose.',
    ],
  },
  B: {
    name: 'Single line',
    cls: 'line',
    markup: SVG,
    css: B_CSS,
    notes: [
      'One ink colour (--muted) on --bg; only the tail tip is filled.',
      'Same geometry as A, restyled: white chest is lost, toes become outlines.',
      'Off-token: pink nose, eyes (when open).',
    ],
  },
  C: {
    name: 'ASCII (CSS content)',
    cls: 'ascii',
    markup: C_MARKUP,
    css: C_CSS,
    notes: [
      'Frames live in CSS content: no text in the DOM (copy/paste, checks unaffected).',
      'Monochrome (--muted): no pink nose, eye colour or white chest. Markers: M, (") toes, =~= tail, # tip.',
      'No breathing; walking back mirrors the glyphs.',
    ],
  },
};
const KEYS = Object.keys(VARIANTS);

// ---------- Prototype chrome ----------
const CHROME = `
html[data-theme=dark]{--bg:#0c0d0f;--surface:#14161a;--line:#26292f;--fg:#d4d4d8;--muted:#8b8b94;--strong:#f4f4f5;--accent:#f5b83d;color-scheme:dark}
html[data-theme=light]{--bg:#f6f6f3;--surface:#fff;--line:#dcdcd6;--fg:#3f3f46;--muted:#5c5c66;--strong:#18181b;--accent:#9a5b00;color-scheme:light}
.pixel-slot{display:block;position:relative;height:64px}
summary{position:relative}
.pixel-slot--mobile{position:absolute;left:46%;bottom:0;width:64px;height:31px}
.pixel-slot .px{position:absolute;left:0;bottom:0;width:120px;height:62px}
.pixel-slot--mobile .px{transform-origin:left bottom;scale:.5}
.pixel-slot--mobile .px[data-state=walk],.pixel-slot--mobile .px[data-state=bite]{animation:none}
@media print{.pixel-slot{display:none}}
@media (prefers-reduced-motion:reduce){.px,.px *{animation:none!important;transition:none!important}}
html[data-rm] .px,html[data-rm] .px *{animation:none!important;transition:none!important}
.px-bitten{display:inline-block;animation:px-wobble .55s ease-in-out}
@keyframes px-wobble{25%{transform:rotate(-5deg)}50%{transform:rotate(3deg)}75%{transform:rotate(-1deg)}}
.px-drop{display:inline-block;animation:px-drop 1.2s ease-in forwards}
@keyframes px-drop{25%,75%{transform:translateY(5px) rotate(30deg)}100%{transform:none}}
#proto-bar,#proto-panel{all:initial;position:fixed;z-index:99;font:12px/1.4 system-ui,sans-serif;color:#fff;background:#7c1fa3;box-shadow:0 4px 18px rgba(0,0,0,.35)}
#proto-bar{left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;padding:6px 10px;border-radius:999px}
#proto-panel{right:12px;bottom:62px;width:232px;padding:10px;border-radius:10px}
#proto-bar button,#proto-panel button{all:unset;cursor:pointer;padding:3px 8px;border-radius:6px;background:rgba(255,255,255,.16);margin:2px}
#proto-bar button:hover,#proto-panel button:hover{background:rgba(255,255,255,.3)}
#proto-panel b{display:block;margin:6px 0 2px}
#proto-panel ul{margin:4px 0 0;padding-left:16px}
#proto-panel .size{font-family:ui-monospace,monospace}
#proto-panel[data-min] .body{display:none}
`;

const root = document.documentElement;
root.dataset.theme = 'dark';
root.dataset.eyes = 'accent'; // chosen: amber eyes, matching the theme
const style = document.createElement('style');
document.head.append(style);
const chrome = document.createElement('style');
chrome.textContent = CHROME;
document.head.append(chrome);

const desk = document.getElementById('pixel-desk');
const mobile = document.getElementById('pixel-mobile');
let key = new URLSearchParams(location.search).get('variant');
if (!VARIANTS[key]) key = 'A';

const bytes = (s) => new Blob([s]).size;
const DUR = { hover: 1300, wake: 4700, walk: 4250, bite: 2500, greet: 3500 };
const timers = new Map();

function pxs() {
  return [...document.querySelectorAll('.pixel-slot .px')];
}
function setState(state, { desktopOnly = false } = {}) {
  if (root.dataset.rm !== undefined || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const el of pxs()) {
    const isMobile = el.parentElement === mobile;
    if (isMobile && (desktopOnly || state === 'walk' || state === 'bite')) continue;
    el.dataset.state = 'asleep';
    void el.offsetWidth; // restart CSS animations
    el.dataset.state = state;
    clearTimeout(timers.get(el));
    timers.set(
      el,
      setTimeout(() => {
        // A walk ends at the other end of the sidebar: he lies down there, facing the way he came.
        if (state === 'walk' && el.parentElement !== mobile) el.dataset.side = el.dataset.side === 'right' ? 'left' : 'right';
        el.dataset.state = 'asleep';
      }, DUR[state]),
    );
  }
  if (state === 'bite') setTimeout(biteWord, 900);
}

// Bite: wobble the social word under his head and drop one letter; the text itself never changes.
function biteWord() {
  const head = document.querySelector('#pixel-desk .s-head ellipse').getBoundingClientRect();
  const headX = head.x + head.width / 2;
  const words = [...document.querySelectorAll('aside [data-social] :is(a, [data-placeholder])')].filter((el) => !el.children.length);
  const distance = (el) => Math.abs(el.getBoundingClientRect().x + el.getBoundingClientRect().width / 2 - headX);
  const target = words.sort((a, b) => distance(a) - distance(b))[0];
  if (!target) return;
  const original = target.innerHTML;
  const text = target.textContent;
  const drop = Math.min(2, text.length - 1);
  target.innerHTML = [...text].map((c, i) => (i === drop ? `<span class="px-drop">${c}</span>` : c)).join('');
  target.classList.add('px-bitten');
  setTimeout(() => {
    target.classList.remove('px-bitten');
    target.innerHTML = original;
  }, 1300);
}

let clicks = [];
function onClick(e) {
  const isMobile = e.currentTarget.parentElement === mobile;
  if (isMobile) e.preventDefault(); // don't toggle the menu when tapping the cat
  const now = Date.now();
  clicks = clicks.filter((t) => now - t < 2000).concat(now);
  if (!isMobile && clicks.length >= 3) {
    clicks = [];
    setState('walk');
  } else setState('wake');
}

function render() {
  const v = VARIANTS[key];
  style.textContent = v.css;
  for (const slot of [desk, mobile]) {
    slot.innerHTML = `<div class="px ${v.cls}" data-state="asleep">${v.markup}</div>`;
    slot.firstChild.addEventListener('click', onClick);
  }
  bar.querySelector('.label').textContent = `${key} · ${v.name}`;
  const m = bytes(v.markup);
  const c = bytes(v.css);
  panel.querySelector('.size').textContent = `drawing ${m} B · CSS ${c} B${m > 4096 ? ' ⚠ > 4 KB' : ''}`;
  panel.querySelector('ul').innerHTML = v.notes.map((n) => `<li>${n}</li>`).join('');
  panel.querySelector('[data-eyes-btn]').style.display = key === 'C' ? 'none' : '';
}

function go(delta) {
  key = KEYS[(KEYS.indexOf(key) + delta + KEYS.length) % KEYS.length];
  const url = new URL(location.href);
  url.searchParams.set('variant', key);
  history.replaceState(null, '', url);
  render();
}

const bar = document.createElement('div');
bar.id = 'proto-bar';
bar.innerHTML = `<button data-go="-1">‹</button><span class="label"></span><button data-go="1">›</button>`;
bar.addEventListener('click', (e) => e.target.dataset.go && go(Number(e.target.dataset.go)));

const panel = document.createElement('div');
panel.id = 'proto-panel';
panel.innerHTML = `<button data-min-btn>PROTOTYPE · Pixel ▾</button><div class="body">
<b>Play a state</b>
<button data-s="greet">greeting</button><button data-s="hover">hover</button><button data-s="wake">wake + blink</button><button data-s="walk">walk</button><button data-s="bite">bite</button>
<b>Toggles</b>
<button data-theme-btn>theme</button><button data-eyes-btn>eyes: amber (--accent)</button><button data-rm-btn>reduced motion: off</button><button data-auto-btn>auto (10× fast): off</button>
<b>Size</b><div class="size"></div>
<b>Notes</b><ul></ul>
<div style="margin-top:6px;opacity:.8">Hover him · click = wake · 3 quick clicks = walk off · ← → switch</div></div>`;
panel.addEventListener('click', (e) => {
  const t = e.target;
  if (t.dataset.s) setState(t.dataset.s);
  if (t.hasAttribute('data-min-btn')) panel.toggleAttribute('data-min');
  if (t.hasAttribute('data-theme-btn')) root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  if (t.hasAttribute('data-eyes-btn')) {
    root.toggleAttribute('data-eyes');
    if (root.hasAttribute('data-eyes')) root.dataset.eyes = 'accent';
    t.textContent = `eyes: ${root.dataset.eyes ? 'amber (--accent)' : 'green'}`;
  }
  if (t.hasAttribute('data-rm-btn')) {
    root.toggleAttribute('data-rm');
    for (const el of pxs()) el.dataset.state = 'asleep';
    t.textContent = `reduced motion: ${root.hasAttribute('data-rm') ? 'on' : 'off'}`;
  }
  if (t.hasAttribute('data-auto-btn')) {
    auto = !auto;
    t.textContent = `auto (10× fast): ${auto ? 'on' : 'off'}`;
    if (auto) scheduleAuto();
  }
});

// Auto: the real rhythm compressed 10× (moves every 3–9 s instead of 30–90 s, one bite after 2 s idle instead of 20 s).
let auto = false;
let bitten = false;
function scheduleAuto() {
  if (!auto) return;
  setTimeout(
    () => {
      if (!auto) return;
      if (!bitten) {
        bitten = true;
        setState('bite');
      } else setState(Math.random() < 0.6 ? 'walk' : 'greet');
      scheduleAuto();
    },
    bitten ? 3000 + Math.random() * 6000 : 2000,
  );
}

addEventListener('keydown', (e) => {
  if (e.target.closest('input,textarea,[contenteditable]')) return;
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'ArrowRight') go(1);
});

document.body.append(bar, panel);
render();
setTimeout(() => setState('greet'), 1500);
