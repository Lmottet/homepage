// PROTOTYPE, wipe me.
// Round 1 (three styles, side by side) is kept in proto-v1-three-styles.js. The owner picked A (flat vector), amber eyes.
// Round 2: standing pose redrawn with the lying pose's head and details.
// Round 3 (this file): "movement still robotic; proportions change; eyes a little bigger; cosier / cuter".
// - Walk: lateral-sequence gait (hind, fore, other hind, other fore), two-segment legs (paws lift and fold in the swing),
//   stance at ground speed (no skating), body bob and rock, head nod lagging the body, tail sway with a lagging tip,
//   springy rise and soft settle, a blink now and then. Slower: 78px in 5s.
// - Proportions: one slightly bigger head (rounder, cheek fluff, softer ears with pink insides, small mouth) in both
//   poses; the standing body is rounder and chunkier with shorter legs, so he no longer shrinks when he gets up.
// - Eyes: bigger, lower on the face, rounder pupils, a glint.
// - Fur: neutral site grey (--muted) or a warmer grey mixed from it (closer to Pixel's brown-grey), toggle in the panel.
// He never flips mid-walk: the lying pose is mirrored by data-side, the standing pose by data-dir, each changing only
// while its pose is invisible.

const r1 = (n) => Math.round(n * 10) / 10;

const HEAD = (eyes) =>
  `<path class="fur" d="M-15.5-3L-14.6-19.4Q-14-22-11.8-20.4L-4.5-12.5Z"/><path class="fur ear-r" d="M4.5-12.5L11.8-20.4Q14-22 14.6-19.4L15.5-3Z"/>` +
  `<path class="inner" d="M-13.3-6.5L-12.8-16.8L-7.8-12.6ZM7.8-12.6L12.8-16.8L13.3-6.5Z"/>` +
  `<path class="fur" d="M-16.5 2C-16.5-8.5-9-13.5 0-13.5S16.5-8.5 16.5 2L17.6 6.2L15.2 8.2C12.5 11.6 6 13.5 0 13.5S-12.5 11.6-15.2 8.2L-17.6 6.2Z"/>` +
  `<path class="stripe thin" d="M-4-11.2l1 4.2M0-12.2v4.6M4-11.2l-1 4.2M-16.8 2.6h4.6M-16.2 5.6h3.8M12.2 2.6h4.6M12.4 5.6h3.8"/>` +
  `<ellipse class="muzzle" cx="-2.9" cy="8.6" rx="3.7" ry="3.2"/><ellipse class="muzzle" cx="2.9" cy="8.6" rx="3.7" ry="3.2"/>` +
  eyes +
  `<path class="nose" d="M-2 5.4h4L0 7.6Z"/><path class="mouth" d="M0 7.6v1M-2.4 9.3q1.2 1.1 2.4-.5q1.2 1.6 2.4.5"/>`;

const EYE = (dx) =>
  `<ellipse class="eye" cx="-6.6" cy="1.6" rx="3.8" ry="3.9"/><ellipse class="eye" cx="6.6" cy="1.6" rx="3.8" ry="3.9"/>` +
  `<ellipse class="pupil" cx="${r1(-6.6 + dx)}" cy="1.8" rx="1.6" ry="3"/><ellipse class="pupil" cx="${r1(6.6 + dx)}" cy="1.8" rx="1.6" ry="3"/>` +
  `<circle class="glint" cx="${r1(-5.4 + dx)}" cy="-.3" r="1"/><circle class="glint" cx="${r1(7.8 + dx)}" cy="-.3" r="1"/>`;
const EYES_CURL = `<path class="lid" d="M-10.4 2q3.8 2.8 7.6 0M2.8 2q3.8 2.8 7.6 0"/><g class="open">${EYE(0)}</g>`;
const EYES_STAND = `<g class="eyes">${EYE(0.6)}</g>`; // pupils a little toward where he goes

