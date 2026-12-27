const wrap = (body, box='0 0 64 64') => `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const tomato = `<path d="M18 28c-9 3-11 16-4 23 7 8 27 8 35-1 8-9 4-22-6-24-8-3-15-1-25 2Z" fill="#d95640"/><path d="M19 29c-7 7-8 16-2 22" fill="none" stroke="#f78767" stroke-width="4" stroke-linecap="round"/><path d="m31 28-11-5 10 1 4-8 3 8 10-2-8 7-7-2-6 5Z" fill="#397048"/>`;
const carrot = `<path d="M19 54c1-13 7-29 18-34 7-3 15 4 13 12-4 10-19 19-31 22Z" fill="#ec8536"/><path d="M23 48c5-9 11-17 17-23" stroke="#ffae59" stroke-width="3" fill="none" stroke-linecap="round"/><path d="m32 30 7 3m-12 6 5 2m8-17 6 3" stroke="#bd5c24" stroke-width="2" stroke-linecap="round"/><path d="M43 22c-2-9 2-15 6-18 2 8 0 13-6 18Zm1 0c5-10 12-13 17-12-3 7-9 11-17 12Z" fill="#438453"/>`;
export function productArt(type) {
  const art = {
    tomato: tomato,
    milk: `<path d="m21 17 8-9h15l6 10v36H19V20z" fill="#f7f2df" stroke="#c7bda2" stroke-width="1.5"/><path d="m21 18 9-8 12 1 6 8-16 2z" fill="#91b8d2"/><path d="M19 32h31v17H19z" fill="#5e96bc"/><path d="M32 21v32" stroke="#d5cfb9" stroke-width="1.5"/><path d="M24 39c3-5 5-6 6 0-1 5-5 6-6 0Z" fill="#fff"/>`,
    banana: `<path d="M12 22c7 21 26 26 43 10-4 18-27 29-42 11-5-6-6-15-1-21Z" fill="#e7ad32"/><path d="M14 19c8 17 24 21 40 9-5 15-24 23-37 10-6-6-7-13-3-19Z" fill="#f9cd49"/><path d="M18 24c8 13 22 16 33 8" fill="none" stroke="#ffe58b" stroke-width="3" stroke-linecap="round"/><path d="m12 20 3-6 5 4-4 5zM52 28l4-4 3 3-4 5z" fill="#73613a"/>`,
    bread: `<path d="M12 35c-3-9 5-20 19-22 14-3 25 5 25 16 0 14-13 24-30 24-10 0-15-7-14-18Z" fill="#cc8946"/><path d="M13 31c2-11 13-18 25-17 10 1 16 7 17 14-9 14-29 21-41 12Z" fill="#eab16b"/><path d="M23 22c3 3 6 7 7 11m3-16c4 3 7 7 9 12m1-11c4 3 6 6 7 9" stroke="#fff0ba" stroke-width="3.5" stroke-linecap="round"/>`,
    carrot: carrot,
    other: `<path d="m13 23 19-10 19 10v24L32 57 13 47Z" fill="#c99c67"/><path d="m13 23 19 10 19-10-19-10Z" fill="#e4c397"/><path d="M32 33v24M23 18l19 10v9" fill="none" stroke="#a57b4d" stroke-width="2"/>`
  };
  return wrap(art[type] || art.other);
}
export const heroArt = wrap(`
<defs>
 <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3d598"/><stop offset="1" stop-color="#cf9657"/></linearGradient>
 <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9fbb66"/><stop offset="1" stop-color="#52844c"/></linearGradient>
</defs>
<g fill="none" stroke="#a9c596" opacity=".25">
 <circle cx="175" cy="105" r="87"/><circle cx="175" cy="105" r="103"/><circle cx="175" cy="105" r="119"/>
 <path d="M23 157h275M40 173h244"/>
</g>
<ellipse cx="173" cy="191" rx="90" ry="10" fill="#143c2b" opacity=".38"/>
<g transform="rotate(-18 119 83)">
 <path d="M110 104C94 80 91 48 103 30c6-9 18-7 25 2 16 23 10 51-4 75Z" fill="#d9974c"/>
 <path d="M106 38c7 4 14 10 18 18m-22-3c8 5 15 12 20 20m-17-4c8 5 13 11 17 18" fill="none" stroke="#ffe0a0" stroke-width="5" stroke-linecap="round"/>
</g>
<g fill="url(#leaf)" stroke="#496f40" stroke-width="1.2">
 <path d="M164 108c-24-23-43-46-37-63 18-4 33 20 37 63Z"/>
 <path d="M162 108c-15-39-12-72 5-85 17 12 18 50-5 85Z"/>
 <path d="M166 105c0-36 13-65 33-70 13 20-5 52-33 70Z"/>
 <path d="M170 109c12-30 34-49 53-45 1 20-19 39-53 45Z"/>
</g>
<g fill="none" stroke="#c1d086" stroke-width="1.5" opacity=".8"><path d="m164 104 3-70m-3 70-32-52m35 52 30-61m-25 63 44-36"/></g>
<g transform="rotate(23 213 84)">
 <path d="M197 113c-1-17 3-40 14-48 7-5 18 0 18 9-1 13-18 31-32 39Z" fill="#ed8838"/>
 <path d="m207 83 8 3m-13 8 6 2m5-24 8 4" stroke="#be5c27" stroke-width="2" stroke-linecap="round"/>
 <path d="M217 65c-5-11-4-18 0-23 5 7 6 15 0 23Zm1 0c6-13 13-17 19-17-2 9-10 15-19 17Z" fill="#6d9b51"/>
</g>
<g><ellipse cx="145" cy="100" rx="18" ry="16" fill="#d85d42"/><path d="m143 87-9-4 9 1 5-7 2 8 8-2-9 7Z" fill="#487749"/><ellipse cx="137" cy="96" rx="4" ry="6" fill="#f68b67" opacity=".8"/></g>
<path d="m101 101 123-2-9 81c-1 6-5 9-12 10l-82 1c-7 0-11-4-12-10Z" fill="url(#paper)"/>
<path d="m101 101 14 8 8 82-11-4Z" fill="#bd854c"/>
<path d="m101 101 123-2-5 10-104 1Z" fill="#f8dca2"/>
<path d="M138 115v-16c0-15 9-23 22-23s22 8 22 23v15" fill="none" stroke="#a97440" stroke-width="5" stroke-linecap="round"/>
<path d="M139 114V99c0-14 9-21 21-21s20 8 20 21v15" fill="none" stroke="#e8bf79" stroke-width="2" stroke-linecap="round"/>
<g transform="translate(151 128)" fill="none" stroke="#926638" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85">
 <path d="M0 11h30l-4 15H4zM7 11 13 1m10 10L17 1m-7 15 1 6m9-6-1 6"/>
</g>
<g fill="#e7cc87"><path d="m63 56 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="m259 112 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/></g>
`, '0 0 320 210');
