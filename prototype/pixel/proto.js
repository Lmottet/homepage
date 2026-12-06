// PROTOTYPE, wipe me.
// Round 1 (three styles) is in proto-v1-three-styles.js, round 4 (silver tabby, 90%) in proto-v4-silver.js.
// Round 5 (this file): "still looks like beginner-to-intermediate designer work: improve, and show a Ghibli-esque version".
//   r4: round 4 as the owner last saw it, the baseline.
//   a:  flat vector, refined. A shoulder and a haunch instead of a loaf, one shade tone (underside, far legs), tapered
//       stripes that follow the body, striped legs, a ringed tail that thickens to a dark tip, pale fur round the eyes.
//   g:  Ghibli-esque. Same build with ink lines (outer contour heavier than inner lines), hard-edged cool shadows,
//       a slightly smaller head with almond eyes. Lines thicken on the small mobile cat so they don't vanish.
// Every variant keeps the same rig (class names and joint pivots), so one motion stylesheet drives them all.
// Switch with the bottom bar, the arrow keys, or ?variant=r4|a|g. ?board shows every variant and pose side by side.

const r1 = (n) => Math.round(n * 10) / 10;
const P = (x, y) => `${r1(x)} ${r1(y)}`;
// A stripe that is w wide at p0 and comes to a point at p2, bending through c.
const TAPER = ([x0, y0], [cx, cy], [x2, y2], w) => {
  let dx = cx - x0,
    dy = cy - y0,
    l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * (w / 2),
    ny = (dx / l) * (w / 2);
  dx = x2 - x0;
  dy = y2 - y0;
  l = Math.hypot(dx, dy) || 1;
  const mx = (-dy / l) * (w / 4),
    my = (dx / l) * (w / 4);
  return `M${P(x0 + nx, y0 + ny)}Q${P(cx + mx, cy + my)} ${P(x2, y2)}Q${P(cx - mx, cy - my)} ${P(x0 - nx, y0 - ny)}Z`;
};
// A stripe pointed at both ends, w wide in the middle.
const LEAF = ([x0, y0], [cx, cy], [x2, y2], w) => {
  const dx = x2 - x0,
    dy = y2 - y0,
    l = Math.hypot(dx, dy) || 1;
  const mx = (-dy / l) * w,
    my = (dx / l) * w;
  return `M${P(x0, y0)}Q${P(cx + mx, cy + my)} ${P(x2, y2)}Q${P(cx - mx, cy - my)} ${P(x0, y0)}Z`;
};

// ================= r4: round 4, unchanged =================
const HEAD_R4 = (eyes) =>
  `<path class="fur" d="M-15.5-3L-14.6-19.4Q-14-22-11.8-20.4L-4.5-12.5Z"/><path class="fur ear-r" d="M4.5-12.5L11.8-20.4Q14-22 14.6-19.4L15.5-3Z"/>` +
  `<path class="inner" d="M-13.3-6.5L-12.8-16.8L-7.8-12.6ZM7.8-12.6L12.8-16.8L13.3-6.5Z"/>` +
  `<path class="fur" d="M-16.5 2C-16.5-8.5-9-13.5 0-13.5S16.5-8.5 16.5 2L17.6 6.2L15.2 8.2C12.5 11.6 6 13.5 0 13.5S-12.5 11.6-15.2 8.2L-17.6 6.2Z"/>` +
  `<path class="stripe thin" d="M-4-11.2l1 4.2M0-12.2v4.6M4-11.2l-1 4.2M-16.8 2.6h4.6M-16.2 5.6h3.8M12.2 2.6h4.6M12.4 5.6h3.8"/>` +
  `<ellipse class="muzzle" cx="-2.9" cy="8.6" rx="3.7" ry="3.2"/><ellipse class="muzzle" cx="2.9" cy="8.6" rx="3.7" ry="3.2"/>` +
  eyes +
  `<path class="nose" d="M-2 5.4h4L0 7.6Z"/><path class="mouth" d="M0 7.6v1M-2.4 9.3q1.2 1.1 2.4-.5q1.2 1.6 2.4.5"/>`;
const EYE_R4 = (dx) =>
  `<ellipse class="eye" cx="-6.6" cy="1.6" rx="3.8" ry="3.9"/><ellipse class="eye" cx="6.6" cy="1.6" rx="3.8" ry="3.9"/>` +
  `<ellipse class="pupil" cx="${r1(-6.6 + dx)}" cy="1.8" rx="1.6" ry="3"/><ellipse class="pupil" cx="${r1(6.6 + dx)}" cy="1.8" rx="1.6" ry="3"/>` +
  `<circle class="glint" cx="${r1(-5.4 + dx)}" cy="-.3" r="1"/><circle class="glint" cx="${r1(7.8 + dx)}" cy="-.3" r="1"/>`;