// A two-segment leg: the group turns at the hip, the shin turns at the knee (or wrist) and carries the paw.
const LEG = (cls, far, [hx, hy], [kx, ky], [px, py], toes) => {
  const stroke = far ? 'lg far' : 'lg';
  return (
    `<g class="leg ${cls}"><path class="${stroke}" d="M${hx} ${hy}L${kx} ${ky}"/><g class="shin"><path class="${stroke}" d="M${kx} ${ky}L${px} ${py}"/>` +
    `<ellipse class="${far ? 'far' : 'fur'}" cx="${r1(px + 1.3)}" cy="58.8" rx="4.6" ry="2.5"/>` +
    (toes ? `<ellipse class="white${far ? ' far' : ''}" cx="${r1(px + 3.6)}" cy="59.1" rx="2.4" ry="1.9"/>` : '') +
    `</g></g>`
  );
};

const CURL = `<g class="curl"><g class="c-flip">
<g class="body"><path class="fur" d="M40 58.5C36 39.5 52 23.5 74 23.5C96 23.5 110 37 110 50.5C110 56 106 58.5 100 58.5Z"/>
<path class="stripe" d="M61 27.5C59 35 61 43 65 50.5M72.5 25C70.5 32.5 72.5 42 76.5 51M84 26.2C82 33.5 84 43.5 88 51M95.5 30.5C93.5 37.5 95.5 45.5 98.5 52.5"/></g>
<g class="tail"><path class="tail-fur" d="M106 56.5C110 61.5 90 61.5 70 60.5C62 60.1 58 59.9 56 59.5"/><path class="tail-rings" d="M106 56.5C110 61.5 90 61.5 70 60.5C62 60.1 58 59.9 56 59.5"/>
<g class="tipg"><path class="tail-tip" d="M56 59.5C50 59.1 46.5 58.5 43.5 56"/></g></g>
<path class="white" d="M33 58.5C35 51 45 49.5 51 58.5Z"/>
<g transform="translate(31 42)"><g class="head">${HEAD(EYES_CURL)}</g></g>
<ellipse class="fur" cx="23" cy="58.2" rx="6.4" ry="3.3"/><ellipse class="fur" cx="37" cy="58.4" rx="6.4" ry="3.3"/>
<ellipse class="white" cx="18.4" cy="58.6" rx="2.8" ry="2.2"/><ellipse class="white" cx="32.4" cy="58.8" rx="2.8" ry="2.2"/>
</g></g>`;

const STAND = `<g class="stand"><g class="s-flip">
${LEG('lfb', true, [43.5, 43], [42, 51], [43.5, 57.5])}${LEG('lff', true, [73.5, 42], [74, 51], [74.5, 57.5], true)}
${LEG('lnb', false, [38.5, 43], [37, 51], [38.5, 57.5])}${LEG('lnf', false, [78.5, 42], [79, 51], [79.5, 57.5], true)}
<g class="bob">
<g class="s-tail"><path class="tail-fur" d="M34 30C25 28.5 18.5 21 19 12.5C19.3 8.5 20.8 6 23 4.6"/><path class="tail-rings" d="M34 30C25 28.5 18.5 21 19 12.5C19.3 8.5 20.8 6 23 4.6"/><g class="s-tip"><path class="tail-tip" d="M23 4.6C25 3.3 27.5 3.3 29.3 4.4"/></g></g>
<path class="fur" d="M34 27.5C41 21.5 57 20.5 69 22.5C79 24 86.5 29 88 35C89.5 41.5 85 47 76 47.5C66 48 50 48.5 41 47.5C33 46.5 28 42.5 28 36.5C28 32.5 30.5 29.5 34 27.5Z"/>
<ellipse class="fur" cx="37.5" cy="41" rx="9.5" ry="8.5"/>
<path class="stripe" d="M45 24.4C47.2 31.5 45.6 39 42.5 45M56 23C58.2 30.5 56.6 38.5 53.5 46.3M66.5 23.5C68.7 30.5 67.2 38 64.5 46.3M77 26.2C78.6 31 77.6 36 75.6 40.5"/>
<path class="white" d="M80 33C80.5 40 83 45.5 85.6 43.6C87.8 41.8 88.6 37.5 87.8 33Z"/>
<g transform="translate(94 23)"><g class="s-head">${HEAD(EYES_STAND)}</g></g>
</g></g></g>`;

