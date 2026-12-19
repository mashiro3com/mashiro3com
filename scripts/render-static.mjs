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
<style>@keyframes orbit{to{transform:rotate(360deg)}}@keyframes pulse{50%{opacity:.55;transform:scale(.74)}}@keyframes ripple{0%{opacity:.7;transform:scale(.7)}100%{opacity:0;transform:scale(1.8)}}@keyframes wave{0%,100%{transform:scaleY(.35);opacity:.45}50%{transform:scaleY(1.25);opacity:1}}.orbit{animation:orbit 3.2s linear infinite}.orbit-secondary{animation:orbit 4.8s linear infinite reverse}.pulse{animation:pulse 1.2s ease-in-out infinite}.ripple{animation:ripple 1.5s ease-out infinite}.ripple-delayed{animation-delay:0.75s}.wave{transform-box:fill-box;transform-origin:center;animation:wave 0.85s ease-in-out var(--phase) infinite}@media(prefers-reduced-motion:reduce){.orbit,.orbit-secondary,.pulse,.ripple,.wave{animation:none}.ripple{opacity:0}}</style>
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
  const index = projects.indexOf(project);
  const width = mobile ? 420 : 440;
  const height = mobile ? 170 : [244, 184, 210, 172, 246, 208, 180, 260][index];
  const phase = -index * .31;
  const decoration = Array.from({ length: 12 }, (_, i) => {
    const barHeight = 8 + (i * 17 + index * 11) % 48;
    return `<rect class="signal" style="--phase:${phase - i * .08}s" x="${width - 103 + i * 6}" y="${(height - 62) / 2 - barHeight / 2}" width="3" height="${barHeight}" rx="1.5" fill="${t.accent}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${name} — ${description}">
${revealStyle}
<style>@keyframes float{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-7px) rotate(5deg)}}@keyframes run{to{stroke-dashoffset:-1}}@keyframes signal{0%,100%{transform:scaleY(.35);opacity:.35}50%{transform:scaleY(1.25);opacity:.9}}@keyframes orbit{to{transform:rotate(360deg)}}@keyframes nudge{50%{transform:translate(3px,-3px)}}.mark{transform-box:fill-box;transform-origin:center;animation:float 1.6s ease-in-out ${phase}s infinite}.track{animation:run 2.2s linear ${phase}s infinite}.signal{transform-box:fill-box;transform-origin:center;animation:signal 1.15s ease-in-out var(--phase) infinite}.orbit{animation:orbit 4s linear ${phase}s infinite}.arrow{animation:nudge 1.4s ease-in-out ${phase}s infinite}@media(prefers-reduced-motion:reduce){.mark,.track,.signal,.orbit,.arrow{animation:none}}</style>
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="19" fill="${t.card}" stroke="${t.line}"/>
<rect x="16" y="16" width="${width - 32}" height="${height - 94}" rx="13" fill="${t.soft}" opacity=".55"/>
<g transform="translate(${width / 2 - 32} ${(height - 62) / 2})">
<circle r="32" fill="${t.card}"/>
<g class="orbit"><circle r="39" fill="none" stroke="${t.accent}" stroke-dasharray="3 7" opacity=".65"/><circle cx="39" r="4" fill="${t.accent}"/></g>
${text(0, 10, icon, `class="mark" text-anchor="middle" font-family="Arial,sans-serif" font-size="29" font-weight="700" fill="${t.accent}"`)}
</g>
${decoration}
${text(19, height - 57, name, `font-size="25" font-weight="700" fill="${t.ink}" data-reveal="redraw" data-delay="0.06" data-step="0.035"`)}
${text(19, height - 36, description, `font-size="18" fill="${t.muted}" data-reveal="type" data-delay="0.2" data-step="0.014"`)}
${text(19, height - 15, stack, `font-size="15" font-weight="700" fill="${t.accent}"`)}
<path class="arrow" d="M${width - 40} 28h12v12m0-12-15 15" stroke="${t.accent}" stroke-width="2" fill="none"/>
<rect class="track" x="2" y="2" width="${width - 4}" height="${height - 4}" rx="18" pathLength="1" stroke="${t.accent}" stroke-width="2" stroke-dasharray=".12 .88" stroke-linecap="round" fill="none" opacity=".65"/>
</svg>`;
}

function projectGrid(theme, mobile) {
  const width = mobile ? 420 : 900;
  const gap = 12;
  const columns = mobile ? [projects] : [
    [projects[0], projects[3], projects[4], projects[6]],
    [projects[1], projects[2], projects[5], projects[7]],
  ];
  let height = 0;
  const markup = columns.map((column, columnIndex) => {
    let y = 0;
    const cards = column.map(project => {
      const svg = card(theme, project, mobile);
      const cardHeight = Number(svg.match(/height="(\d+)"/)[1]);
      const scope = `card-${projects.indexOf(project)}`;
      const nested = svg.replace('<svg ', `<svg class="${scope}" x="${columnIndex * 460}" y="${y}" `)
        .replace(/\.(mark|track|signal|orbit|arrow)(?=[,{])/g, `.${scope} .$1`);
      y += cardHeight + gap;
      return nested;
    }).join('');
    height = Math.max(height, y - gap);
    return cards;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Featured projects">${markup}</svg>`;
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
    await writeFile(new URL(`featured-grid-${suffix}`, assets), outlineSvg(projectGrid(theme, mobile)));
    for (const project of projects) {
      await writeFile(new URL(`${project[0]}-featured-${suffix}`, assets), outlineSvg(card(theme, project, mobile)));
    }
  }
}
