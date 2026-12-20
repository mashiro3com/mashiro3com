import { readFile, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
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

function card(t, project, narrow) {
  const [, name, description, stack, icon] = project;
  const index = projects.indexOf(project);
  const width = 360;
  const gap = narrow ? 20 : 15;
  const height = [244, 184, 210, 172, 246, 208, 180, 260][index] + 42;
  const phase = -index * .31;
  const decoration = Array.from({ length: 12 }, (_, i) => {
    const barHeight = 8 + (i * 17 + index * 11) % 48;
    return `<rect class="signal" style="--phase:${phase - i * .08}s" x="${width - 103 + i * 6}" y="${(height - 104) / 2 - barHeight / 2}" width="3" height="${barHeight}" rx="1.5" fill="${t.accent}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height + gap}" viewBox="0 0 ${width} ${height + gap}" role="img" aria-label="${name} — ${description}">
${revealStyle}
<style>@keyframes float{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-7px) rotate(5deg)}}@keyframes signal{0%,100%{transform:scaleY(.35);opacity:.35}50%{transform:scaleY(1.25);opacity:.9}}@keyframes orbit{to{transform:rotate(360deg)}}@keyframes border-run{to{stroke-dashoffset:-1}}.mark{transform-box:fill-box;transform-origin:center;animation:float 1.6s ease-in-out ${phase}s infinite}.signal{transform-box:fill-box;transform-origin:center;animation:signal 1.15s ease-in-out var(--phase) infinite}.orbit{animation:orbit 4s linear ${phase}s infinite}.bottom-track{animation:border-run 2.2s linear ${phase}s infinite}@media(prefers-reduced-motion:reduce){.mark,.signal,.orbit,.bottom-track{animation:none}.bottom-track{opacity:0}}</style>
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="19" fill="${t.bg}" stroke="${t.line}"/>
<rect x="20" y="16" width="${width - 40}" height="${height - 136}" rx="13" fill="${t.soft}" opacity=".55"/>
<g transform="translate(${width / 2 - 32} ${(height - 104) / 2})">
<circle r="32" fill="${t.card}"/>
<g class="orbit"><circle r="39" fill="none" stroke="${t.accent}" stroke-dasharray="3 7" opacity=".65"/><circle cx="39" r="4" fill="${t.accent}"/></g>
${text(0, 10, icon, `class="mark" text-anchor="middle" font-family="Arial,sans-serif" font-size="29" font-weight="700" fill="${t.accent}"`)}
</g>
${decoration}
${text(24, height - 89, name, `font-size="25" font-weight="700" fill="${t.ink}" data-reveal="redraw" data-delay="0.06" data-step="0.035"`)}
${text(24, height - 57, description, `font-size="18" fill="${t.muted}" data-reveal="type" data-delay="0.2" data-step="0.014"`)}
${text(24, height - 28, stack, `font-size="15" font-weight="700" fill="${t.accent}"`)}
<path d="M${width - 44} 28h12v12m0-12-15 15" stroke="${t.accent}" stroke-width="2" fill="none"/>
<path class="bottom-track" d="M20 ${height - 1}H${width - 20}" pathLength="1" stroke="${t.accent}" stroke-width="1.8" stroke-dasharray=".15 .85" stroke-linecap="round" fill="none" opacity=".85"/>
</svg>`;
}

function compactCard(t, project) {
  const [, name, description, stack, icon] = project;
  const phase = -projects.indexOf(project) * .31;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="98" viewBox="0 0 360 98" role="img" aria-label="${name} — ${description}">
${revealStyle}
<style>@keyframes float{50%{transform:translateY(-4px)}}@keyframes border-run{to{stroke-dashoffset:-1}}.mark{animation:float 1.6s ease-in-out ${phase}s infinite}.bottom-track{animation:border-run 2.2s linear ${phase}s infinite}@media(prefers-reduced-motion:reduce){.mark,.bottom-track{animation:none}.bottom-track{opacity:0}}</style>
<rect x="1" y="1" width="358" height="84" rx="15" fill="${t.bg}" stroke="${t.line}"/>
<rect x="289" y="18" width="50" height="50" rx="14" fill="${t.soft}"/>
${text(314, 51, icon, `class="mark" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" font-weight="700" fill="${t.accent}"`)}
${text(18, 28, name, `font-size="18" font-weight="700" fill="${t.ink}" data-reveal="redraw" data-delay="0.06" data-step="0.035"`)}
${text(18, 47, description, `font-size="13" fill="${t.muted}" data-reveal="type" data-delay="0.2" data-step="0.014"`)}
${text(18, 65, stack, `font-size="11" font-weight="700" fill="${t.accent}"`)}
<path class="bottom-track" d="M18 85H342" pathLength="1" stroke="${t.accent}" stroke-width="1.8" stroke-dasharray=".15 .85" stroke-linecap="round" fill="none" opacity=".85"/>
</svg>`;
}

function featuredProjects() {
  // GitHub adds 20px of padding to each floated image and strips the sizes attribute.
  // Use intrinsic image densities for the measured profile content widths instead.
  const breakpoints = [];
  for (const { start, end, offset } of [
    { start: 900, end: 1011, offset: 385 },
    { start: 1012, end: 1294, offset: 449 },
  ]) {
    for (let viewport = start; viewport <= end; viewport += 4) {
      breakpoints.push({ viewport, width: Math.floor((viewport - offset - 42) / 2) });
    }
  }
  breakpoints.push({ viewport: 1295, width: 403 });
  breakpoints.reverse();

  const order = [0, 1, 2, 3, 5, 4, 7, 6];
  const right = new Set([1, 2, 5, 7]);
  const cards = order.map(index => {
    const [slug, name] = projects[index];
    const href = slug === 'm3amrs' ? 'https://github.com/mashiro3com/m3AMRS' : `https://github.com/mashiro3com/${slug}`;
    const sources = breakpoints.map(({ viewport, width }) => {
      const suffix = width < 300 ? 'tile-tight-narrow' : 'tile-tight';
      const density = (Math.ceil(360 / width * 1e6) / 1e6).toFixed(6);
      const media = `(min-width: ${viewport}px)`;
      return `<source media="${media} and (prefers-color-scheme: dark)" srcset="assets/${slug}-featured-dark-${suffix}.svg ${density}x"><source media="${media}" srcset="assets/${slug}-featured-light-${suffix}.svg ${density}x">`;
    }).join('');
    return `<a href="${href}"><picture>${sources}<source media="(prefers-color-scheme: dark)" srcset="assets/${slug}-featured-dark-row-compact.svg 0.5x"><source srcset="assets/${slug}-featured-light-row-compact.svg 0.5x"><img align="${right.has(index) ? 'right' : 'left'}" src="assets/${slug}-featured-light-row-compact.svg" alt="${name}"></picture></a>`;
  });
  return `<!-- featured-projects -->\n${featureMarkup()}\n\n<div>\n${cards.join('\n')}\n<br clear="all">\n</div>\n<!-- /featured-projects -->`;
}

// m3-mmd-engine: masonry の 2 列ぶんの幅を使う、特別なカード。ステージのビームが、このカードの主役。
const feature = { slug: 'm3-mmd-engine', href: 'https://m3mmd.mashiro3.com/', name: 'm3-mmd-engine', description: 'WebGPU-native MMD engine for the web.', install: 'bun add m3-mmd-engine', stack: 'TypeScript / WebGPU / Jolt', tags: ['PMX / VMD', 'Web Component', 'MIT'] };

const dataUri = name => `data:image/jpeg;base64,${readFileSync(new URL(`../assets/${name}`, import.meta.url)).toString('base64')}`;

function featureCard(t, mobile, dark) {
  const width = mobile ? 420 : 900;
  const height = mobile ? 450 : 292;
  const x = mobile ? 24 : 44;
  const lavender = dark ? '#b9a2ff' : '#8f7cff';
  const cyan = dark ? '#7fe3ff' : '#3aa6c4';
  // ビーム(上の一点から広がる台形)。3 本が別の向きで、ゆっくり首を振る
  const sceneX = mobile ? 210 : 752;
  const sceneY = mobile ? 26 : 32;
  const reach = mobile ? 118 : 212;
  const beam = (fill, spread, base, delay, rot) => `<g transform="rotate(${base})"><g class="beam" style="--rot:${rot}deg;animation-delay:${delay}s"><polygon points="-5,0 5,0 ${spread},${reach} ${-spread},${reach}" fill="${fill}"/></g></g>`;
  const panelW = mobile ? width - 28 : width - 604 - 14;
  const panelH = mobile ? 170 : 264;
  const panelPos = mobile ? [14, 14] : [604, 14];
  const photo = dataUri(mobile ? 'm3-mmd-engine-card-mobile.jpg' : 'm3-mmd-engine-card.jpg');
  const scene = `<clipPath id="photo"><rect x="${panelPos[0]}" y="${panelPos[1]}" width="${panelW}" height="${panelH}" rx="18"/></clipPath>
<image href="${photo}" x="${panelPos[0]}" y="${panelPos[1]}" width="${panelW}" height="${panelH}" preserveAspectRatio="xMidYMid slice" clip-path="url(#photo)"/>
<rect x="${panelPos[0] + .5}" y="${panelPos[1] + .5}" width="${panelW - 1}" height="${panelH - 1}" rx="18" fill="none" stroke="${t.line}"/>
<circle class="spark" cx="${panelPos[0] + panelW - 30}" cy="${panelPos[1] + 30}" r="16" fill="${t.bg}" opacity=".78"/>`;
  const reveal = (txt, ax, ay, size, bold, fill, extra) => text(ax, ay, txt, `font-size="${size}" ${bold ? 'font-weight="700" ' : ''}fill="${fill}" ${extra}`);
  const chipW = mobile ? 280 : 290;
  const chipY = mobile ? 338 : 190;
  const labels = ['TypeScript', 'WebGPU', 'Web Component', 'MIT'];
  const widths = mobile ? [88, 70, 118, 46] : [96, 76, 128, 48];
  let cursor = x;
  const tagRow = labels.map((tag, i) => {
    const ox = cursor;
    cursor += widths[i] + 8;
    return `<rect x="${ox}" y="${mobile ? 398 : 244}" width="${widths[i]}" height="28" rx="14" fill="none" stroke="${t.line}"/>` + text(ox + widths[i] / 2, mobile ? 417 : 263, tag, `text-anchor="middle" font-size="12" font-weight="700" fill="${t.muted}" data-reveal="type" data-delay="${(2.4 + i * 0.25).toFixed(2)}" data-step="0.02"`);
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${feature.name} — ${feature.description}">
${revealStyle}
<style>@keyframes sway{from{transform:rotate(calc(var(--rot) * -1))}to{transform:rotate(var(--rot))}}@keyframes border-run{to{stroke-dashoffset:-1}}@keyframes bob{50%{transform:translateY(-3px)}}.beam{transform-box:view-box;transform-origin:0 0;animation:sway 5.6s ease-in-out infinite alternate;opacity:.48}.dancer{animation:bob 1.1s ease-in-out infinite}.bottom-track{animation:border-run 2.6s linear infinite}@media(prefers-reduced-motion:reduce){.beam,.dancer,.bottom-track{animation:none}.bottom-track{opacity:0}}</style>
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="24" fill="${t.bg}" stroke="${t.line}"/>
${scene}
${reveal('FEATURED PROJECT', x, mobile ? 222 : 58, mobile ? 12 : 14, true, t.accent, `letter-spacing="${mobile ? .8 : 2}" data-reveal="type" data-delay="0.1" data-step="0.024"`)}
${reveal(feature.name, x, mobile ? 278 : 118, mobile ? 36 : 50, true, t.ink, 'data-reveal="redraw" data-delay="0.2" data-step="0.05"')}
${reveal(feature.description, x, mobile ? 314 : 162, mobile ? 17 : 22, false, t.muted, 'data-reveal="type" data-delay="1.2" data-step="0.016"')}
<rect x="${x}" y="${chipY}" width="${chipW}" height="${mobile ? 46 : 42}" rx="12" fill="${t.card}" stroke="${t.line}"/>
${text(x + 16, chipY + (mobile ? 30 : 27), '$ ' + feature.install, `font-size="17" font-weight="700" fill="${t.accent}" data-reveal="type" data-delay="1.8" data-step="0.03"`)}
${tagRow}
<path d="M${panelPos[0] + panelW - 38} ${panelPos[1] + 22}h12v12m0-12-15 15" stroke="${t.accent}" stroke-width="2" fill="none"/>
<path class="bottom-track" d="M24 ${height - 1}H${width - 24}" pathLength="1" stroke="${t.accent}" stroke-width="2" stroke-dasharray=".15 .85" stroke-linecap="round" fill="none" opacity=".85"/>
</svg>`;
}

function featureMarkup() {
  return `<a href="${feature.href}"><picture><source media="(min-width: 768px) and (prefers-color-scheme: dark)" srcset="assets/m3-mmd-engine-feature-dark.svg"><source media="(min-width: 768px)" srcset="assets/m3-mmd-engine-feature-light.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/m3-mmd-engine-feature-dark-mobile.svg"><img src="assets/m3-mmd-engine-feature-light-mobile.svg" width="100%" alt="${feature.name} — ${feature.description}"></picture></a>`;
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
  }
  for (const mobile of [false, true]) {
    await writeFile(new URL(`m3-mmd-engine-feature-${mode}${mobile ? '-mobile' : ''}.svg`, assets), outlineSvg(featureCard(theme, mobile, mode === 'dark')));
  }
  for (const project of projects) {
    await writeFile(new URL(`${project[0]}-featured-${mode}-tile-tight.svg`, assets), outlineSvg(card(theme, project, false)));
    await writeFile(new URL(`${project[0]}-featured-${mode}-tile-tight-narrow.svg`, assets), outlineSvg(card(theme, project, true)));
    await writeFile(new URL(`${project[0]}-featured-${mode}-row-compact.svg`, assets), outlineSvg(compactCard(theme, project)));
  }
}

const readme = new URL('../README.md', import.meta.url);
const content = await readFile(readme, 'utf8');
const featuredSection = /<!-- featured-projects -->[\s\S]*?<!-- \/featured-projects -->/;
if (!featuredSection.test(content)) throw new Error('Featured projects section not found in README.md');
await writeFile(readme, content.replace(featuredSection, featuredProjects()));