const SVG = `<svg viewBox="0 0 120 62" width="120" height="62" focusable="false">${CURL}${STAND}</svg>`;

const CSS = `
.px{--fur:var(--muted);--far:color-mix(in oklab,var(--fur) 80%,#000);--stripe:color-mix(in oklab,var(--fur) 45%,#000);--white:color-mix(in oklab,var(--fur) 14%,#fff);--white-far:color-mix(in oklab,var(--fur) 34%,#fff);--nose:color-mix(in oklab,#e8a3a0 82%,var(--fur));--inner:color-mix(in oklab,#e8a3a0 40%,var(--fur));--eye:var(--accent)}
html[data-fur=warm] .px{--fur:color-mix(in oklab,var(--muted) 72%,#a07a52)}
html[data-theme=light] .px{--stripe:color-mix(in oklab,var(--fur) 62%,#000)}
/* Soft tabby: lighter warm grey in both themes, brown-grey stripes instead of near-black, cream chest, toes and muzzle. */
html[data-fur=soft] .px{--fur:color-mix(in oklab,var(--muted) 45%,#b39d86);--stripe:color-mix(in oklab,var(--fur) 55%,#2e231c);--white:color-mix(in oklab,var(--fur) 10%,#fff8ee);--white-far:color-mix(in oklab,var(--fur) 30%,#fff8ee);--inner:color-mix(in oklab,#eaa59f 60%,var(--fur))}
html[data-theme=light][data-fur=soft] .px{--stripe:color-mix(in oklab,var(--fur) 64%,#2e231c)}
/* Silver tabby, after the photos: light silver-grey (a touch warmer than the site grey), charcoal stripes, bolder dark tail rings, cream toes, chest and muzzle. Same mix in both themes: the token does the theming. */
html[data-fur=silver] .px{--fur:color-mix(in oklab,var(--muted) 55%,#b8b1a7);--stripe:color-mix(in oklab,var(--fur) 36%,#1c1b1a);--white:color-mix(in oklab,var(--fur) 10%,#fbf5ec);--white-far:color-mix(in oklab,var(--fur) 30%,#fbf5ec);--inner:color-mix(in oklab,#e8a3a0 52%,var(--fur))}
html[data-fur=silver] .px .tail-rings{stroke-dasharray:4 3.5}
.px{--muzzle:color-mix(in oklab,var(--fur) 38%,var(--white))}
.px .fur{fill:var(--fur)}.px .far{fill:var(--far)}.px .white{fill:var(--white)}.px .white.far{fill:var(--white-far)}.px .nose{fill:var(--nose)}.px .inner{fill:var(--inner)}.px .muzzle{fill:var(--muzzle)}
.px .stripe{fill:none;stroke:var(--stripe);stroke-width:2.6;stroke-linecap:round}.px .thin{stroke-width:1.3}
.px .lid,.px .mouth{fill:none;stroke:var(--stripe);stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}.px .mouth{stroke-width:.9}
.px .eye{fill:var(--eye)}.px .pupil{fill:#16171a}.px .glint{fill:#fff;opacity:.9}
.px .lg{fill:none;stroke:var(--fur);stroke-width:6.4;stroke-linecap:round}.px .lg.far{stroke:var(--far)}
.px .tail-fur{fill:none;stroke:var(--fur);stroke-width:6.5;stroke-linecap:round}
.px .tail-rings{fill:none;stroke:var(--stripe);stroke-width:6.5;stroke-dasharray:3 5}
.px .tail-tip{fill:none;stroke:var(--stripe);stroke-width:6.5;stroke-linecap:round}
.px svg{display:block;overflow:visible}
.px *{transform-box:fill-box}

/* Where he is (data-side) and which way the standing pose faces (data-dir). */
.px[data-side=right]{transform:translateX(78px)}
.px .c-flip,.px .s-flip{transform-box:view-box;transform-origin:60px 31px}
.px[data-side=right] .c-flip,.px[data-dir=left] .s-flip{transform:scaleX(-1)}

/* Getting up: the curl lifts and fades, the standing pose springs up from the floor. Lying down: the reverse, softly. */
.px .curl{transform-origin:50% 100%;transition:opacity .25s .08s,transform .45s cubic-bezier(.3,.7,.4,1)}
.px .stand{opacity:0;transform:translateY(5px) scaleY(.92);transform-origin:50% 100%;transition:opacity .2s .04s,transform .3s ease-in;pointer-events:none}
.px:is([data-state=walk],[data-state=bite]) .curl{opacity:0;transform:translateY(-2px) scaleY(1.05);transition:opacity .16s,transform .25s ease-out}
.px:is([data-state=walk],[data-state=bite]) .stand{opacity:1;transform:none;transition:opacity .16s,transform .5s cubic-bezier(.34,1.45,.64,1)}

/* Lying: breathing, idle ear twitch and tail-tip twitch (out of step), hover, wake with slow blinks, greeting. */
.px .body{transform-origin:50% 100%;animation:px-breathe 4.2s ease-in-out infinite}
@keyframes px-breathe{50%{transform:scaleY(1.045)}}
.px .ear-r{transform-origin:20% 100%}
.px[data-state=asleep] .ear-r{animation:px-ear 9s ease-out infinite}
@keyframes px-ear{0%,92%,96%,100%{transform:none}93.5%{transform:rotate(-16deg)}97.5%{transform:rotate(-9deg)}}
.px .tipg{transform-origin:100% 100%}
.px[data-state=asleep] .tipg{animation:px-tip-idle 7s ease-in-out 2s infinite}
@keyframes px-tip-idle{0%,86%,100%{transform:none}91%{transform:rotate(16deg)}95%{transform:rotate(-5deg)}}
.px .head{transform-origin:70% 100%}
.px .open{transform-origin:50% 50%;transform:scaleY(0);transition:transform .45s}
.px:hover .ear-r,.px[data-state=hover] .ear-r{animation:px-ear1 .45s ease-out 2}
@keyframes px-ear1{40%{transform:rotate(-16deg)}}
.px:hover .tipg,.px[data-state=hover] .tipg{animation:px-flick .8s ease-in-out}
@keyframes px-flick{35%{transform:rotate(22deg)}65%{transform:rotate(-8deg)}}
.px:hover .open,.px[data-state=hover] .open{transform:scaleY(.32)}
.px[data-state=wake] .open{animation:px-wake 4.6s ease-in-out forwards}
@keyframes px-wake{0%{transform:scaleY(0)}8%,24%{transform:scaleY(1)}34%{transform:scaleY(.08)}42%,58%{transform:scaleY(1)}68%{transform:scaleY(.08)}76%,88%{transform:scaleY(1)}100%{transform:scaleY(0)}}
.px[data-state=wake] .head{animation:px-lift 4.6s ease-in-out}
@keyframes px-lift{10%,86%{transform:translateY(-3px) rotate(-5deg)}}
.px[data-state=greet] .tipg{animation:px-flick .9s ease-in-out .1s}
.px[data-state=greet] .open{animation:px-greet 2.8s ease-in-out .6s}
@keyframes px-greet{0%,100%{transform:scaleY(0)}25%,42%{transform:scaleY(.5)}72%{transform:scaleY(.04)}84%{transform:scaleY(.35)}}

/* Walk. Ground speed 78px/5s = 15.6px/s. Each leg: 60% stance (paw on the floor, moving back at ground speed:
   2 x 15.8px x sin 13deg = 7.1px in .45s), 40% swing (paw lifts and folds, then reaches forward).
   Footfalls: near hind, near fore, far hind, far fore, a quarter cycle apart. */
.px[data-moving]{animation:px-walk-r 5s linear both}
.px[data-moving][data-side=right]{animation-name:px-walk-l}
@keyframes px-walk-r{to{transform:translateX(78px)}}
@keyframes px-walk-l{from{transform:translateX(78px)}to{transform:none}}
.px .leg,.px .shin{transform-box:view-box}
.px .lfb{transform-origin:43.5px 43px}.px .lfb .shin{transform-origin:42px 51px}
.px .lff{transform-origin:73.5px 42px}.px .lff .shin{transform-origin:74px 51px}
.px .lnb{transform-origin:38.5px 43px}.px .lnb .shin{transform-origin:37px 51px}
.px .lnf{transform-origin:78.5px 42px}.px .lnf .shin{transform-origin:79px 51px}
.px[data-state=walk] .leg{animation:px-hip .75s infinite paused}
.px[data-state=walk] .shin{animation:px-knee .75s infinite paused}
.px[data-state=walk] :is(.lnf,.lnf .shin){animation-delay:-.5625s}
.px[data-state=walk] :is(.lfb,.lfb .shin){animation-delay:-.375s}
.px[data-state=walk] :is(.lff,.lff .shin){animation-delay:-.1875s}
.px[data-moving] :is(.leg,.shin){animation-play-state:running}
@keyframes px-hip{0%{transform:rotate(-13deg);animation-timing-function:linear}60%{transform:rotate(13deg);animation-timing-function:ease-in-out}82%{transform:rotate(-6deg);animation-timing-function:ease-out}100%{transform:rotate(-13deg)}}
@keyframes px-knee{0%,56%{transform:none;animation-timing-function:ease-in}72%{transform:rotate(40deg);animation-timing-function:ease-in-out}92%,100%{transform:none}}
.px .bob{transform-origin:50% 100%}
.px[data-moving] .bob{animation:px-bob .375s ease-in-out infinite}
@keyframes px-bob{50%{transform:translateY(-1px) rotate(-.6deg)}}
.px .s-head{transform-origin:50% 80%}
.px[data-moving] .s-head{animation:px-nod .375s ease-in-out -.09s infinite}
@keyframes px-nod{50%{transform:translateY(.8px) rotate(1deg)}}
.px .s-tail{transform-box:view-box;transform-origin:34px 30px}
.px .s-tip{transform-box:view-box;transform-origin:23px 4.6px}
.px:is([data-state=walk],[data-state=bite]) .s-tail{animation:px-sway 1.6s ease-in-out infinite alternate}
.px:is([data-state=walk],[data-state=bite]) .s-tip{animation:px-sway-tip 1.6s ease-in-out -.4s infinite alternate}
@keyframes px-sway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes px-sway-tip{from{transform:rotate(-12deg)}to{transform:rotate(10deg)}}
.px .eyes{transform-origin:50% 50%}
.px[data-state=walk] .eyes{animation:px-blink 3.4s 1.4s infinite}
@keyframes px-blink{0%,93%,100%{transform:none}96.5%{transform:scaleY(.1)}}

/* Bite: he stands up where he lies, facing the same way, leans in from the hips and nibbles the word under his head. */
.px[data-state=bite] .bob{transform-origin:18% 100%;animation:px-lean 2.6s ease-in-out}
@keyframes px-lean{0%,14%{transform:none}30%,64%{transform:rotate(5deg)}82%,100%{transform:none}}
.px[data-state=bite] .s-head{animation:px-bite 2.6s ease-in-out}
@keyframes px-bite{0%,14%{transform:none}32%{transform:translate(2px,12px) rotate(12deg)}38%{transform:translate(2px,10px) rotate(9deg)}44%{transform:translate(2px,12px) rotate(12deg)}50%{transform:translate(2px,10px) rotate(9deg)}56%,62%{transform:translate(2px,12px) rotate(12deg)}82%,100%{transform:none}}
`;