const LEG_R4 = (cls, far, [hx, hy], [kx, ky], [px, py], toes) => {
  const stroke = far ? 'lg far' : 'lg';
  return (
    `<g class="leg ${cls}"><path class="${stroke}" d="M${hx} ${hy}L${kx} ${ky}"/><g class="shin"><path class="${stroke}" d="M${kx} ${ky}L${px} ${py}"/>` +
    `<ellipse class="${far ? 'far' : 'fur'}" cx="${r1(px + 1.3)}" cy="58.8" rx="4.6" ry="2.5"/>` +
    (toes ? `<ellipse class="white${far ? ' far' : ''}" cx="${r1(px + 3.6)}" cy="59.1" rx="2.4" ry="1.9"/>` : '') +
    `</g></g>`
  );
};
const SVG_R4 = () => `<svg viewBox="0 0 120 62" width="120" height="62" focusable="false"><g class="curl"><g class="c-flip">
<g class="body"><path class="fur" d="M40 58.5C36 39.5 52 23.5 74 23.5C96 23.5 110 37 110 50.5C110 56 106 58.5 100 58.5Z"/>
<path class="stripe" d="M61 27.5C59 35 61 43 65 50.5M72.5 25C70.5 32.5 72.5 42 76.5 51M84 26.2C82 33.5 84 43.5 88 51M95.5 30.5C93.5 37.5 95.5 45.5 98.5 52.5"/></g>
<g class="tail"><path class="tail-fur" d="M106 56.5C110 61.5 90 61.5 70 60.5C62 60.1 58 59.9 56 59.5"/><path class="tail-rings" d="M106 56.5C110 61.5 90 61.5 70 60.5C62 60.1 58 59.9 56 59.5"/>
<g class="tipg"><path class="tail-tip" d="M56 59.5C50 59.1 46.5 58.5 43.5 56"/></g></g>
<path class="white" d="M33 58.5C35 51 45 49.5 51 58.5Z"/>
<g transform="translate(31 42)"><g class="head">${HEAD_R4(`<path class="lid" d="M-10.4 2q3.8 2.8 7.6 0M2.8 2q3.8 2.8 7.6 0"/><g class="open">${EYE_R4(0)}</g>`)}</g></g>
<ellipse class="fur" cx="23" cy="58.2" rx="6.4" ry="3.3"/><ellipse class="fur" cx="37" cy="58.4" rx="6.4" ry="3.3"/>
<ellipse class="white" cx="18.4" cy="58.6" rx="2.8" ry="2.2"/><ellipse class="white" cx="32.4" cy="58.8" rx="2.8" ry="2.2"/>
</g></g><g class="stand"><g class="s-flip">
${LEG_R4('lfb', true, [43.5, 43], [42, 51], [43.5, 57.5])}${LEG_R4('lff', true, [73.5, 42], [74, 51], [74.5, 57.5], true)}
${LEG_R4('lnb', false, [38.5, 43], [37, 51], [38.5, 57.5])}${LEG_R4('lnf', false, [78.5, 42], [79, 51], [79.5, 57.5], true)}
<g class="bob">
<g class="s-tail"><path class="tail-fur" d="M34 30C25 28.5 18.5 21 19 12.5C19.3 8.5 20.8 6 23 4.6"/><path class="tail-rings" d="M34 30C25 28.5 18.5 21 19 12.5C19.3 8.5 20.8 6 23 4.6"/><g class="s-tip"><path class="tail-tip" d="M23 4.6C25 3.3 27.5 3.3 29.3 4.4"/></g></g>
<path class="fur" d="M34 27.5C41 21.5 57 20.5 69 22.5C79 24 86.5 29 88 35C89.5 41.5 85 47 76 47.5C66 48 50 48.5 41 47.5C33 46.5 28 42.5 28 36.5C28 32.5 30.5 29.5 34 27.5Z"/>
<ellipse class="fur" cx="37.5" cy="41" rx="9.5" ry="8.5"/>
<path class="stripe" d="M45 24.4C47.2 31.5 45.6 39 42.5 45M56 23C58.2 30.5 56.6 38.5 53.5 46.3M66.5 23.5C68.7 30.5 67.2 38 64.5 46.3M77 26.2C78.6 31 77.6 36 75.6 40.5"/>
<path class="white" d="M80 33C80.5 40 83 45.5 85.6 43.6C87.8 41.8 88.6 37.5 87.8 33Z"/>
<g transform="translate(94 23)"><g class="s-head">${HEAD_R4(`<g class="eyes">${EYE_R4(0.6)}</g>`)}</g></g>
</g></g></g></svg>`;
const CSS_R4 = `
$ .fur{fill:var(--fur)}$ .far{fill:var(--far)}$ .white{fill:var(--white)}$ .white.far{fill:var(--white-far)}$ .nose{fill:var(--nose)}$ .inner{fill:var(--inner)}$ .muzzle{fill:var(--muzzle)}
$ .stripe{fill:none;stroke:var(--stripe);stroke-width:2.6;stroke-linecap:round}$ .thin{stroke-width:1.3}
$ .lid,$ .mouth{fill:none;stroke:var(--stripe);stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}$ .mouth{stroke-width:.9}
$ .eye{fill:var(--eye)}$ .pupil{fill:#16171a}$ .glint{fill:#fff;opacity:.9}
$ .lg{fill:none;stroke:var(--fur);stroke-width:6.4;stroke-linecap:round}$ .lg.far{stroke:var(--far)}
$ .tail-fur{fill:none;stroke:var(--fur);stroke-width:6.5;stroke-linecap:round}
$ .tail-rings{fill:none;stroke:var(--stripe);stroke-width:6.5;stroke-dasharray:4 3.5}
$ .tail-tip{fill:none;stroke:var(--stripe);stroke-width:6.5;stroke-linecap:round}
`;

// ================= Shared by a and g: one build, two ways of drawing it =================
// Head (local coords, 0 0 = middle of the face).
const EAR_L = 'M-15.8-1.5L-15.3-18.4Q-15-21.7-12.3-19.9L-3.5-12.9Z';
const EAR_R = 'M3.5-12.9L12.3-19.9Q15-21.7 15.3-18.4L15.8-1.5Z';
const INNER_L = 'M-13.4-6.4L-13.1-16.3Q-13-17.6-11.9-16.8L-7.1-12.6Z';
const INNER_R = 'M7.1-12.6L11.9-16.8Q13-17.6 13.1-16.3L13.4-6.4Z';
// Forehead M, and the two dark lines running back from each eye across the cheek.
const FACE = [
  TAPER([0, -13.2], [0, -11], [0, -8.2], 1.7),
  TAPER([-4.4, -12.5], [-4, -10.4], [-2.9, -8.6], 1.5),
  TAPER([4.4, -12.5], [4, -10.4], [2.9, -8.6], 1.5),
  TAPER([-8.5, -10.8], [-7.6, -9.6], [-6.4, -8.8], 1.2),
  TAPER([8.5, -10.8], [7.6, -9.6], [6.4, -8.8], 1.2),
  TAPER([-10.5, 2.4], [-13.4, 2.7], [-16.3, 4.3], 1.3),
  TAPER([10.5, 2.4], [13.4, 2.7], [16.3, 4.3], 1.3),
  TAPER([-11.4, 5.5], [-13.9, 5.8], [-16.4, 6.8], 1.1),
  TAPER([11.4, 5.5], [13.9, 5.8], [16.4, 6.8], 1.1),
].join('');
// Pale fur round the eyes, the muzzle pads and chin.
const SPEC = '<ellipse class="spec" cx="-6.6" cy="1.9" rx="4.5" ry="4.4"/><ellipse class="spec" cx="6.6" cy="1.9" rx="4.5" ry="4.4"/>';
const MUZZLE =
  '<ellipse class="muzzle" cx="-2.9" cy="8.5" rx="3.8" ry="3.2"/><ellipse class="muzzle" cx="2.9" cy="8.5" rx="3.8" ry="3.2"/><ellipse class="muzzle" cx="0" cy="11.4" rx="3" ry="1.9"/>';
