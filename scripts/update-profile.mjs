import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { outlineSvg, revealStyle } from './line-seed.mjs';

const owner = 'mashiro3com';
const token = process.env.GITHUB_TOKEN;
const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const end = new Date();
end.setUTCHours(0, 0, 0, 0);
const start = new Date(end);
start.setUTCDate(start.getUTCDate() - 364);
const day = 86400000;
const dateKey = date => date.toISOString().slice(0, 10);
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

async function request(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!response.ok) throw new Error(`${response.status}: ${path}`);
  return response.json();
}

async function list(path) {
  const result = [];
  for (let page = 1; ; page++) {
    const batch = await request(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    result.push(...batch);
    if (batch.length < 100) return result;
  }
}

const repos = (await list(`/users/${owner}/repos?type=owner`))
  .filter(repo => !repo.private && !repo.fork && repo.name !== owner);
const commits = new Map();
const languages = new Map();
for (const repo of repos) {
  const base = `/repos/${owner}/${repo.name}`;
  const [sizes, history] = await Promise.all([
    request(`${base}/languages`),
    list(`${base}/commits?author=${owner}&sha=${encodeURIComponent(repo.default_branch)}&since=${start.toISOString()}`),
  ]);
  for (const [language, bytes] of Object.entries(sizes)) {
    languages.set(language, (languages.get(language) ?? 0) + bytes);
  }
  for (const entry of history) {
    const key = dateKey(new Date(entry.commit.author.date));
    if (key >= dateKey(start) && key <= dateKey(end)) commits.set(key, (commits.get(key) ?? 0) + 1);
  }
}

const total = [...commits.values()].reduce((sum, value) => sum + value, 0);
const stars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
const languageTotal = [...languages.values()].reduce((sum, value) => sum + value, 0);
const sortedLanguages = [...languages].sort((a, b) => b[1] - a[1]);
const top = sortedLanguages.slice(0, 5);
const remainder = sortedLanguages.slice(5).reduce((sum, [, bytes]) => sum + bytes, 0);
if (remainder) top.push(['Other', remainder]);

const palette = {
  light: { bg: '#fff8f7', ink: '#302432', muted: '#796978', accent: '#b84c67', line: '#ecd4dc', cell: ['#f3e5e9', '#f6bcc8', '#ef91aa', '#d65c80', '#a8345d'] },
  dark: { bg: '#211b29', ink: '#f6e9f2', muted: '#c5afbe', accent: '#ffa2b7', line: '#4d394c', cell: ['#342a3e', '#6e3d59', '#a64f72', '#d97498', '#ffa2b7'] },
};
const languageColors = { Rust: '#dea584', TypeScript: '#3178c6', JavaScript: '#e5cd50', CSS: '#9476c8', Java: '#d98243', Python: '#4c86bc', HTML: '#e37958', Astro: '#b875df', Other: '#a39aa8' };
const motionStyle = `${revealStyle}<style>@keyframes activity-wave{0%,100%{opacity:1}35%{opacity:.48}64%{opacity:1}}@keyframes scan{0%{transform:translateX(0);opacity:0}15%{opacity:.7}75%{opacity:.7}100%{transform:translateX(var(--travel));opacity:0}}.active{animation:activity-wave 2.4s ease-in-out var(--delay) infinite}.scan{animation:scan 2.4s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.active,.scan{animation:none}.scan{opacity:0}}</style>`;

function dashboard(theme) {
  const text = (x, y, label, extra = '') => `<text x="${x}" y="${y}" ${extra}>${escape(label)}</text>`;
  const calendarStart = new Date(start);
  calendarStart.setUTCDate(calendarStart.getUTCDate() - calendarStart.getUTCDay());
  let cells = '', months = '';
  const count = Math.round((end - calendarStart) / day) + 1;
  for (let index = 0; index < count; index++) {
    const current = new Date(calendarStart.getTime() + index * day);
    const column = Math.floor(index / 7), row = index % 7;
    const x = 59 + column * 15;
    if (current.getUTCDate() <= 7 && row === 0) {
      months += text(x, 142, current.toLocaleString('en', { month: 'short', timeZone: 'UTC' }), `fill="${theme.muted}" font-size="10"`);
    }
    if (current < start) continue;
    const value = commits.get(dateKey(current)) ?? 0;
    const intensity = value === 0 ? 0 : value < 3 ? 1 : value < 6 ? 2 : value < 12 ? 3 : 4;
    cells += `<rect class="${value ? 'active' : 'idle'}" style="--delay:${column * 16}ms" x="${x}" y="${151 + row * 15}" width="11" height="11" rx="3" fill="${theme.cell[intensity]}"><title>${dateKey(current)}: ${value} commits</title></rect>`;
  }
  const summaries = [[total.toLocaleString('en-US'), 'Commits / past year'], [repos.length, 'Public projects'], [stars, 'Stars']];
  const statMarkup = summaries.map(([value, label], i) => {
    const x = 34 + i * 285;
    return `<rect x="${x}" y="49" width="262" height="67" rx="12" fill="${theme.line}" opacity=".35"/>${text(x + 15, 79, value, `font-size="25" font-weight="700" fill="${theme.ink}" data-reveal="type" data-delay="${.3 + i * .14}" data-step="0.09"`)}${text(x + 15, 101, label, `font-size="12" fill="${theme.muted}"`)}`;
  }).join('');
  let bar = '', legend = '', offset = 34;
  top.forEach(([language, bytes], index) => {
    const percent = bytes / languageTotal * 100;
    const width = 832 * bytes / languageTotal;
    const color = languageColors[language] ?? '#b78fae';
    bar += `<rect x="${offset}" y="317" width="${width}" height="11" fill="${color}"><title>${escape(language)} ${percent.toFixed(1)}%</title></rect>`;
    offset += width;
    const x = 34 + (index % 3) * 282, y = 351 + Math.floor(index / 3) * 24;
    legend += `<circle cx="${x + 5}" cy="${y - 4}" r="4" fill="${color}"/>${text(x + 16, y, `${language}  ${percent.toFixed(1)}%`, `font-size="12" fill="${theme.ink}"`)}`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="414" viewBox="0 0 900 414" role="img" aria-label="Public GitHub activity and language breakdown">
${motionStyle}
<rect x="1" y="1" width="898" height="412" rx="22" fill="${theme.bg}" stroke="${theme.line}"/>
<g font-family="Arial,Helvetica,sans-serif">
${text(34, 32, 'GITHUB ACTIVITY', `font-size="13" font-weight="700" letter-spacing="3" fill="${theme.accent}" data-reveal="type" data-delay="0.08"`)}
${text(866, 32, `Updated ${dateKey(end)} UTC`, `font-size="11" fill="${theme.muted}" text-anchor="end"`)}
${statMarkup}${months}${cells}
${text(34, 174, 'Mon', `font-size="9" fill="${theme.muted}"`)}${text(34, 204, 'Wed', `font-size="9" fill="${theme.muted}"`)}${text(34, 234, 'Fri', `font-size="9" fill="${theme.muted}"`)}
${text(34, 274, 'Public default-branch commits by mashiro3com', `font-size="11" fill="${theme.muted}"`)}
${text(759, 274, 'Less', `font-size="10" fill="${theme.muted}"`)}${theme.cell.map((color, i) => `<rect x="${790 + i * 12}" y="265" width="9" height="9" rx="2" fill="${color}"/>`).join('')}${text(852, 274, 'More', `font-size="10" fill="${theme.muted}"`)}
${text(34, 305, 'LANGUAGES', `font-size="12" font-weight="700" letter-spacing="2" fill="${theme.accent}"`)}${text(866, 305, 'Share of public repository code bytes', `font-size="11" text-anchor="end" fill="${theme.muted}"`)}
<defs><linearGradient id="shine"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".65"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><clipPath id="bar"><rect x="34" y="317" width="832" height="11" rx="5"/></clipPath><g clip-path="url(#bar)">${bar}<rect class="scan" style="--travel:972px" x="-100" y="317" width="120" height="11" fill="url(#shine)"/></g>${legend}
</g></svg>\n`;
}

function mobileDashboard(theme) {
  const text = (x, y, label, attributes = '') => `<text x="${x}" y="${y}" ${attributes}>${escape(label)}</text>`;
  const calendarStart = new Date(start);
  calendarStart.setUTCDate(calendarStart.getUTCDate() - calendarStart.getUTCDay());
  const count = Math.round((end - calendarStart) / day) + 1;
  let cells = '', months = '';
  for (let index = 0; index < count; index++) {
    const current = new Date(calendarStart.getTime() + index * day);
    const week = Math.floor(index / 7), row = index % 7;
    const band = Math.floor(week / 27), column = week % 27;
    const x = 45 + column * 13, y = 153 + band * 123 + row * 13;
    if (row === 0 && (column === 0 || current.getUTCDate() <= 7)) {
      months += text(x, 143 + band * 123, current.toLocaleString('en', { month: 'short', timeZone: 'UTC' }), `font-size="11" fill="${theme.muted}"`);
    }
    if (current < start) continue;
    const value = commits.get(dateKey(current)) ?? 0;
    const intensity = value === 0 ? 0 : value < 3 ? 1 : value < 6 ? 2 : value < 12 ? 3 : 4;
    cells += `<rect class="${value ? 'active' : 'idle'}" style="--delay:${week * 16}ms" x="${x}" y="${y}" width="10" height="10" rx="2" fill="${theme.cell[intensity]}"><title>${dateKey(current)}: ${value} commits</title></rect>`;
  }
  const summaries = [[total.toLocaleString('en-US'), 'Commits / year'], [repos.length, 'Public projects'], [stars, 'Stars']];
  const stats = summaries.map(([value, label], i) => {
    const x = 17 + i * 130;
    return `<rect x="${x}" y="48" width="124" height="70" rx="10" fill="${theme.line}" opacity=".35"/>${text(x + 11, 79, value, `font-size="25" font-weight="700" fill="${theme.ink}" data-reveal="type" data-delay="${.3 + i * .14}" data-step="0.09"`)}${text(x + 11, 102, label, `font-size="13" fill="${theme.muted}"`)}`;
  }).join('');
  let bar = '', legend = '', offset = 18;
  top.forEach(([language, bytes], index) => {
    const percent = bytes / languageTotal * 100, width = 384 * bytes / languageTotal;
    const color = languageColors[language] ?? '#b78fae';
    bar += `<rect x="${offset}" y="444" width="${width}" height="12" fill="${color}"/>`;
    offset += width;
    const x = 18 + (index % 2) * 192, y = 482 + Math.floor(index / 2) * 23;
    legend += `<circle cx="${x + 5}" cy="${y - 5}" r="4" fill="${color}"/>${text(x + 16, y, `${language} ${percent.toFixed(1)}%`, `font-size="14" fill="${theme.ink}"`)}`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="552" viewBox="0 0 420 552" role="img" aria-label="Public GitHub activity and language breakdown">
${motionStyle}
<rect x="1" y="1" width="418" height="550" rx="18" fill="${theme.bg}" stroke="${theme.line}"/>
${text(18, 29, 'GITHUB ACTIVITY', `font-size="14" font-weight="700" letter-spacing="1" fill="${theme.accent}" data-reveal="type" data-delay="0.08"`)}
${text(402, 29, `Updated ${dateKey(end)}`, `font-size="12" text-anchor="end" fill="${theme.muted}"`)}
${stats}${months}${cells}
${[0, 123].map(offset => [ ['Mon', 173], ['Wed', 199], ['Fri', 225] ].map(([label, y]) => text(18, y + offset, label, `font-size="10" fill="${theme.muted}"`)).join('')).join('')}
${text(18, 391, 'Public default-branch commits', `font-size="12" fill="${theme.muted}"`)}
${text(290, 391, 'Less', `font-size="10" fill="${theme.muted}"`)}${theme.cell.map((color, i) => `<rect x="${320 + i * 11}" y="382" width="8" height="8" rx="2" fill="${color}"/>`).join('')}${text(377, 391, 'More', `font-size="10" fill="${theme.muted}"`)}
<path d="M18 407H402" stroke="${theme.line}"/>
${text(18, 431, 'LANGUAGES', `font-size="14" font-weight="700" letter-spacing="1" fill="${theme.accent}"`)}${text(402, 431, 'Public code bytes', `font-size="12" text-anchor="end" fill="${theme.muted}"`)}
<defs><linearGradient id="shine"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".65"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><clipPath id="bar"><rect x="18" y="444" width="384" height="12" rx="6"/></clipPath><g clip-path="url(#bar)">${bar}<rect class="scan" style="--travel:474px" x="-72" y="444" width="80" height="12" fill="url(#shine)"/></g>${legend}
</svg>\n`;
}

await mkdir(assets, { recursive: true });
for (const [mode, theme] of Object.entries(palette)) {
  await writeFile(`${assets}/activity-reveal-${mode}.svg`, outlineSvg(dashboard(theme)));
  await writeFile(`${assets}/activity-reveal-${mode}-mobile.svg`, outlineSvg(mobileDashboard(theme)));
}
console.log(`Updated activity for ${repos.length} public projects, ${total} commits, ${stars} stars.`);