const NOTES = [
  'Fur: silver tabby (after the photos: light silver-grey, charcoal stripes, bolder dark tail rings, cream muzzle), soft tabby (beige-grey, brown stripes), warm grey, or plain site grey.',
  'New in every palette: a pale muzzle around the nose and mouth, like the real Pixel.',
  'Size: 100% is 120px wide in the 208px sidebar; 90% and 80% shrink him and his walk with him.',
];

// ---------- Prototype chrome ----------
const CHROME = `
html[data-theme=dark]{--bg:#0c0d0f;--surface:#14161a;--line:#26292f;--fg:#d4d4d8;--muted:#8b8b94;--strong:#f4f4f5;--accent:#f5b83d;color-scheme:dark}
html[data-theme=light]{--bg:#f6f6f3;--surface:#fff;--line:#dcdcd6;--fg:#3f3f46;--muted:#5c5c66;--strong:#18181b;--accent:#9a5b00;color-scheme:light}
.pixel-slot{display:block;position:relative;height:64px}
summary{position:relative}
.pixel-slot--mobile{position:absolute;left:46%;bottom:0;width:64px;height:31px}
.pixel-slot .px{position:absolute;left:0;bottom:0;width:120px;height:62px}
.pixel-slot--mobile .px{transform-origin:left bottom;scale:.5}
html{--pxs:1}html[data-size="90"]{--pxs:.9}html[data-size="80"]{--pxs:.8}
#pixel-desk{height:calc(64px * var(--pxs))}
#pixel-desk .px{transform-origin:left bottom;scale:var(--pxs)}
@media print{.pixel-slot{display:none}}
@media (prefers-reduced-motion:reduce){.px,.px *{animation:none!important;transition:none!important}}
html[data-rm] .px,html[data-rm] .px *{animation:none!important;transition:none!important}
.px-bitten{display:inline-block;animation:px-wobble .55s ease-in-out}
@keyframes px-wobble{25%{transform:rotate(-5deg)}50%{transform:rotate(3deg)}75%{transform:rotate(-1deg)}}
.px-drop{display:inline-block;animation:px-drop 1.2s ease-in forwards}
@keyframes px-drop{25%,75%{transform:translateY(5px) rotate(30deg)}100%{transform:none}}
#proto-bar,#proto-panel{all:initial;position:fixed;z-index:99;font:12px/1.4 system-ui,sans-serif;color:#fff;background:#7c1fa3;box-shadow:0 4px 18px rgba(0,0,0,.35)}
#proto-bar{left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;padding:6px 14px;border-radius:999px}
#proto-panel{right:12px;bottom:62px;width:256px;padding:10px;border-radius:10px}
#proto-panel button{all:unset;cursor:pointer;padding:3px 8px;border-radius:6px;background:rgba(255,255,255,.16);margin:2px}
#proto-panel button:hover{background:rgba(255,255,255,.3)}
#proto-panel b{display:block;margin:6px 0 2px}
#proto-panel ul{margin:4px 0 0;padding-left:16px}
#proto-panel .size{font-family:ui-monospace,monospace}
#proto-panel[data-min] .body{display:none}
`;