const NOSE = 'M-2.1 5.1h4.2c.6 0 .8.6.4 1L.5 7.6c-.3.3-.7.3-1 0L-2.5 6.1c-.4-.4-.2-1 .4-1Z';
const MOUTH = 'M0 7.6v1.1M-2.5 9.3q1.25 1.1 2.5-.6q1.25 1.7 2.5.6';
const WHISKERS = 'M-6.6 8.3L-19.5 6.6M-6.4 9.7L-19 10.6M6.6 8.3L19.5 6.6M6.4 9.7L19 10.6';

// Lying (loaf, facing left). An egg on its side: low at the shoulder, highest at the hips, the rump rounding off steeply.
const BODY_C = 'M44 59C40 50 42.5 38.5 52 34.5C60 31 70 26.5 82 26.6C93 26.7 100.5 34 100.5 45C100.5 52 98.8 56.6 96 59Z';
const DORSAL_C = 'M50 33.6C58 29.8 69 25.4 82 25.4C93.6 25.5 101.6 33.2 101.8 45';
const THIGH_C = LEAF([79, 59.5], [75.6, 45], [88.5, 30.5], 1.6);
// Few, bold stripes that taper down the flank and curve round the haunch, one broken off low.
const STRIPES_C = [
  TAPER([55, 31.5], [53.6, 38], [56.4, 44.5], 3.2),
  TAPER([64.5, 28], [63.4, 39.5], [67.4, 50], 4.2),
  LEAF([68.2, 51.6], [69.2, 53.2], [70.8, 54.6], 1.1),
  TAPER([74.5, 25.5], [73.6, 37.5], [76.8, 47], 3.8),
  TAPER([88, 25], [83.4, 35], [86.4, 45.5], 3.6),
  TAPER([100, 31], [94.6, 38], [95.8, 48], 3.2),
].join('');
const TAIL_C = 'M96.5 54.5C101.5 58.4 97 59.6 88 59.4C77 59.2 66 59 57 58.8';
const TIP_C = 'M57 58.8C51.5 58.6 47.8 57.6 45 54.8';
// The tip carries one more ring, then the last few px are solid dark, cap included.
const TIP_PARTS = (ink = '') =>
  `<path class="tl${ink}" d="${TIP_C}"/>` + (ink ? '' : `<path class="rings tipr" d="${TIP_C}"/><path class="tip" d="M46.4 56.4L45 54.8"/>`);
const CHEST_C = 'M33 59.5C34.5 51.5 40.5 47.5 47 48.6C49.6 52 50.2 56 49.8 59.5Z';
const FAR_PAW = 'M24 53.8h15a2.8 2.8 0 0 1 0 5.6H24a2.8 2.8 0 0 1 0-5.6Z';
const FAR_TOES = 'M24 53.8a2.8 2.8 0 0 0 0 5.6h3.2v-5.6Z';
const NEAR_PAW = 'M17.8 55.6h17a3.1 3.1 0 0 1 0 6.2h-17a3.1 3.1 0 0 1 0-6.2Z';
const NEAR_TOES = 'M17.8 55.6a3.1 3.1 0 0 0 0 6.2h3.6v-6.2Z';
const PAW_BANDS = 'M25.8 55.6v6.2M30.3 55.6v6.2';

// Standing (facing right). Deep chest, belly tucked up toward the haunch. Joints match the shared rig.
const BODY_S =
  'M33 27C40 21.4 55 19.8 67 21.4C78 22.9 86 28.4 87.6 34.6C89 40.6 85.6 46.6 77 47.6C70 48.4 62 46.6 54 46.4C46 46.2 40 49 34 47.8C28.5 46.6 26.8 41.6 27.4 36.4C27.9 31.8 30 28.8 33 27Z';
const DORSAL_S = 'M27.5 31.5C31 24.5 42 19.8 56 19.2C68 18.8 79 20.6 86.5 27.4';
const THIGH_S = LEAF([45.5, 47.5], [48.5, 39], [40.5, 30.5], 1.4);
const STRIPES_S = [
  TAPER([48, 18.5], [47.6, 30], [45, 40.5], 3.8),
  TAPER([59, 18], [59.4, 30.5], [56.8, 42], 4.2),
  LEAF([55.2, 43.6], [54.6, 45], [53.6, 46.2], 1),
  TAPER([70, 19.5], [70.6, 30], [68.4, 40], 3.6),
  TAPER([36.5, 23.5], [31.6, 30.5], [33, 41], 3.2),
].join('');
const TAIL_S = 'M34 30C25 28.5 18.5 21 19 12.5C19.3 8.5 20.8 6 23 4.6';
const TIP_S = 'M23 4.6C25 3.3 27.5 3.3 29.3 4.4';
const BIB_S = 'M80.5 33C81 40 83.4 45.6 86 43.8C88.2 42 88.9 37.8 88.1 33Z';
const LEGS = (LEG) =>
  LEG('lfb', true, [43.5, 43], [42, 51], [43.5, 57.5], false, true) +
  LEG('lff', true, [73.5, 42], [74, 51], [74.5, 57.5], true) +
  LEG('lnb', false, [38.5, 43], [37, 51], [38.5, 57.5], false, true) +
  LEG('lnf', false, [78.5, 42], [79, 51], [79.5, 57.5], true);
