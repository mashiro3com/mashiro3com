import { readFileSync } from 'node:fs';

// Outlines extracted from LINE Seed JP Regular and Bold (SIL OFL 1.1).
const glyphs = JSON.parse(readFileSync(new URL('./line-seed-glyphs.json', import.meta.url), 'utf8'));

export const revealStyle = `<style>@media(prefers-reduced-motion:no-preference){
@keyframes write-glyph{0%{stroke-dashoffset:1;stroke-opacity:1;fill-opacity:0}65%{stroke-dashoffset:0;stroke-opacity:1;fill-opacity:0}100%{stroke-dashoffset:0;stroke-opacity:0;fill-opacity:1}}
@keyframes reveal-glyph{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@keyframes reveal-rule{from{stroke-dashoffset:1;opacity:0}to{stroke-dashoffset:0;opacity:1}}
@keyframes redraw-glyph{0%{stroke-dashoffset:1;stroke-opacity:1;fill-opacity:0}9%{stroke-dashoffset:0;stroke-opacity:1;fill-opacity:0}18%,94%{stroke-dashoffset:0;stroke-opacity:0;fill-opacity:1}100%{stroke-dashoffset:1;stroke-opacity:0;fill-opacity:0}}
.write-glyph{stroke:currentColor;stroke-width:15;stroke-linejoin:round;stroke-dasharray:1;animation:write-glyph .72s cubic-bezier(.23,.8,.34,1) var(--glyph-delay) both}
.redraw-glyph{stroke:currentColor;stroke-width:15;stroke-linejoin:round;stroke-dasharray:1;animation:redraw-glyph 5s ease-out var(--glyph-delay) infinite both}
.reveal-glyph{animation:reveal-glyph .26s ease-out var(--glyph-delay) both}.reveal-rule{stroke-dasharray:1;animation:reveal-rule .6s ease-out 1.05s both}
}</style>`;

export function outlineSvg(svg) {
  return svg.replace(/<text\b([^>]*)>([^<]*)<\/text>/g, (original, attributes, encoded) => {
    const attr = Object.fromEntries([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
    const text = encoded.replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"');
    const font = glyphs[Number(attr['font-weight']) >= 600 || attr['font-weight'] === 'bold' ? 'bold' : 'regular'];
    const characters = [...text];
    if (characters.some(character => !font[character])) return original;
    const scale = Number(attr['font-size'] || 16) / 1000;
    const spacing = Number(attr['letter-spacing'] || 0);
    const width = characters.reduce((sum, character) => sum + font[character].advance * scale + spacing, -spacing);
    let x = Number(attr.x || 0);
    if (attr['text-anchor'] === 'end') x -= width;
    if (attr['text-anchor'] === 'middle') x -= width / 2;
    const y = Number(attr.y || 0);
    const effect = attr['data-reveal'];
    const delay = Number(attr['data-delay'] || 0);
    const interval = Number(attr['data-step'] || .035);
    const paths = characters.map((character, index) => {
      const glyph = font[character];
      const start = (delay + index * interval).toFixed(3);
      const transform = `translate(${x.toFixed(2)} ${y}) scale(${scale})`;
      let path = glyph.path ? `<path transform="${transform}" d="${glyph.path}"/>` : '';
      if (path && (effect === 'draw' || effect === 'redraw')) {
        path = `<path class="${effect === 'draw' ? 'write-glyph' : 'redraw-glyph'}" pathLength="1" style="--glyph-delay:${start}s" transform="${transform}" d="${glyph.path}"/>`;
      } else if (path && effect === 'type') {
        path = `<g class="reveal-glyph" style="--glyph-delay:${start}s">${path}</g>`;
      }
      x += glyph.advance * scale + spacing;
      return path;
    }).join('');
    return `<g fill="${attr.fill || 'currentColor'}"${effect === 'draw' || effect === 'redraw' ? ` color="${attr.fill || 'currentColor'}"` : ''}${attr.class ? ` class="${attr.class}"` : ''} aria-label="${encoded}">${paths}</g>`;
  });
}