const root = document.documentElement;
root.dataset.theme = 'dark';
root.dataset.fur = 'silver';
root.dataset.size = '90';
const FURS = { silver: 'silver tabby', soft: 'soft tabby', warm: 'warm grey', neutral: 'site grey' };
const SIZES = ['100', '90', '80'];
const style = document.createElement('style');
style.textContent = CSS;
const chrome = document.createElement('style');
chrome.textContent = CHROME;
document.head.append(style, chrome);

const desk = document.getElementById('pixel-desk');
const mobile = document.getElementById('pixel-mobile');

const DUR = { hover: 1300, wake: 4700, greet: 3500, bite: 2600 };
const RISE = 400; // getting up, before the first step
const WALK = 5000; // matches the 5s px-walk animation
const timers = new Map();
const pxs = () => [...document.querySelectorAll('.pixel-slot .px')];

function setState(state) {
  if (root.dataset.rm !== undefined || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const el of pxs()) {
    if (el.parentElement === mobile && (state === 'walk' || state === 'bite')) continue;
    if (el.dataset.state === 'walk' || el.dataset.state === 'bite') continue; // never interrupt him mid-move
    const side = el.dataset.side;
    // Walking goes toward the other end; biting stands up facing the way he lies.
    if (state === 'walk') el.dataset.dir = side === 'right' ? 'left' : 'right';
    if (state === 'bite') el.dataset.dir = side === 'right' ? 'right' : 'left';
    el.dataset.state = 'asleep';
    void el.offsetWidth; // restart CSS animations
    el.dataset.state = state;
    clearTimeout(timers.get(el));
    if (state === 'walk') {
      timers.set(
        el,
        setTimeout(() => {
          el.toggleAttribute('data-moving', true);
          timers.set(
            el,
            setTimeout(() => {
              el.removeAttribute('data-moving');
              el.dataset.side = side === 'right' ? 'left' : 'right';
              el.dataset.state = 'asleep';
            }, WALK),
          );
        }, RISE),
      );
    } else
      timers.set(
        el,
        setTimeout(() => (el.dataset.state = 'asleep'), DUR[state]),
      );
  }
  if (state === 'bite') setTimeout(biteWord, 900);
}