// Stripes across a leg: one low on the upper segment, one mid-shin.
const UP_BAND = ([hx, hy], [kx, ky], w) => `M${P(hx + (kx - hx) * 0.85 - w / 2, hy + (ky - hy) * 0.85)}h${w}`;
const SHIN_BAND = ([kx, ky], [px, py]) => `M${P(kx + (px - kx) * 0.5 - 2.7, ky + (py - ky) * 0.5)}h5.4`;
const TAIL_DASH_C = '0 3.4 2.2 4.2 2.6 3.8 3 3.4 3.4 3 3.6 2.8 3.8 30';
const TAIL_DASH_S = '0 3.5 2 3.6 2.4 3.2 2.8 3 3.2 2.8 3.4 2.6 3.6 30';

// ================= a: flat vector, refined =================
const SKULL_A =
  'M0-13.6C9.4-13.6 16-8 16.5.4C16.7 3 17.9 4.6 17.4 6.2C17 7.4 15.8 7.4 15.3 8.4C12.6 11.9 6.6 13.6 0 13.6S-12.6 11.9-15.3 8.4C-15.8 7.4-17 7.4-17.4 6.2C-17.9 4.6-16.7 3-16.5.4C-16-8-9.4-13.6 0-13.6Z';
const EYES_A = (dx) =>
  [-6.6, 6.6]
    .map(
      (cx) =>
        `<path class="iris" d="M${P(cx - 3.9, 1.9)}C${P(cx - 3.6, -1.3)} ${P(cx - 1.9, -2.4)} ${P(cx, -2.4)}S${P(cx + 3.7, -1.3)} ${P(cx + 3.9, 1.9)}C${P(cx + 3.7, 4.5)} ${P(cx + 2, 5.9)} ${P(cx, 5.9)}S${P(cx - 3.7, 4.5)} ${P(cx - 3.9, 1.9)}Z"/>` +
        `<ellipse class="pupil" cx="${r1(cx + dx)}" cy="2" rx="1.5" ry="2.9"/><circle class="glint" cx="${r1(cx + dx + 1.2)}" cy=".3" r=".95"/>` +
        `<path class="lidline" d="M${P(cx - 4.3, 1.5)}C${P(cx - 3.7, -1.7)} ${P(cx - 1.9, -2.7)} ${P(cx, -2.7)}S${P(cx + 3.9, -1.7)} ${P(cx + 4.3, 1.5)}"/>`,
    )
    .join('');
const HEAD_A = (eyes) =>
  `<path class="fur" d="${EAR_L}"/><path class="inner" d="${INNER_L}"/><g class="ear-r"><path class="fur" d="${EAR_R}"/><path class="inner" d="${INNER_R}"/></g>` +
  `<path class="fur" d="${SKULL_A}"/><path class="stripe" d="${FACE}"/>${SPEC}${MUZZLE}${eyes}` +
  `<path class="nose" d="${NOSE}"/><path class="mouth" d="${MOUTH}"/><path class="wh" d="${WHISKERS}"/>`;
const LEG_A = (cls, far, hip, knee, paw, toes, hind) => {
  const t = far ? ' far' : '';
  const [hx, hy] = hip,
    [kx, ky] = knee,
    [px, py] = paw;
  return (
    `<g class="leg ${cls}"><path class="lg${t}${hind ? ' hind' : ''}" d="M${P(hx, hy)}L${P(kx, ky)}"/>` +
    (far ? '' : `<path class="band" d="${UP_BAND(hip, knee, hind ? 6.6 : 6.2)}"/>`) +
    `<g class="shin"><path class="lg shn${t}" d="M${P(kx, ky)}L${P(px, py)}"/>` +
    (far ? '' : `<path class="band" d="${SHIN_BAND(knee, paw)}"/>`) +
    `<ellipse class="${far ? 'shade' : 'fur'}" cx="${r1(px + 1.2)}" cy="58.9" rx="4.3" ry="2.4"/>` +
    (toes ? `<ellipse class="${far ? 'cream-far' : 'cream'}" cx="${r1(px + 3.2)}" cy="59.2" rx="1.9" ry="1.6"/>` : '') +
    `</g></g>`
  );
};
const SVG_A = (u) =>
  `<svg viewBox="0 0 120 62" width="120" height="62" focusable="false"><g class="curl"><g class="c-flip"><ellipse class="gs" cx="63" cy="60.8" rx="45" ry="1.5"/>` +
  `<g class="body"><clipPath id="c${u}"><path d="${BODY_C}"/></clipPath><path class="fur" d="${BODY_C}"/><g clip-path="url(#c${u})">` +
  `<path class="shade" d="M40 59V53.8C52 55.6 66 53.6 80 54.4C88 54.9 95 53.4 102 51V59Z"/><path class="dorsal" d="${DORSAL_C}"/><path class="shade" d="${THIGH_C}"/><path class="stripe" d="${STRIPES_C}"/></g></g>` +
  `<path class="cream" d="${CHEST_C}"/><path class="shade" d="${FAR_PAW}"/><path class="cream-far" d="${FAR_TOES}"/>` +
  `<g class="tail"><path class="tl" d="${TAIL_C}"/><path class="rings" d="${TAIL_C}"/><g class="tipg">${TIP_PARTS()}</g></g>` +
  `<g transform="translate(31 42)"><g class="head">${HEAD_A(`<path class="lid" d="M-10.5 2.3q3.9 2.9 7.8 0M2.7 2.3q3.9 2.9 7.8 0"/><g class="open">${EYES_A(0)}</g>`)}</g></g>` +
  `<path class="fur" d="${NEAR_PAW}"/><path class="cream" d="${NEAR_TOES}"/><path class="band" d="${PAW_BANDS}"/></g></g>` +
  `<g class="stand"><ellipse class="gs" cx="59" cy="60.7" rx="31" ry="1.4"/><g class="s-flip">${LEGS(LEG_A)}<g class="bob">` +
  `<g class="s-tail"><path class="tl s" d="${TAIL_S}"/><path class="rings s" d="${TAIL_S}"/><g class="s-tip"><path class="tip s" d="${TIP_S}"/></g></g>` +
  `<clipPath id="s${u}"><path d="${BODY_S}"/></clipPath><path class="fur" d="${BODY_S}"/><g clip-path="url(#s${u})">` +
  `<path class="shade" d="M27 45C40 47.5 60 44 88 41V49H27Z"/><path class="dorsal" d="${DORSAL_S}"/><path class="shade" d="${THIGH_S}"/><path class="stripe" d="${STRIPES_S}"/><path class="cream" d="${BIB_S}"/></g>` +
  `<g transform="translate(94 23)"><g class="s-head">${HEAD_A(`<g class="eyes">${EYES_A(0.6)}</g>`)}</g></g></g></g></g></svg>`;
