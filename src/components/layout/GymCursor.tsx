/**
 * 3D-shaded gym cursors for mouse users on the public website:
 * a dumbbell by default, a kettlebell over anything clickable and a weight plate while dragging.
 * Each keeps a small chrome arrow tip in the top-left corner so pointing stays precise.
 * Text fields keep the normal I-beam. Browsers that reject the image fall back to the standard cursor.
 */
const defs = `<defs>
<linearGradient id='c' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#fff'/><stop offset='.5' stop-color='#aab3c8'/><stop offset='1' stop-color='#3f475c'/></linearGradient>
<linearGradient id='b' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#a9bcff'/><stop offset='.4' stop-color='#2048f5'/><stop offset='1' stop-color='#0a1760'/></linearGradient>
<linearGradient id='k' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#77829f'/><stop offset='.45' stop-color='#262e45'/><stop offset='1' stop-color='#05070e'/></linearGradient>
<radialGradient id='r' cx='.35' cy='.3' r='.8'><stop offset='0' stop-color='#9db1ff'/><stop offset='.45' stop-color='#2048f5'/><stop offset='1' stop-color='#071048'/></radialGradient>
</defs>`;

/** Precise pointing tip; its point is the hotspot at (2, 2). */
const tip = `<path d='M2 2 15 7.2 9.6 9.4 7.4 15Z' fill='url(#c)' stroke='#0b1020' stroke-width='1.2' stroke-linejoin='round'/>`;
const shadow = `<ellipse cx='27' cy='37' rx='11' ry='2.4' fill='#000' opacity='.28'/>`;

const dumbbell = `${shadow}<g transform='rotate(45 25 24)'>
<rect x='16' y='21.8' width='18' height='4.4' rx='1.5' fill='url(#c)' stroke='#0b1020' stroke-width='.6'/>
<g stroke='#0b1020' stroke-width='.8'>
<rect x='13' y='14.5' width='5.6' height='19' rx='2' fill='url(#b)'/><rect x='31.4' y='14.5' width='5.6' height='19' rx='2' fill='url(#b)'/>
<rect x='8.6' y='17.5' width='4.6' height='13' rx='1.8' fill='url(#k)'/><rect x='36.8' y='17.5' width='4.6' height='13' rx='1.8' fill='url(#k)'/>
</g>
<path d='M14.6 16.5v8M33 16.5v8' stroke='#fff' stroke-opacity='.65' stroke-width='1' stroke-linecap='round'/></g>`;

const kettlebell = `${shadow}
<path d='M20 21c-1-11 15-11 14 0' fill='none' stroke='#0b1020' stroke-width='6' stroke-linecap='round'/>
<path d='M20 21c-1-11 15-11 14 0' fill='none' stroke='url(#c)' stroke-width='3.8' stroke-linecap='round'/>
<path d='M27 17c7 0 11 4.8 11 10.4 0 3.5-1.6 6.3-4 8.1H20c-2.4-1.8-4-4.6-4-8.1C16 21.8 20 17 27 17Z' fill='url(#r)' stroke='#0b1020' stroke-width='1'/>
<ellipse cx='22.6' cy='22.6' rx='3.4' ry='2' transform='rotate(-35 22.6 22.6)' fill='#fff' opacity='.6'/>
<circle cx='27' cy='28' r='4.2' fill='url(#c)' opacity='.95'/><circle cx='27' cy='28' r='2' fill='#0f2380'/>`;

const plate = `${shadow}
<circle cx='25' cy='25' r='13.5' fill='url(#k)' stroke='#0b1020' stroke-width='1'/>
<circle cx='25' cy='25' r='10.6' fill='none' stroke='url(#b)' stroke-width='2.6'/>
<circle cx='25' cy='25' r='5.4' fill='url(#c)' stroke='#0b1020' stroke-width='.8'/><circle cx='25' cy='25' r='2.1' fill='#05070e'/>
<path d='M16.5 19a10.5 10.5 0 0 1 9-5' fill='none' stroke='#fff' stroke-opacity='.7' stroke-width='1.3' stroke-linecap='round'/>`;

function cursor(body: string, fallback: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'>${defs}${body}${tip}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, "%27")}") 2 2, ${fallback}`;
}

const css = `@media (hover: hover) and (pointer: fine) {
  html, body { cursor: ${cursor(dumbbell, "auto")}; }
  a[href], button:not(:disabled), [role="button"], summary, select, label[for], input[type="checkbox"], input[type="radio"], input[type="submit"], .cursor-pointer { cursor: ${cursor(kettlebell, "pointer")}; }
  a[href] *, button:not(:disabled) *, [role="button"] * { cursor: inherit; }
  .cursor-grab, .cursor-grabbing, [class*="cursor-grab"]:active { cursor: ${cursor(plate, "grab")}; }
  input:not([type="checkbox"], [type="radio"], [type="submit"], [type="button"]), textarea { cursor: text; }
  button:disabled { cursor: not-allowed; }
}`;

export function GymCursor() {
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