// Bite: wobble the social word under his head and drop one letter; the text itself never changes.
function biteWord() {
  const head = document.querySelector('#pixel-desk .s-head').getBoundingClientRect();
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

for (const slot of [desk, mobile]) {
  slot.innerHTML = `<div class="px" data-state="asleep" data-side="left" data-dir="right">${SVG}</div>`;
  slot.firstChild.addEventListener('click', onClick);
}

const bar = document.createElement('div');
bar.id = 'proto-bar';
bar.textContent = 'A · Flat vector · round 4: friendlier fur, size';

const panel = document.createElement('div');
panel.id = 'proto-panel';
const bytes = (s) => new Blob([s]).size;
panel.innerHTML = `<button data-min-btn>PROTOTYPE · Pixel ▾</button><div class="body">
<b>Play a state</b>
<button data-s="greet">greeting</button><button data-s="hover">hover</button><button data-s="wake">wake + blink</button><button data-s="walk">walk</button><button data-s="bite">bite</button>
<b>Toggles</b>
<button data-theme-btn>theme</button><button data-fur-btn>fur: silver tabby</button><button data-size-btn>size: 90%</button><button data-rm-btn>reduced motion: off</button><button data-auto-btn>auto (10× fast): off</button>
<b>Size</b><div class="size">drawing ${bytes(SVG)} B · CSS ${bytes(CSS)} B</div>
<b>Notes</b><ul>${NOTES.map((n) => `<li>${n}</li>`).join('')}</ul>
<div style="margin-top:6px;opacity:.8">Hover him · click = wake · 3 quick clicks = walk to the other end</div></div>`;
// Gzip size of the drawing (what the inline SVG really costs on the wire).
new Response(new Blob([SVG]).stream().pipeThrough(new CompressionStream('gzip')))
  .arrayBuffer()
  .then((b) => (panel.querySelector('.size').textContent += ` · drawing gzip ${b.byteLength} B`));
panel.addEventListener('click', (e) => {
  const t = e.target;
  if (t.dataset.s) setState(t.dataset.s);
  if (t.hasAttribute('data-min-btn')) panel.toggleAttribute('data-min');
  if (t.hasAttribute('data-theme-btn')) root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  if (t.hasAttribute('data-fur-btn')) {
    const keys = Object.keys(FURS);
    root.dataset.fur = keys[(keys.indexOf(root.dataset.fur) + 1) % keys.length];
    t.textContent = `fur: ${FURS[root.dataset.fur]}`;
  }
  if (t.hasAttribute('data-size-btn')) {
    root.dataset.size = SIZES[(SIZES.indexOf(root.dataset.size) + 1) % SIZES.length];
    t.textContent = `size: ${root.dataset.size}%`;
  }
  if (t.hasAttribute('data-rm-btn')) {
    root.toggleAttribute('data-rm');
    for (const el of pxs()) {
      el.dataset.state = 'asleep';
      el.removeAttribute('data-moving');
    }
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

document.body.append(bar, panel);
setTimeout(() => setState('greet'), 1500);
