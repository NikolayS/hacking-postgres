// Code-native cover using the episode's actual dashboard thumbnail and official logo.
import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
const logo=(await readFile(new URL('./assets/postgresql.svg',import.meta.url))).toString('base64');
const screenshot=await sharp(new URL('../public/covers/2026-11-25-pg-roast-v2.jpg',import.meta.url).pathname).extract({left:65,top:110,width:1140,height:570}).resize(690,345).png().toBuffer();
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
<defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#07131f"/><stop offset="1" stop-color="#173a46"/></linearGradient><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" stroke="#457482" fill="none" opacity=".18"/></pattern></defs>
<rect width="1280" height="720" fill="url(#bg)"/><rect width="1280" height="720" fill="url(#grid)"/>
<rect x="42" y="34" width="925" height="49" fill="#096a90"/><text x="57" y="68" font-family="DejaVu Sans" font-size="29" font-weight="bold" fill="#fff8df">POSTGRES AGENTIC HACKING</text>
<image href="data:image/svg+xml;base64,${logo}" x="1080" y="30" width="150" height="155"/>
<text x="37" y="221" font-family="DejaVu Sans" font-weight="bold" font-size="125" letter-spacing="-6" fill="#ffdb36">PG ROAST <tspan fill="#fff8df">v2</tspan></text>
<text x="43" y="286" font-family="DejaVu Sans" font-size="43" font-weight="bold" fill="#fff8df">WHICH PATCHES MATTER?</text>
<rect x="43" y="326" width="475" height="58" rx="6" fill="#ffdb36"/><text x="60" y="366" font-family="DejaVu Sans" font-size="29" font-weight="bold" fill="#0b1b27">COMMITFEST TRIAGE</text>
<text x="43" y="447" font-family="DejaVu Sans" font-size="33" font-weight="bold" fill="#fff8df">Production bugs.</text>
<text x="43" y="495" font-family="DejaVu Sans" font-size="33" font-weight="bold" fill="#fff8df">Human decisions.</text>
<text x="43" y="554" font-family="DejaVu Sans Mono" font-size="22" fill="#71da92">Evidence before verdicts.</text>
<rect x="549" y="318" width="692" height="347" rx="10" fill="#07131f" stroke="#4498b4" stroke-width="3"/>
<image href="data:image/png;base64,${screenshot.toString('base64')}" x="550" y="319" width="690" height="345"/>
<rect x="0" y="671" width="1280" height="49" fill="#061018"/>
<text x="43" y="704" font-family="DejaVu Sans" font-size="23" fill="#fff8df">Nik · Kirk · Andrey</text>
<text x="1237" y="704" text-anchor="end" font-family="DejaVu Sans Mono" font-size="22" fill="#71da92">hacking.postgres.tv · 2026-11-25</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile(new URL('../public/covers/2026-11-25-pg-roast-v2-designed.png',import.meta.url).pathname);