const CSS_A = `
$ {--shade:color-mix(in oklab,var(--fur) 80%,#2b2b35);--dorsal:color-mix(in oklab,var(--fur) 50%,var(--stripe))}
$ .fur{fill:var(--fur)}$ .shade{fill:var(--shade)}$ .stripe{fill:var(--stripe)}$ .cream{fill:var(--white)}$ .cream-far{fill:var(--white-far)}$ .inner{fill:var(--inner)}$ .muzzle{fill:var(--muzzle)}$ .nose{fill:var(--nose)}$ .gs{fill:var(--line)}
$ .spec{fill:color-mix(in oklab,var(--fur) 62%,var(--white))}
$ .dorsal{fill:none;stroke:var(--dorsal);stroke-width:7}
$ .lid,$ .mouth,$ .lidline{fill:none;stroke:var(--stripe);stroke-linecap:round;stroke-linejoin:round}$ .lid{stroke-width:1.3}$ .mouth{stroke-width:.85}$ .lidline{stroke-width:1}
$ .iris{fill:var(--eye)}$ .pupil{fill:#16171a}$ .glint{fill:#fff}
$ .wh{fill:none;stroke:var(--white);stroke-width:.5;stroke-linecap:round;opacity:.75}
$ .band{fill:none;stroke:var(--stripe);stroke-width:1.5}
$ .lg{fill:none;stroke:var(--fur);stroke-width:6.2;stroke-linecap:round}$ .lg.hind{stroke-width:7}$ .lg.shn{stroke-width:5.4}$ .lg.far{stroke:var(--shade)}
$ .tl{fill:none;stroke:var(--fur);stroke-width:6;stroke-linecap:round}$ .tip{fill:none;stroke:var(--stripe);stroke-width:6;stroke-linecap:round}
$ .rings{fill:none;stroke:var(--stripe);stroke-width:6;stroke-dasharray:${TAIL_DASH_C}}
$ .s{stroke-width:5.4}$ .rings.s{stroke-dasharray:${TAIL_DASH_S}}$ .tipr{stroke-dasharray:0 1.6 2.6 2.2 30}
`;

// ================= g: Ghibli-esque =================
// Two cheek tufts a side. Filled whole, then outlined without the stretches under the ears, so the ears grow out of the head.
const SKULL_G_SIDES =
  'C16.5 2.4 17.8 3.6 17.4 5.2C17.1 6.3 16 6.4 16.2 7.4C16.4 8.4 15.6 9.1 14.7 9.3C12 12.2 6.4 13.6 0 13.6S-12 12.2-14.7 9.3C-15.6 9.1-16.4 8.4-16.2 7.4C-16 6.4-17.1 6.3-17.4 5.2C-17.8 3.6-16.5 2.4-16.2 0';
const SKULL_G = `M0-13.4C9.2-13.4 15.6-8 16.2 0${SKULL_G_SIDES}C-15.6-8-9.2-13.4 0-13.4Z`;
const SKULL_G_LINE = `M-3.6-13Q0-13.7 3.6-13M15.9-2.6C16.1-1.7 16.2-.8 16.2 0${SKULL_G_SIDES}C-16.2-.8-16.1-1.7-15.9-2.6`;
// Almond eyes, outer corners a little higher, a heavy upper lid line.
const EYES_G = (dx) =>
  [-1, 1]
    .map((s) => {
      const cx = 6.6 * s;
      return (
        `<path class="iris o2" d="M${P(cx + s * 3.5, 1.1)}C${P(cx + s * 2.6, -1.5)} ${P(cx - s * 2.4, -1.1)} ${P(cx - s * 3.5, 2)}C${P(cx - s * 2.6, 4.7)} ${P(cx + s * 2.4, 4.4)} ${P(cx + s * 3.5, 1.1)}Z"/>` +
        `<ellipse class="pupil" cx="${r1(cx + dx)}" cy="1.8" rx="1.05" ry="2.3"/><circle class="glint" cx="${r1(cx + dx + 0.9)}" cy=".7" r=".75"/>` +
        `<path class="ln lidline" d="M${P(cx + s * 4.1, 0.7)}C${P(cx + s * 2.8, -1.9)} ${P(cx - s * 2.4, -1.5)} ${P(cx - s * 3.6, 2)}"/>`
      );
    })
    .join('');
const HEAD_G = (eyes) =>
  `<path class="fur o" d="${EAR_L}"/><path class="inner" d="${INNER_L}"/><g class="ear-r"><path class="fur o" d="${EAR_R}"/><path class="inner" d="${INNER_R}"/></g>` +
  `<path class="fur" d="${SKULL_G}"/><path class="stripe" d="${FACE}"/>${SPEC}${MUZZLE}<path class="ol" d="${SKULL_G_LINE}"/>${eyes}` +
  `<path class="nose o2" d="${NOSE}"/><path class="ln" d="${MOUTH}"/><path class="wh" d="${WHISKERS}"/>`;
