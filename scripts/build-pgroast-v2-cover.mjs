// Code-native cover using the three fresh owner-supplied photographic portraits. No generated faces or logo.
import sharp from 'sharp';
const portraits=await Promise.all(['nik','kirk','andrey'].map(async name => (await sharp(new URL('./assets/portraits/'+name+'.png',import.meta.url).pathname).png().toBuffer()).toString('base64')));
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
<defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#07131f"/><stop offset="1" stop-color="#173a46"/></linearGradient><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" stroke="#457482" fill="none" opacity=".18"/></pattern></defs>
<rect width="1280" height="720" fill="url(#bg)"/><rect width="1280" height="720" fill="url(#grid)"/>
<rect x="42" y="34" width="925" height="49" fill="#096a90"/><text x="57" y="68" font-family="DejaVu Sans" font-size="29" font-weight="bold" fill="#fff8df">POSTGRES AGENTIC HACKING</text>

<text x="37" y="221" font-family="DejaVu Sans" font-weight="bold" font-size="125" letter-spacing="-6" fill="#ffdb36">PG ROAST <tspan fill="#fff8df">v2</tspan></text>
<text x="43" y="286" font-family="DejaVu Sans" font-size="43" font-weight="bold" fill="#fff8df">WHICH PATCHES MATTER?</text>
<text x="43" y="345" font-family="DejaVu Sans" font-size="29" font-weight="bold" fill="#ffdb36">COMMITFEST TRIAGE · PRODUCTION BUGS</text>
${portraits.map((p,i)=>`<image href="data:image/png;base64,${p}" x="${[0,325,820][i]}" y="365" width="${[390,650,470][i]}" height="${[306,340,330][i]}" preserveAspectRatio="xMidYMin meet"/>`).join('')}
<rect x="0" y="671" width="1280" height="49" fill="#061018"/>
<text x="43" y="704" font-family="DejaVu Sans" font-size="23" fill="#fff8df">Nik · Kirk · Andrey</text>
<text x="1237" y="704" text-anchor="end" font-family="DejaVu Sans Mono" font-size="22" fill="#71da92">hacking.postgres.tv · 2026-11-25</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile(new URL('../public/covers/2026-11-25-pg-roast-v2-refined.png',import.meta.url).pathname);
