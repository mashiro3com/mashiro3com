import { readFileSync } from 'node:fs';

// Outlines extracted from LINE Seed JP Regular and Bold (SIL OFL 1.1).
const glyphs = JSON.parse(readFileSync(new URL('./line-seed-glyphs.json', import.meta.url), 'utf8'));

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
    const paths = characters.map(character => {
      const glyph = font[character];
      const path = glyph.path ? `<path transform="translate(${x.toFixed(2)} ${y}) scale(${scale})" d="${glyph.path}"/>` : '';
      x += glyph.advance * scale + spacing;
      return path;
    }).join('');
    return `<g fill="${attr.fill || 'currentColor'}"${attr.class ? ` class="${attr.class}"` : ''} aria-label="${encoded}">${paths}</g>`;
  });
}