// Legs are drawn twice (ink, then fur) so the outline follows them through the walk; the upper fur goes last to hide the knee seam.
const LEG_G = (cls, far, hip, knee, paw, toes, hind) => {
  const t = far ? ' far' : '';
  const [hx, hy] = hip,
    [kx, ky] = knee,
    [px, py] = paw;
  const up = `M${P(hx, hy)}L${P(kx, ky)}`,
    dn = `M${P(kx, ky)}L${P(px, py)}`;
  const pawEl = `cx="${r1(px + 1.2)}" cy="58.9" rx="4.3" ry="2.4"`;
  return (
    `<g class="leg ${cls}"><path class="lg${t}${hind ? ' hind' : ''} ink" d="${up}"/>` +
    `<g class="shin"><path class="lg shn${t} ink" d="${dn}"/><ellipse class="${far ? 'shade' : 'fur'} o" ${pawEl}/><path class="lg shn${t}" d="${dn}"/>` +
    (toes ? `<ellipse class="${far ? 'cream-far' : 'cream'}" cx="${r1(px + 3.2)}" cy="59.2" rx="1.8" ry="1.5"/>` : '') +
    (far ? '' : `<path class="band" d="${SHIN_BAND(knee, paw)}"/>`) +
    `</g><path class="lg${t}${hind ? ' hind' : ''}" d="${up}"/>` +
    (far ? '' : `<path class="band" d="${UP_BAND(hip, knee, hind ? 6.6 : 6.2)}"/>`) +
    `</g>`
  );
};
const SVG_G = (u) =>
  `<svg viewBox="0 0 120 62" width="120" height="62" focusable="false"><g class="curl"><g class="c-flip"><ellipse class="gs" cx="63" cy="60.8" rx="45" ry="1.5"/>` +
  `<g class="body"><clipPath id="c${u}"><path d="${BODY_C}"/></clipPath><path class="fur" d="${BODY_C}"/><g clip-path="url(#c${u})">` +
  `<path class="shade" d="M40 59V52.6C48 54.6 54 52.4 62 53.4C70 54.4 78 52.4 86 53.6C93 54.6 97 51.4 102 49.6V59Z"/><path class="dorsal" d="${DORSAL_C}"/><path class="shade" d="${THIGH_C}"/><path class="stripe" d="${STRIPES_C}"/><path class="ln" d="M79.6 59C76.4 50.6 78.6 41 88 32"/></g><path class="ol" d="${BODY_C}"/></g>` +
  `<path class="cream" d="${CHEST_C}"/><path class="shade" d="${FAR_PAW}"/><path class="cream-far" d="${FAR_TOES}"/><path class="ol" d="${FAR_PAW}"/>` +
  `<g class="tail"><path class="tl ink" d="${TAIL_C}"/><g class="tipg">${TIP_PARTS(' ink')}</g><path class="tl" d="${TAIL_C}"/><path class="rings" d="${TAIL_C}"/><g class="tipg">${TIP_PARTS()}</g></g>` +
  `<ellipse class="shade" cx="32" cy="55.8" rx="11.5" ry="1.9"/>` +
  `<g transform="translate(31 43.2) scale(.9)"><g class="head">${HEAD_G(`<path class="ln lid" d="M-10.6 1.1l.5.5q3.5 2.8 7 .4M10.6 1.1l-.5.5q-3.5 2.8-7 .4"/><g class="open">${EYES_G(0)}</g>`)}</g></g>` +
  `<path class="fur" d="${NEAR_PAW}"/><path class="cream" d="${NEAR_TOES}"/><path class="band" d="${PAW_BANDS}"/><path class="ol" d="${NEAR_PAW}"/></g></g>` +
  `<g class="stand"><ellipse class="gs" cx="59" cy="60.7" rx="31" ry="1.4"/><g class="s-flip">${LEGS(LEG_G)}<g class="bob">` +
  `<g class="s-tail"><path class="tl s ink" d="${TAIL_S}"/><g class="s-tip"><path class="tip s ink" d="${TIP_S}"/></g><path class="tl s" d="${TAIL_S}"/><path class="rings s" d="${TAIL_S}"/><g class="s-tip"><path class="tip s" d="${TIP_S}"/></g></g>` +
  `<clipPath id="s${u}"><path d="${BODY_S}"/></clipPath><path class="fur" d="${BODY_S}"/><g clip-path="url(#s${u})">` +
  `<path class="shade" d="M27 44.6C34 46.6 40 44.4 48 45.4C56 46.4 64 43.6 72 44.2C80 44.8 84 41 90 40V49H27Z"/><path class="dorsal" d="${DORSAL_S}"/><path class="shade" d="${THIGH_S}"/><path class="stripe" d="${STRIPES_S}"/><path class="cream" d="${BIB_S}"/><path class="ln" d="M45.4 47.4C48 42 47.4 35.6 41.4 31"/></g><path class="ol" d="${BODY_S}"/>` +
  `<g transform="translate(94 24) scale(.9)"><g class="s-head">${HEAD_G(`<g class="eyes">${EYES_G(0.5)}</g>`)}</g></g></g></g></g></svg>`;
