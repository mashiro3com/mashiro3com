import { writeFile } from 'node:fs/promises';
import { outlineSvg, revealStyle } from './line-seed.mjs';

const assets = new URL('../assets/', import.meta.url);
const themes = {
  light: { bg: '#fff5f3', card: '#fffafa', ink: '#302b36', muted: '#766c7c', accent: '#b84c67', soft: '#ffe0e5', line: '#efcdd5' },
  dark: { bg: '#211b29', card: '#2a2332', ink: '#f8eaf2', muted: '#c2adbe', accent: '#ff9db1', soft: '#493044', line: '#4e394c' },
};
const projects = [
  ['kawaiiplayer2', 'kawaiiplayer2', 'Native music player', 'Rust / GPUI', '♪'],
  ['kawaiieditor', 'kawaiicodeeditor', 'Lightweight code editor', 'Rust / GPUI', '&lt;/&gt;'],
  ['soundstudio', 'Kawaii Sound Studio', 'Browser audio studio', 'JavaScript / Web Audio', '≋'],
  ['m3imdl', 'm3imdl', 'Video &amp; audio downloader', 'Rust / GPUI', '↓'],
  ['m3amrs', 'm3AMRS', 'AI music restoration studio', 'Rust / GPUI', '♫'],
  ['kawaiicyber', 'Kawaii Cyber', 'Rhythm game &amp; chart editor', 'Rust / macroquad', '✦'],
  ['kawaii3dassistant', 'Kawaii 3D Assistant', 'Local AI &amp; VRM character', 'Rust / Bevy', '◎'],
  ['quantum-site', 'Quantum Lab', 'Interactive quantum guide', 'React / TypeScript', '⊙'],
];

const text = (x, y, content, attributes) => `<text x="${x}" y="${y}" ${attributes}>${content}</text>`;