const CSS_G = `
$ {--ink:color-mix(in oklab,var(--fur) 22%,#24180f);--shade:color-mix(in oklab,var(--fur) 74%,#3c4463);--stripe:color-mix(in oklab,var(--fur) 40%,#2a1f19);--lw:.85}
$[data-small]{--lw:1.7}
$ .fur{fill:var(--fur)}$ .shade{fill:var(--shade)}$ .stripe{fill:var(--stripe)}$ .cream{fill:var(--white)}$ .cream-far{fill:var(--white-far)}$ .inner{fill:var(--inner)}$ .muzzle{fill:var(--muzzle)}$ .nose{fill:var(--nose)}$ .gs{fill:var(--line)}
$ .spec{fill:color-mix(in oklab,var(--fur) 62%,var(--white))}
$ .o{stroke:var(--ink);stroke-width:calc(1px * var(--lw));stroke-linejoin:round}
$ .o2{stroke:var(--ink);stroke-width:calc(.5px * var(--lw));stroke-linejoin:round}
$ .ol{fill:none;stroke:var(--ink);stroke-width:calc(1px * var(--lw));stroke-linejoin:round;stroke-linecap:round}
$ .ln{fill:none;stroke:var(--ink);stroke-width:calc(.62px * var(--lw));stroke-linecap:round;stroke-linejoin:round}
$ .lid{stroke-width:calc(.9px * var(--lw))}$ .lidline{stroke-width:calc(.95px * var(--lw))}
$ .dorsal{fill:none;stroke:color-mix(in oklab,var(--fur) 55%,var(--stripe));stroke-width:6}
$ .iris{fill:var(--eye)}$ .pupil{fill:#1a1512}$ .glint{fill:#fff}
$ .wh{fill:none;stroke:var(--white);stroke-width:.45;stroke-linecap:round;opacity:.7}
$ .band{fill:none;stroke:var(--stripe);stroke-width:1.5}
$ .lg{fill:none;stroke:var(--fur);stroke-width:6.2;stroke-linecap:round}$ .lg.hind{stroke-width:7}$ .lg.shn{stroke-width:5.4}$ .lg.far{stroke:var(--shade)}
$ .tl{fill:none;stroke:var(--fur);stroke-width:6;stroke-linecap:round}$ .tip{fill:none;stroke:var(--stripe);stroke-width:6;stroke-linecap:round}
$ .rings{fill:none;stroke:var(--stripe);stroke-width:6;stroke-dasharray:${TAIL_DASH_C}}
$ .s{stroke-width:5.4}$ .rings.s{stroke-dasharray:${TAIL_DASH_S}}
$ .ink{stroke:var(--ink)}$ .lg.ink{stroke:var(--ink);stroke-width:calc(6.2px + 2px * var(--lw))}$ .lg.hind.ink{stroke-width:calc(7px + 2px * var(--lw))}$ .lg.shn.ink{stroke-width:calc(5.4px + 2px * var(--lw))}
$ .tl.ink,$ .tip.ink{stroke-width:calc(6px + 2px * var(--lw))}$ .s.ink{stroke-width:calc(5.4px + 2px * var(--lw))}$ .tipr{stroke-dasharray:0 1.6 2.6 2.2 30}
`;

const VARIANTS = {
  r4: { name: 'round 4 (before)', svg: SVG_R4, css: CSS_R4, note: 'Round 4 as you last saw it, silver at 90%, for comparison.' },
  a: {
    name: 'flat vector, refined',
    svg: SVG_A,
    css: CSS_A,
    note: 'Same pose and rig, redrawn: a shoulder and a haunch instead of a loaf, one shade tone for the underside and far legs, tapered stripes that follow the body, striped legs, a ringed tail that thickens to a dark tip, pale fur round the eyes, whiskers.',
  },
  g: {
    name: 'Ghibli-esque',
    svg: SVG_G,
    css: CSS_G,
    note: 'Ink lines (the outer contour heavier than the inner lines), hard-edged cool shadows, a slightly smaller head with almond eyes and a heavy upper lid. On the small mobile cat the lines thicken so they still read.',
  },
};
const KEYS = Object.keys(VARIANTS);