function header(t, mobile) {
  const width = mobile ? 420 : 900;
  const height = mobile ? 254 : 238;
  const x = mobile ? 24 : 42;
  const orbitX = mobile ? 337 : 769;
  const orbitY = mobile ? 89 : 119;
  const orbitScale = mobile ? .62 : 1;
  const waveX = mobile ? 315 : 595;
  const waveY = mobile ? 222 : 203;
  const bars = Array.from({ length: 14 }, (_, index) => {
    const height = 9 + (index * 11 % 24);
    return `<rect class="wave" style="--phase:${index * -95}ms" x="${waveX + index * 5}" y="${waveY - height / 2}" width="3" height="${height}" rx="1.5" fill="${t.accent}"/>`;
  }).join('');
  const title = text(x, mobile ? 96 : 119, 'mashiro3', `font-size="${mobile ? 43 : 58}" font-weight="700" fill="${t.ink}" data-reveal="draw" data-delay="0.06" data-step="0.095"`);
  const subtitle = mobile
    ? text(x, 141, 'Software, sound, games', `font-size="20" fill="${t.muted}" data-reveal="type" data-delay="1.18"`) + text(x, 166, '&amp; curious ideas.', `font-size="20" fill="${t.muted}" data-reveal="type" data-delay="1.97"`)
    : text(x, 156, 'Software, sound, games &amp; curious ideas.', `font-size="22" fill="${t.muted}" data-reveal="type" data-delay="1.18"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="mashiro3 — Software, sound, games and curious ideas">
${revealStyle}
<style>@keyframes orbit{to{transform:rotate(360deg)}}@keyframes pulse{50%{opacity:.55;transform:scale(.74)}}@keyframes ripple{0%{opacity:.7;transform:scale(.7)}100%{opacity:0;transform:scale(1.8)}}@keyframes wave{0%,100%{transform:scaleY(.35);opacity:.45}50%{transform:scaleY(1.25);opacity:1}}.orbit{animation:orbit 5.5s linear infinite}.orbit-secondary{animation:orbit 8s linear infinite reverse}.pulse{animation:pulse 1.8s ease-in-out infinite}.ripple{animation:ripple 2.2s ease-out infinite}.ripple-delayed{animation-delay:1.1s}.wave{transform-box:fill-box;transform-origin:center;animation:wave 1.35s ease-in-out var(--phase) infinite}@media(prefers-reduced-motion:reduce){.orbit,.orbit-secondary,.pulse,.ripple,.wave{animation:none}.ripple{opacity:0}}</style>
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="24" fill="${t.bg}" stroke="${t.line}"/>
<circle cx="${orbitX}" cy="${orbitY}" r="${mobile ? 68 : 111}" fill="${t.soft}" opacity=".55"/>
<g transform="translate(${orbitX} ${orbitY}) scale(${orbitScale})">
<circle r="78" fill="none" stroke="${t.accent}" opacity=".5"/><circle r="55" fill="none" stroke="${t.accent}" stroke-dasharray="3 7"/>
<circle class="ripple" r="35" fill="none" stroke="${t.accent}" stroke-width="2"/><circle class="ripple ripple-delayed" r="35" fill="none" stroke="${t.accent}" stroke-width="1.5"/>
<g class="orbit"><g transform="rotate(-38)"><ellipse rx="94" ry="27" fill="none" stroke="${t.accent}" stroke-width="2"/><circle cx="94" r="7" fill="${t.accent}"/></g></g>
<g class="orbit-secondary"><g transform="rotate(66)"><ellipse rx="77" ry="44" fill="none" stroke="${t.accent}" stroke-width="1.1" opacity=".66"/><circle cx="-77" r="5" fill="${t.accent}"/></g></g><circle class="pulse" r="20" fill="${t.accent}"/>
</g>
${text(x, mobile ? 38 : 53, 'MASHIRO3.COM / DEVELOPER', `font-size="${mobile ? 12 : 14}" letter-spacing="${mobile ? .8 : 2}" font-weight="700" fill="${t.accent}" data-reveal="type" data-delay="0.18" data-step="0.024"`)}
${title}${subtitle}
<path class="reveal-rule" pathLength="1" d="M${x} ${mobile ? 187 : 181}H${mobile ? 396 : 570}" stroke="${t.line}"/>
${text(x, mobile ? 218 : 207, 'RUST / TYPESCRIPT / AUDIO / WEB', `font-size="${mobile ? 13 : 15}" font-weight="700" fill="${t.accent}" data-reveal="type" data-delay="2.55" data-step="0.024"`)}
${bars}
</svg>`;
}

function card(t, project, mobile) {
  const [, name, description, stack, icon] = project;
  const width = mobile ? 420 : 900;
  const height = mobile ? 108 : 98;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${name} — ${description}">
${revealStyle}
<style>@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}@keyframes run{0%{stroke-dashoffset:0;opacity:.3}40%{opacity:.85}100%{stroke-dashoffset:-${width};opacity:.3}}@keyframes nudge{50%{transform:translate(2px,-2px)}}.mark{animation:float 2.2s ease-in-out infinite}.track{animation:run 3.8s linear infinite}.arrow{animation:nudge 2.2s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.mark,.track,.arrow{animation:none}.track{opacity:0}}</style>
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="15" fill="${t.card}" stroke="${t.line}"/>
<rect x="16" y="18" width="60" height="60" rx="14" fill="${t.soft}"/>
${text(46, 57, icon, `class="mark" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" font-weight="700" fill="${t.accent}"`)}
${text(90, 34, name, `font-size="${mobile ? 20 : 24}" font-weight="700" fill="${t.ink}" data-reveal="redraw" data-delay="0.06" data-step="0.045"`)}
${text(90, 59, description, `font-size="${mobile ? 16 : 19}" fill="${t.muted}" data-reveal="type" data-delay="0.45" data-step="0.018"`)}
${text(mobile ? 90 : 850, mobile ? 85 : 54, stack, `font-size="${mobile ? 13 : 16}" font-weight="700" ${mobile ? '' : 'text-anchor="end"'} fill="${t.accent}" data-reveal="type" data-delay="0.8" data-step="0.018"`)}
<path class="arrow" d="M${width - 35} 22h12v12m0-12-15 15" stroke="${t.accent}" stroke-width="1.5" fill="none"/>
<path class="track" d="M16 ${height - 7}H${width - 16}" stroke="${t.accent}" stroke-width="2" stroke-dasharray="64 ${width - 64}" stroke-linecap="round" fill="none"/>
</svg>`;
}

function featuredHeading(t, mobile) {
  const width = mobile ? 420 : 900;
  const height = mobile ? 62 : 70;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Featured projects">
${revealStyle}
<rect x="15" y="15" width="5" height="32" rx="2.5" fill="${t.accent}"/>
${text(32, mobile ? 38 : 43, 'Featured projects', `font-size="${mobile ? 26 : 32}" font-weight="700" fill="${t.ink}" data-reveal="redraw" data-delay="0.08" data-step="0.055"`)}
<path class="reveal-rule" pathLength="1" d="M16 ${height - 7}H${width - 16}" stroke="${t.line}" stroke-width="1.5"/>
</svg>`;
}

for (const [mode, theme] of Object.entries(themes)) {
  for (const mobile of [false, true]) {
    const suffix = `${mode}${mobile ? '-mobile' : ''}.svg`;
    await writeFile(new URL(`hero-reveal-${suffix}`, assets), outlineSvg(header(theme, mobile)));
    await writeFile(new URL(`featured-heading-${suffix}`, assets), outlineSvg(featuredHeading(theme, mobile)));
    for (const project of projects) {
      await writeFile(new URL(`${project[0]}-featured-${suffix}`, assets), outlineSvg(card(theme, project, mobile)));
    }
  }
}