// ================= Shared CSS: palette (silver tabby) and motion =================
const PALETTE = `
.px{--fur:color-mix(in oklab,var(--muted) 55%,#b8b1a7);--far:color-mix(in oklab,var(--fur) 80%,#000);--stripe:color-mix(in oklab,var(--fur) 36%,#1c1b1a);--white:color-mix(in oklab,var(--fur) 10%,#fbf5ec);--white-far:color-mix(in oklab,var(--fur) 30%,#fbf5ec);--nose:color-mix(in oklab,#e8a3a0 82%,var(--fur));--inner:color-mix(in oklab,#e8a3a0 52%,var(--fur));--eye:var(--accent);--muzzle:color-mix(in oklab,var(--fur) 38%,var(--white))}
`;
const MOTION = `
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

// ---------- Prototype chrome ----------
const CHROME = `
[data-theme=dark]{--bg:#0c0d0f;--surface:#14161a;--line:#26292f;--fg:#d4d4d8;--muted:#8b8b94;--strong:#f4f4f5;--accent:#f5b83d;color-scheme:dark}
[data-theme=light]{--bg:#f6f6f3;--surface:#fff;--line:#dcdcd6;--fg:#3f3f46;--muted:#5c5c66;--strong:#18181b;--accent:#9a5b00;color-scheme:light}
.pixel-slot{display:block;position:relative;height:64px}
summary{position:relative}
.pixel-slot--mobile{position:absolute;left:46%;bottom:0;width:64px;height:31px}
.pixel-slot .px{position:absolute;left:0;bottom:0;width:120px;height:62px}
.pixel-slot--mobile .px{transform-origin:left bottom;scale:.5}
#pixel-desk{height:calc(64px * .9)}
#pixel-desk .px{transform-origin:left bottom;scale:.9}
@media print{.pixel-slot{display:none}}
@media (prefers-reduced-motion:reduce){.px,.px *{animation:none!important;transition:none!important}}
html[data-rm] .px,html[data-rm] .px *{animation:none!important;transition:none!important}
.px-bitten{display:inline-block;animation:px-wobble .55s ease-in-out}
@keyframes px-wobble{25%{transform:rotate(-5deg)}50%{transform:rotate(3deg)}75%{transform:rotate(-1deg)}}
.px-drop{display:inline-block;animation:px-drop 1.2s ease-in forwards}
@keyframes px-drop{25%,75%{transform:translateY(5px) rotate(30deg)}100%{transform:none}}
#proto-bar,#proto-panel{all:initial;position:fixed;z-index:99;font:12px/1.4 system-ui,sans-serif;color:#fff;background:#7c1fa3;box-shadow:0 4px 18px rgba(0,0,0,.35)}
#proto-bar{left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;padding:5px 10px;border-radius:999px;white-space:nowrap}
#proto-bar button{all:unset;cursor:pointer;padding:0 8px;font-size:16px;line-height:1}
#proto-panel{right:12px;bottom:62px;width:268px;padding:10px;border-radius:10px}
#proto-panel button{all:unset;cursor:pointer;padding:3px 8px;border-radius:6px;background:rgba(255,255,255,.16);margin:2px}
#proto-panel button:hover{background:rgba(255,255,255,.3)}
#proto-panel b{display:block;margin:6px 0 2px}
#proto-panel .size{font-family:ui-monospace,monospace}
#proto-panel[data-min] .body{display:none}
.bd{font:12px/1.3 system-ui,sans-serif}
.bd-t{background:var(--bg);color:var(--muted);padding:14px 18px 2px}
.bd-r{display:flex;align-items:flex-end;gap:16px;padding-bottom:12px}
.bd-l{width:84px;flex:none;align-self:center}
.bd-c{position:relative;flex:none}
.bd-c .px{position:absolute;left:0;bottom:0;width:120px;height:62px;transform-origin:left bottom}
.bd-s{display:grid;grid-template-columns:repeat(2,auto);gap:6px 12px;align-items:end}
.bd .px[data-pose=awake] .open{transform:none;animation:none}
.bd .px:is([data-pose=stand],[data-pose=stride]) .curl{opacity:0}
.bd .px:is([data-pose=stand],[data-pose=stride]) .stand{opacity:1;transform:none;transition:none}
.bd .px[data-pose=stride] .lnb{transform:rotate(-13deg)}
.bd .px[data-pose=stride] .lfb{transform:rotate(7deg)}
.bd .px[data-pose=stride] .lnf{transform:rotate(12deg)}
.bd .px[data-pose=stride] .lnf .shin{transform:rotate(38deg)}
.bd .px[data-pose=stride] .lff{transform:rotate(-9deg)}
`;

const params = new URLSearchParams(location.search);
const root = document.documentElement;
let variant = KEYS.includes(params.get('variant')) ? params.get('variant') : 'a';
let uid = 0;
const svgOf = (v) => VARIANTS[v].svg(`${v}${uid++}`);

const style = document.createElement('style');
style.textContent = PALETTE + KEYS.map((k) => VARIANTS[k].css.replaceAll('$', `.px[data-v=${k}]`)).join('') + MOTION + CHROME;
document.head.append(style);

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
  const headEl = document.querySelector('#pixel-desk .s-head');
  if (!headEl) return;
  const head = headEl.getBoundingClientRect();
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

function mount() {
  for (const el of pxs()) clearTimeout(timers.get(el));
  for (const slot of [desk, mobile]) {
    if (!slot) continue;
    slot.innerHTML = `<div class="px" data-v="${variant}" data-state="asleep" data-side="left" data-dir="right"${slot === mobile ? ' data-small' : ''}>${svgOf(variant)}</div>`;
    slot.firstChild.addEventListener('click', onClick);
  }
}

const bytes = (s) => new Blob([s]).size;
const gzip = (s) => new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then((b) => b.byteLength);

function board() {
  const POSES = ['asleep', 'awake', 'stand', 'stride'];
  const cell = (v, pose, s, small) =>
    `<div class="bd-c" style="width:${r1(120 * s)}px;height:${r1(64 * s)}px"><div class="px" data-v="${v}" data-state="asleep" data-pose="${pose}" data-side="left" data-dir="right"${small ? ' data-small' : ''} style="scale:${s}">${svgOf(v)}</div></div>`;
  document.body.innerHTML = `<div class="bd">${['dark', 'light']
    .map(
      (t) =>
        `<section class="bd-t" data-theme="${t}">${KEYS.map(
          (v) =>
            `<div class="bd-r"><div class="bd-l">${v}: ${VARIANTS[v].name}</div>${POSES.map((p) => cell(v, p, 3)).join('')}` +
            `<div class="bd-s">${POSES.map((p) => cell(v, p, 0.9)).join('')}${cell(v, 'asleep', 0.5, true)}${cell(v, 'awake', 0.5, true)}</div></div>`,
        ).join('')}</section>`,
    )
    .join('')}</div>`;
}

function page() {
  root.dataset.theme = 'dark';
  mount();

  const bar = document.createElement('div');
  bar.id = 'proto-bar';
  bar.innerHTML = `<button data-step="-1" aria-label="Previous variant">‹</button><span></span><button data-step="1" aria-label="Next variant">›</button>`;
  const panel = document.createElement('div');
  panel.id = 'proto-panel';
  panel.innerHTML = `<button data-min-btn>PROTOTYPE: Pixel, round 5 ▾</button><div class="body">
<b>Play a state</b>
<button data-s="greet">greeting</button><button data-s="hover">hover</button><button data-s="wake">wake + blink</button><button data-s="walk">walk</button><button data-s="bite">bite</button>
<b>Toggles</b>
<button data-theme-btn>theme</button><button data-rm-btn>reduced motion: off</button><button data-auto-btn>auto (10× fast): off</button>
<b>This variant</b><div class="note"></div>
<b>Drawing size (all states, one cat)</b><div class="size"></div>
<div style="margin-top:6px;opacity:.8">Hover him · click = wake · 3 quick clicks = walk · ← → switch variant · <a href="?board" style="color:#fff">board</a></div></div>`;

  Promise.all(
    KEYS.map((k) => {
      const s = svgOf(k);
      return gzip(s).then((g) => `${k}: ${bytes(s)} B raw, ${g} B gzip`);
    }),
  ).then((lines) => (panel.querySelector('.size').innerHTML = lines.join('<br>')));

  const show = () => {
    bar.querySelector('span').textContent = `${variant}: ${VARIANTS[variant].name}`;
    panel.querySelector('.note').textContent = VARIANTS[variant].note;
  };
  const step = (n) => {
    variant = KEYS[(KEYS.indexOf(variant) + n + KEYS.length) % KEYS.length];
    history.replaceState(null, '', `?variant=${variant}`);
    mount();
    show();
  };
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) step(Number(b.dataset.step));
  });
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, [contenteditable]')) return;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  show();

  panel.addEventListener('click', (e) => {
    const t = e.target;
    if (t.dataset.s) setState(t.dataset.s);
    if (t.hasAttribute('data-min-btn')) panel.toggleAttribute('data-min');
    if (t.hasAttribute('data-theme-btn')) root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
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

  document.body.append(bar, panel);
  setTimeout(() => setState('greet'), 1500);
}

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

if (params.has('board')) board();
else page();
